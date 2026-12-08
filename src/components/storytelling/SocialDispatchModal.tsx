"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { Download, Copy, Check, ExternalLink, X, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  formatCivicNumber,
  renderSocialChartCardDataUrl,
  SocialBarDatum,
  triggerPngDownload,
} from '@/lib/storytelling/socialCardRenderer';

export interface SocialDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  narrativePlainText: string;
  unitLabel?: string;
  sourceLine?: string;
  sha256?: string;
  pipeSlug?: string;
  chartData: SocialBarDatum[];
}

function buildDefaultPost1(title: string, chartData: SocialBarDatum[], unitLabel?: string): string {
  const top = chartData.slice(0, 3);
  const topLines = top
    .map((d, i) => `${i + 1}. ${d.label}: ${formatCivicNumber(d.value, unitLabel)}`)
    .join('\n');

  const cleanTitle = title.replace(/\s+/g, ' ').trim();
  const base = topLines
    ? `${cleanTitle}\n\n${topLines}\n\n(Zero-PII federal civic data · verified locally in Marigold ❁)`
    : `${cleanTitle}\n\nVerified locally on federal public-domain county data in Marigold ❁`;

  return base.length <= 275 ? base : `${cleanTitle.slice(0, 120)}\n\n${topLines}`;
}

function buildDefaultReply(sourceLine?: string, sha256?: string, pipeSlug?: string): string {
  const sha = sha256 ? ` (SHA-256 ${sha256.slice(0, 10)})` : '';
  const pipePart = pipeSlug ? `\nArchive & sources: https://pipes.pink/explore/${pipeSlug}` : '';
  return `Look up your own county's full civic scorecard (bridges, housing burden, federal spending, hospitals, banks) — zero sign-up, runs in your browser:\nhttps://marigoldinsights.org/county${pipePart}\n\n${sourceLine || 'Primary U.S. federal public-domain data'}${sha}\nDrop your county below if you want a custom card.`;
}

