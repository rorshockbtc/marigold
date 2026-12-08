/**
 * Marigold 1200×675 Social Data Story Card & County Scorecard PNG Renderer
 *
 * Uses native HTML5 2D Canvas at 2× pixel density (2400×1350) with zero external
 * dependencies and strict Accént archival styling (solid warm paper #FAF8F5,
 * deep charcoal ink #1C1917, Marigold amber #B45309 focal bars, zero gradients).
 */

export interface SocialBarDatum {
  label: string;
  value: number;
}

export interface SocialChartCardOptions {
  title: string;
  subtitle?: string;
  unitLabel?: string;
  sourceLine?: string;
  sha256?: string;
  publisherTag?: string;
  footerUrl?: string;
  data: SocialBarDatum[];
}

export interface CountyScorecardMetricItem {
  pillar: string;
  label: string;
  value: string;
  detail: string;
  highlight?: boolean;
}

export interface CountyScorecardCardOptions {
  countyName: string;
  stateAbbr: string;
  countyFips: string;
  populationLabel?: string;
  metrics: CountyScorecardMetricItem[];
  footerUrl?: string;
}

export function formatCivicNumber(val: number, unitHint?: string): string {
  if (!Number.isFinite(val)) return '—';
  const hint = (unitHint || '').toLowerCase();
  const isCurrency = hint.includes('$') || hint.includes('usd') || hint.includes('income') || hint.includes('agi') || hint.includes('deposit') || hint.includes('spending') || hint.includes('obligation') || hint.includes('grant') || hint.includes('contract') || hint.includes('per capita') || hint.includes('valuation');
  const isMillions = hint.includes('$m') || hint.includes('million') || hint.includes('($m)');
  const isPct = hint.includes('%') || hint.includes('pct') || hint.includes('rate') || hint.includes('share') || hint.includes('burden') || hint.includes('access') || hint.includes('ownership');

  if (isPct && !isCurrency) {
    return `${val.toFixed(1)}%`;
  }
  if (isCurrency && isMillions) {
    const sign = val < 0 ? '-' : '';
    const abs = Math.abs(val);
    if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(2)}B`;
    return `${sign}$${abs.toFixed(1)}M`;
  }
  if (isCurrency) {
    const sign = val < 0 ? '-' : '';
    const abs = Math.abs(val);
    if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 10_000) return `${sign}$${Math.round(abs).toLocaleString()}`;
    return `${sign}$${abs.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  }
  const abs = Math.abs(val);
  if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (abs >= 1000) return Math.round(val).toLocaleString();
  if (Number.isInteger(val)) return val.toString();
  return val.toFixed(1);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Renders a crisp 1200×675 (2× = 2400×1350) horizontal bar data story card PNG data URL.
 */
export function renderSocialChartCardDataUrl(options: SocialChartCardOptions): string {
  const W = 1200;
  const H = 675;
  const SCALE = 2;

  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(SCALE, SCALE);

  // Archival warm paper background (solid — zero gradients)
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, W, H);

  // Subtle top accent bar (solid Marigold Amber)
  ctx.fillStyle = '#B45309';
  ctx.fillRect(0, 0, W, 6);

  // Outer editorial frame hairline
  ctx.strokeStyle = '#E5DEC9';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  const PAD_X = 56;
  let y = 62;

  // Brand + Publisher eyebrow
  ctx.fillStyle = '#B45309';
  ctx.font = '700 14px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  const eyebrow = options.publisherTag || '❁ MARIGOLD INSIGHTS  ·  CHB CO-OP DATA DESK';
  ctx.fillText(eyebrow, PAD_X, y);

  // Right-side Zero-PII badge
  ctx.textAlign = 'right';
  ctx.fillStyle = '#57534E';
  ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.fillText('ZERO-PII PUBLIC CIVIC DATA', W - PAD_X, y);
  ctx.textAlign = 'left';

  y += 38;

  // Headline
  ctx.fillStyle = '#1C1917';
  ctx.font = '700 30px Georgia, Cambria, "Times New Roman", serif';
  const titleLines = wrapText(ctx, options.title || 'Marigold Civic Data Story', W - PAD_X * 2, 2);
  for (const line of titleLines) {
    ctx.fillText(line, PAD_X, y);
    y += 36;
  }

  // Optional subtitle
  if (options.subtitle) {
    ctx.fillStyle = '#57534E';
    ctx.font = '400 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const subLines = wrapText(ctx, options.subtitle, W - PAD_X * 2, 2);
    for (const line of subLines) {
      ctx.fillText(line, PAD_X, y);
      y += 22;
    }
  }

  y += 10;

  // Hairline rule under header
  ctx.strokeStyle = '#E5DEC9';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD_X, y);
  ctx.lineTo(W - PAD_X, y);
  ctx.stroke();

  y += 22;

  // Unit column header
  if (options.unitLabel) {
    ctx.fillStyle = '#78716C';
    ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(options.unitLabel.toUpperCase(), PAD_X, y);
    y += 18;
  }

  // Bar Chart region
  const FOOTER_Y = H - 64;
  const chartHeight = Math.max(180, FOOTER_Y - y - 16);
  const items = options.data
    .filter((d) => d.label && Number.isFinite(d.value))
    .slice(0, 10);

  if (items.length > 0) {
    const maxAbs = Math.max(...items.map((d) => Math.abs(d.value)), 0.0001);
    const rowStep = Math.min(44, chartHeight / items.length);
    const barHeight = Math.max(16, Math.min(26, rowStep - 12));
    const LABEL_COL_W = 290;
    const VAL_COL_W = 120;
    const BAR_START_X = PAD_X + LABEL_COL_W;
    const BAR_MAX_W = W - PAD_X * 2 - LABEL_COL_W - VAL_COL_W;

    items.forEach((item, idx) => {
      const rowY = y + idx * rowStep;
      const barY = rowY + (rowStep - barHeight) / 2;
      const midY = barY + barHeight / 2 + 5;

      // Label (truncated cleanly if too long)
      ctx.fillStyle = idx === 0 ? '#1C1917' : '#292524';
      ctx.font = `${idx === 0 ? '700' : '500'} 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      let lbl = item.label;
      while (ctx.measureText(lbl).width > LABEL_COL_W - 18 && lbl.length > 6) {
        lbl = lbl.slice(0, -2) + '…';
      }
      ctx.fillText(lbl, PAD_X, midY);

      // Subtle track background
      ctx.fillStyle = '#EFECE4';
      drawRoundedRect(ctx, BAR_START_X, barY, BAR_MAX_W, barHeight, 4);
      ctx.fill();

      // Solid Marigold bar (top bar deep amber, remaining warm ochre, negative slate)
      const ratio = Math.max(0.02, Math.abs(item.value) / maxAbs);
      const barW = Math.max(6, BAR_MAX_W * ratio);
      ctx.fillStyle = item.value < 0 ? '#475569' : idx === 0 ? '#B45309' : idx < 3 ? '#D97706' : '#E59A38';
      drawRoundedRect(ctx, BAR_START_X, barY, barW, barHeight, 4);
      ctx.fill();

      // Right-aligned numeric value
      ctx.textAlign = 'right';
      ctx.fillStyle = idx === 0 ? '#92400E' : '#1C1917';
      ctx.font = `${idx === 0 ? '700' : '600'} 14px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillText(formatCivicNumber(item.value, options.unitLabel), W - PAD_X, midY);
      ctx.textAlign = 'left';
    });
  }

  // Footer hairline
  ctx.strokeStyle = '#E5DEC9';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD_X, FOOTER_Y - 12);
  ctx.lineTo(W - PAD_X, FOOTER_Y - 12);
  ctx.stroke();

  // Footer provenance
  ctx.fillStyle = '#57534E';
  ctx.font = '500 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  const shaPart = options.sha256 ? ` · SHA-256 ${options.sha256.slice(0, 12)}` : '';
  const sourceText = `${options.sourceLine || 'Source: U.S. Federal Public Domain Civic Lake'}${shaPart}`;
  ctx.fillText(sourceText.slice(0, 92), PAD_X, FOOTER_Y + 12);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#B45309';
  ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(options.footerUrl || 'marigoldinsights.org/county', W - PAD_X, FOOTER_Y + 12);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

