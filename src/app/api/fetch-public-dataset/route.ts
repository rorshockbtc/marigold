import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import Papa from 'papaparse';
import { validateCivicContent } from '@/lib/security/civicPiiGuard';

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB safe browser mount limit

function isBlockedHostname(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.localhost')) {
    return true;
  }
  // Block raw private/loopback/link-local/metadata IPv4 & IPv6 literals
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) {
    const parts = h.split('.').map(Number);
    if (
      parts[0] === 10 ||
      parts[0] === 127 ||
      parts[0] === 0 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 192 && parts[1] === 168) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31)
    ) {
      return true;
    }
  }
  if (h.includes(':') && /^(::1|fc|fd|fe80)/i.test(h)) {
    return true;
  }
  return false;
}

function jsonRecordsToCsv(parsed: unknown): string | null {
  let records: unknown[] | null = null;
  if (Array.isArray(parsed)) {
    records = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.data)) records = obj.data;
    else if (Array.isArray(obj.results)) records = obj.results;
    else if (Array.isArray(obj.records)) records = obj.records;
    else if (Array.isArray(obj.items)) records = obj.items;
  }
  if (!records || records.length === 0) return null;

  // Handle Census-style 2D array [["NAME","VAL"],["County",123]]
  if (Array.isArray(records[0])) {
    return Papa.unparse(records as unknown[][]);
  }

  // Handle array of flat objects
  const flatRows = records
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
    .map((r) => {
      const clean: Record<string, string | number | boolean | null> = {};
      for (const [k, v] of Object.entries(r)) {
        if (v === null || v === undefined) clean[k] = '';
        else if (typeof v === 'object') clean[k] = JSON.stringify(v);
        else clean[k] = v as string | number | boolean;
      }
      return clean;
    });
  if (flatRows.length === 0) return null;
  return Papa.unparse(flatRows);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawUrl = String(body?.url || '').trim();
    if (!rawUrl) {
      return NextResponse.json({ error: 'Please enter a public HTTPS dataset URL.' }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format.' }, { status: 400 });
    }

    if (parsedUrl.protocol !== 'https:') {
      return NextResponse.json(
        { error: 'Only public HTTPS dataset URLs are permitted.' },
        { status: 400 }
      );
    }
    if (isBlockedHostname(parsedUrl.hostname)) {
      return NextResponse.json(
        { error: 'Private, local, or internal network hosts are blocked by SSRF guard.' },
        { status: 403 }
      );
    }

    const upstream = await fetch(parsedUrl.toString(), {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent': 'MarigoldPublicDataFetcher/1.0',
        Accept: 'text/csv, application/json, text/plain;q=0.9, */*;q=0.5',
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Upstream source returned HTTP ${upstream.status}.` },
        { status: 502 }
      );
    }

    // Re-check final redirected host against SSRF rules
    if (upstream.url) {
      try {
        const finalUrl = new URL(upstream.url);
        if (finalUrl.protocol !== 'https:' || isBlockedHostname(finalUrl.hostname)) {
          return NextResponse.json({ error: 'Redirect target blocked by SSRF guard.' }, { status: 403 });
        }
      } catch {
        // ignore
      }
    }

    const contentLength = Number(upstream.headers.get('content-length') || 0);
    if (contentLength > MAX_BYTES) {
      return NextResponse.json(
        {
          error: `Dataset is ${(contentLength / (1024 * 1024)).toFixed(1)} MB (exceeds 8 MB instant web fetch limit). Download it locally and stream it in Offline Multi-GB Mode or Pipes.app.`,
        },
        { status: 413 }
      );
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    if (buf.byteLength > MAX_BYTES) {
      return NextResponse.json(
        {
          error: 'Dataset exceeds 8 MB instant web fetch limit. Download it locally and stream in Offline Multi-GB Mode.',
        },
        { status: 413 }
      );
    }

    const rawText = buf.toString('utf-8').trim();
    if (!rawText) {
      return NextResponse.json({ error: 'Upstream URL returned an empty response.' }, { status: 422 });
    }

    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();

    let csvText = rawText;
    let sourceFormat: 'CSV' | 'JSON' = 'CSV';

    if (
      contentType.includes('application/json') ||
      rawText.startsWith('{') ||
      rawText.startsWith('[')
    ) {
      try {
        const jsonData = JSON.parse(rawText);
        const converted = jsonRecordsToCsv(jsonData);
        if (!converted) {
          return NextResponse.json(
            { error: 'JSON payload does not contain a tabular array of records.' },
            { status: 422 }
          );
        }
        csvText = converted;
        sourceFormat = 'JSON';
      } catch {
        return NextResponse.json(
          { error: 'Could not parse JSON response into tabular rows.' },
          { status: 422 }
        );
      }
    } else if (rawText.slice(0, 200).toLowerCase().includes('<!doctype html') || rawText.slice(0, 100).toLowerCase().includes('<html')) {
      return NextResponse.json(
        { error: 'URL returned an HTML webpage instead of a direct CSV or JSON dataset.' },
        { status: 422 }
      );
    }

    // Enforce Zero-PII Guard on fetched sample before streaming back to client
    const sampleCheck = validateCivicContent(csvText.slice(0, 250000), parsedUrl.pathname);
    if (!sampleCheck.allowed || sampleCheck.isSensitive) {
      return NextResponse.json(
        {
          error:
            'PII or sensitive personal records detected in this source. Per Marigold Zero-PII policy, download this file directly and analyze it strictly offline in Local Air-Gap Mode.',
          requiresOfflineMode: true,
        },
        { status: 422 }
      );
    }

    const pathBase = parsedUrl.pathname.split('/').filter(Boolean).pop() || 'public_dataset';
    const cleanName = pathBase.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.(json|txt)$/i, '') + (pathBase.endsWith('.csv') ? '' : '.csv');
    const rowEstimate = Math.max(0, csvText.split(/\r?\n/).length - 1);

    return NextResponse.json({
      filename: cleanName,
      sourceFormat,
      sourceUrl: parsedUrl.toString(),
      sha256,
      bytes: buf.byteLength,
      rowEstimate,
      csvText,
    });
  } catch (err) {
    console.error('[/api/fetch-public-dataset] error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch public dataset URL. Check that the link is publicly reachable.' },
      { status: 500 }
    );
  }
}