export const SocialDispatchModal: React.FC<SocialDispatchModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  narrativePlainText,
  unitLabel,
  sourceLine,
  sha256,
  pipeSlug,
  chartData,
}) => {
  const [cardTitle, setCardTitle] = useState(title);
  const [cardSubtitle, setCardSubtitle] = useState(
    subtitle || narrativePlainText.slice(0, 150).trim()
  );
  const [publisher, setPublisher] = useState<'chb' | 'marigold'>('chb');
  const [post1, setPost1] = useState('');
  const [selfReply, setSelfReply] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCardTitle(title);
    setCardSubtitle(subtitle || narrativePlainText.slice(0, 160).trim());
    setPost1(buildDefaultPost1(title, chartData, unitLabel));
    setSelfReply(buildDefaultReply(sourceLine, sha256, pipeSlug));
  }, [isOpen, title, subtitle, narrativePlainText, chartData, unitLabel, sourceLine, sha256, pipeSlug]);

  const publisherTag = useMemo(
    () =>
      publisher === 'chb'
        ? '❁ MARIGOLD INSIGHTS  ·  CHB CO-OP DATA DESK'
        : '❁ MARIGOLD INSIGHTS  ·  LOCAL-COMPUTE CIVIC ANALYTICS',
    [publisher]
  );

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const url = renderSocialChartCardDataUrl({
      title: cardTitle,
      subtitle: cardSubtitle,
      unitLabel,
      sourceLine,
      sha256,
      publisherTag,
      footerUrl: 'marigoldinsights.org/county',
      data: chartData,
    });
    setPreviewUrl(url);
  }, [isOpen, cardTitle, cardSubtitle, unitLabel, sourceLine, sha256, publisherTag, chartData]);

  if (!isOpen) return null;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard denied in restricted context
    }
  };

  const handleDownloadPng = () => {
    if (!previewUrl) return;
    const slug = (cardTitle || 'marigold-data-story')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 56);
    triggerPngDownload(previewUrl, `marigold-card-${slug}.png`);
  };

  const combinedAsteriskDraft = `${post1}\n\n--- SELF-REPLY / FIRST COMMENT ---\n${selfReply}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Publish Data Story to X and Asterisk"
    >
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#FAF8F5] text-[#1C1917] border border-[#E5DEC9] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9] bg-[#F6F3EC]">
          <div className="flex items-center gap-2.5">
            <Share2 className="w-4 h-4 text-[#B45309]" />
            <div>
              <h2 className="text-base font-serif font-bold text-[#1C1917]">
                Social Data Story Dispatch (X · Asterisk · CHB Co-op)
              </h2>
              <p className="text-xs text-[#57534E]">
                Export a 1200×675 archival PNG chart card + algorithm-safe 2-post thread (no link in Post 1, verification link in Self-Reply).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-[#D6CEBA] bg-white text-[#57534E] hover:text-[#1C1917]"
            aria-label="Close Social Dispatch modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Live 1200x675 PNG Preview & Card Controls */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B45309]">
                1200×675 Archival Chart Card (2× Retina PNG)
              </span>
              <div className="inline-flex rounded-lg border border-[#D6CEBA] bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPublisher('chb')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    publisher === 'chb'
                      ? 'bg-[#B45309] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  CHB Co-op
                </button>
                <button
                  type="button"
                  onClick={() => setPublisher('marigold')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    publisher === 'marigold'
                      ? 'bg-[#B45309] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Marigold ❁
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5DEC9] bg-white overflow-hidden shadow-sm">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Preview of 1200x675 Marigold data story chart card"
                  className="w-full h-auto block"
                />
              ) : (
                <div className="aspect-[16/9] flex items-center justify-center text-xs text-[#78716C] font-mono">
                  Rendering chart card…
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#57534E] mb-1">
                  Card Headline
                </label>
                <input
                  type="text"
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D6CEBA] bg-white text-sm text-[#1C1917] focus:outline-none focus:border-[#B45309]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#57534E] mb-1">
                  Card Subtitle / Key Takeaway
                </label>
                <input
                  type="text"
                  value={cardSubtitle}
                  onChange={(e) => setCardSubtitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D6CEBA] bg-white text-sm text-[#1C1917] focus:outline-none focus:border-[#B45309]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button variant="primary" size="sm" onClick={handleDownloadPng}>
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Download 1200×675 PNG
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyText('combined', combinedAsteriskDraft)}
              >
                {copiedField === 'combined' ? (
                  <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5 mr-1.5" />
                )}
                {copiedField === 'combined' ? 'Copied Asterisk Bundle' : 'Copy Full Asterisk Draft'}
              </Button>
              <a
                href="https://asterisk.pipes.pink/app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-1.5 rounded-lg border border-[#D6CEBA] bg-white text-xs font-semibold text-[#1C1917] hover:border-[#B45309] hover:text-[#B45309] transition-colors"
              >
                Open Asterisk Composer
                <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
              </a>
            </div>
          </div>

          {/* Right: 2-Post X / Asterisk Thread Composer */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-white border border-[#E5DEC9] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1C1917]">
                  Post 1 · Hook + PNG (No Link)
                </span>
                <span
                  className={`text-[11px] font-mono font-semibold ${
                    post1.length > 280 ? 'text-red-700' : 'text-emerald-800'
                  }`}
                >
                  {post1.length} / 280
                </span>
              </div>
              <textarea
                rows={7}
                value={post1}
                onChange={(e) => setPost1(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-[#E5DEC9] bg-[#FAF8F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#B45309]"
              />
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyText('post1', post1)}
                >
                  {copiedField === 'post1' ? (
                    <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  {copiedField === 'post1' ? 'Copied Post 1' : 'Copy Post 1'}
                </Button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E5DEC9] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B45309]">
                  Post 2 · Self-Reply (Verification &amp; County Lookup)
                </span>
                <span
                  className={`text-[11px] font-mono font-semibold ${
                    selfReply.length > 280 ? 'text-amber-700' : 'text-emerald-800'
                  }`}
                >
                  {selfReply.length} chars
                </span>
              </div>
              <textarea
                rows={6}
                value={selfReply}
                onChange={(e) => setSelfReply(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-[#E5DEC9] bg-[#FAF8F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#B45309]"
              />
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyText('reply', selfReply)}
                >
                  {copiedField === 'reply' ? (
                    <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  {copiedField === 'reply' ? 'Copied Self-Reply' : 'Copy Self-Reply'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