/**
 * Renders a crisp 1200×675 County Civic Scorecard PNG for instant X / social replies.
 */
export function renderCountyScorecardDataUrl(options: CountyScorecardCardOptions): string {
  const W = 1200;
  const H = 675;
  const SCALE = 2;

  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(SCALE, SCALE);

  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#B45309';
  ctx.fillRect(0, 0, W, 6);

  ctx.strokeStyle = '#E5DEC9';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  const PAD_X = 56;
  let y = 64;

  // Eyebrow
  ctx.fillStyle = '#B45309';
  ctx.font = '700 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('❁ MARIGOLD CIVIC SCORECARD  ·  CHB CO-OP DATA DESK', PAD_X, y);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#57534E';
  ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(`FIPS ${options.countyFips}${options.populationLabel ? ` · POP ${options.populationLabel}` : ''}`, W - PAD_X, y);
  ctx.textAlign = 'left';

  y += 44;

  // County title
  ctx.fillStyle = '#1C1917';
  ctx.font = '700 38px Georgia, Cambria, "Times New Roman", serif';
  ctx.fillText(`${options.countyName}, ${options.stateAbbr}`, PAD_X, y);

  y += 22;
  ctx.strokeStyle = '#E5DEC9';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD_X, y);
  ctx.lineTo(W - PAD_X, y);
  ctx.stroke();

  y += 26;

  // 2x4 Grid of civic metrics
  const cols = 2;
  const gapX = 24;
  const gapY = 18;
  const cardW = (W - PAD_X * 2 - gapX) / cols;
  const cardH = 104;
  const items = options.metrics.slice(0, 8);

  items.forEach((m, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = PAD_X + col * (cardW + gapX);
    const cy = y + row * (cardH + gapY);

    ctx.fillStyle = m.highlight ? '#FEF3C7' : '#F6F3EC';
    drawRoundedRect(ctx, cx, cy, cardW, cardH, 10);
    ctx.fill();
    ctx.strokeStyle = m.highlight ? '#D97706' : '#E5DEC9';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Pillar tag
    ctx.fillStyle = '#B45309';
    ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(m.pillar.toUpperCase(), cx + 18, cy + 24);

    // Metric label
    ctx.fillStyle = '#44403C';
    ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(m.label, cx + 18, cy + 48);

    // Big value right-aligned
    ctx.textAlign = 'right';
    ctx.fillStyle = '#1C1917';
    ctx.font = '700 26px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(m.value, cx + cardW - 18, cy + 48);
    ctx.textAlign = 'left';

    // Detail line
    ctx.fillStyle = '#57534E';
    ctx.font = '400 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(m.detail.slice(0, 68), cx + 18, cy + 80);
  });

  const FOOTER_Y = H - 52;
  ctx.fillStyle = '#57534E';
  ctx.font = '500 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('Sources: FHWA NBI 2025 · USAspending FY25 · Census BPS · CHR 2025 · IRS · FDIC · CDC · OpenFEMA', PAD_X, FOOTER_Y);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#B45309';
  ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(options.footerUrl || 'marigoldinsights.org/county', W - PAD_X, FOOTER_Y);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export function triggerPngDownload(dataUrl: string, filename: string) {
  if (!dataUrl) return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
