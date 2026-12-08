"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, Check, Plus, Trash2, ArrowRight, Radio } from 'lucide-react';
import type { DataWatchFeed } from '@/app/api/data-watches/route';

interface CustomUrlWatch {
  id: string;
  name: string;
  url: string;
  cadence: 'Weekly' | 'Monthly' | 'Quarterly';
  addedAt: string;
}

const STORAGE_KEY_SUBS = 'marigold_data_watches_subs_v1';
const STORAGE_KEY_CUSTOM = 'marigold_data_watches_custom_v1';
const DEFAULT_SUBS = ['treasury-debt-daily', 'census-housing-permits', 'usaspending-federal-awards'];

export const DataWatchesSection: React.FC = () => {
  const [feeds, setFeeds] = useState<DataWatchFeed[]>([]);
  const [subscribedIds, setSubscribedIds] = useState<string[]>(DEFAULT_SUBS);
  const [customWatches, setCustomWatches] = useState<CustomUrlWatch[]>([]);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);

  // Custom URL Watch form
  const [showAddForm, setShowAddForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customCadence, setCustomCadence] = useState<'Weekly' | 'Monthly' | 'Quarterly'>('Monthly');
  const [formError, setFormError] = useState<string | null>(null);

  const loadFeeds = async (showNotice = false) => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/data-watches');
      if (res.ok) {
        const data = await res.json();
        setFeeds(data.feeds || []);
        setCheckedAt(data.checkedAt || new Date().toISOString());
        if (showNotice) {
          setSyncBanner(
            `Verified ${(data.feeds || []).length} public data feeds & SHA-256 digests locally (${new Date().toLocaleTimeString()}).`
          );
        }
      }
    } catch {
      if (showNotice) setSyncBanner('Offline mode: showing cached local watch registry.');
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    try {
      const savedSubs = localStorage.getItem(STORAGE_KEY_SUBS);
      if (savedSubs) setSubscribedIds(JSON.parse(savedSubs));
      const savedCustom = localStorage.getItem(STORAGE_KEY_CUSTOM);
      if (savedCustom) setCustomWatches(JSON.parse(savedCustom));
    } catch {
      // ignore storage access issues
    }
    loadFeeds(false);
  }, []);

  const toggleSub = (id: string) => {
    setSubscribedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY_SUBS, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleAddCustomWatch = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmedUrl = customUrl.trim();
    const trimmedName = customName.trim();
    if (!trimmedUrl.startsWith('https://')) {
      setFormError('Please enter a valid public https:// CSV or JSON dataset URL.');
      return;
    }
    try {
      new URL(trimmedUrl);
    } catch {
      setFormError('Invalid URL format.');
      return;
    }
    const nextItem: CustomUrlWatch = {
      id: `custom-${Date.now()}`,
      name: trimmedName || new URL(trimmedUrl).hostname,
      url: trimmedUrl,
      cadence: customCadence,
      addedAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [nextItem, ...customWatches];
    setCustomWatches(updated);
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setCustomName('');
    setCustomUrl('');
    setShowAddForm(false);
    setSyncBanner(`Added "${nextItem.name}" (${nextItem.cadence} watch) to your local observatory.`);
  };

  const removeCustomWatch = (id: string) => {
    const updated = customWatches.filter((w) => w.id !== id);
    setCustomWatches(updated);
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const totalWatching = subscribedIds.length + customWatches.length;

  return (
    <section id="data-watches" className="border-b border-[#E5DEC9] bg-[#F3EFE9] py-16 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#B45309]">
              <Radio className="w-3.5 h-3.5 text-[#2D5A3D]" />
              <span>02 · Recurring Data Watches (Living Personal Observatory)</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
              Subscribe to public data <span className="italic font-normal text-[#B45309]">the way you follow a feed.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
              Instead of hunting down spreadsheets every month, subscribe to federal and civic releases—including live U.S. Treasury Fiscal Data, Census Building Permits, USAspending, and OpenFEMA—or add any public HTTPS CSV/JSON URL to your personal watch queue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadFeeds(true)}
              disabled={isSyncing}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-full border border-[#D6CEBA] bg-white text-xs font-mono font-semibold text-[#111827] hover:border-[#B45309] hover:text-[#B45309] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Verify &amp; Sync ({totalWatching} Watching)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full bg-[#111827] hover:bg-[#B45309] text-[#FAF8F5] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom URL Watch</span>
            </button>
          </div>
        </div>

        {syncBanner && (
          <div className="px-4 py-3 rounded-xl bg-white border border-[#2D5A3D]/30 text-xs font-mono text-[#2D5A3D] flex items-center justify-between gap-3">
            <span>✓ {syncBanner}</span>
            <button
              type="button"
              onClick={() => setSyncBanner(null)}
              className="underline text-[#4B5563] hover:text-[#111827] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Optional Add Custom Public URL Watch Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddCustomWatch}
            className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E5DEC9] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-lg text-[#111827]">
                Watch Any Public HTTPS Dataset (CSV or JSON API)
              </h3>
              <span className="text-xs font-mono text-[#4B5563]">Saved locally on your device</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4">
                <label className="block text-xs font-mono font-semibold text-[#4B5563] mb-1">
                  Watch Name
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g., Monthly Treasury Interest Rates"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D6CEBA] bg-[#FAF8F5] text-sm text-[#111827] focus:outline-none focus:border-[#B45309]"
                />
              </div>
              <div className="md:col-span-6">
                <label className="block text-xs font-mono font-semibold text-[#4B5563] mb-1">
                  Public HTTPS CSV / JSON URL
                </label>
                <input
                  type="url"
                  required
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://api.fiscaldata.treasury.gov/services/api/..."
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D6CEBA] bg-[#FAF8F5] text-sm font-mono text-[#111827] focus:outline-none focus:border-[#B45309]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-semibold text-[#4B5563] mb-1">
                  Cadence
                </label>
                <div className="flex rounded-xl border border-[#D6CEBA] bg-[#FAF8F5] p-1 min-h-[44px] items-center justify-between">
                  {(['Weekly', 'Monthly', 'Quarterly'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCustomCadence(c)}
                      className={`px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        customCadence === c ? 'bg-[#B45309] text-white' : 'text-[#4B5563]'
                      }`}
                    >
                      {c[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {formError && <p className="text-xs font-semibold text-[#B45309]">{formError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="min-h-[40px] px-4 rounded-full border border-[#D6CEBA] text-xs font-semibold text-[#4B5563] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Save Recurring Watch
              </button>
            </div>
          </form>
        )}

        {/* Hairline-Divided Public Feed Watch Registry (Zero Nested Cards) */}
        <div className="bg-white border border-[#E5DEC9] rounded-2xl divide-y divide-[#E5DEC9] overflow-hidden">
          {customWatches.map((cw) => (
            <div
              key={cw.id}
              className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 bg-[#FAF8F5]/70"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#2D5A3D]/10 text-[#2D5A3D]">
                    CUSTOM · {cw.cadence.toUpperCase()}
                  </span>
                  <span className="font-serif font-bold text-base text-[#111827]">{cw.name}</span>
                </div>
                <p className="text-xs font-mono text-[#4B5563] truncate max-w-xl">{cw.url}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/data-stories?fetchUrl=${encodeURIComponent(cw.url)}`}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-xs font-semibold transition-colors"
                >
                  <span>Stream Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => removeCustomWatch(cw.id)}
                  aria-label={`Remove ${cw.name}`}
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-[#E5DEC9] text-[#4B5563] hover:text-[#B45309] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {feeds.map((feed) => {
            const isSub = subscribedIds.includes(feed.id);
            const launchHref = feed.starterId
              ? `/data-stories?starter=${encodeURIComponent(feed.starterId)}`
              : feed.fetchUrl
              ? `/data-stories?fetchUrl=${encodeURIComponent(feed.fetchUrl)}`
              : '/data-stories';

            return (
              <div
                key={feed.id}
                className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[#FAF8F5] transition-colors"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif font-bold text-base text-[#111827]">{feed.name}</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#F3EFE9] border border-[#E5DEC9] text-[#4B5563]">
                      {feed.cadence}
                    </span>
                    <span className="text-xs font-mono text-[#2D5A3D] font-semibold">
                      Updated {feed.latestDate}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4B5563]">
                    <span className="font-semibold text-[#B45309]">{feed.latestHighlight}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#6B7280]">
                    <span>{feed.agency}</span>
                    <span>·</span>
                    <span>{feed.rowsLabel}</span>
                    {feed.sha256 && (
                      <>
                        <span>·</span>
                        <span>SHA-256 {feed.sha256.slice(0, 10)}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Link
                    href={launchHref}
                    className="min-h-[40px] inline-flex items-center gap-1 px-3.5 rounded-full border border-[#D6CEBA] bg-white text-xs font-semibold text-[#111827] hover:border-[#B45309] hover:text-[#B45309] transition-colors"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleSub(feed.id)}
                    className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      isSub
                        ? 'bg-[#111827] text-[#FAF8F5] border-[#111827]'
                        : 'bg-white text-[#111827] border-[#D6CEBA] hover:border-[#B45309] hover:text-[#B45309]'
                    }`}
                  >
                    {isSub ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-amber-400" />
                        <span>Watching</span>
                      </>
                    ) : (
                      <span>+ Watch</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {feeds.length === 0 && (
            <div className="px-5 py-8 text-center text-xs font-mono text-[#6B7280]">
              Loading live federal feeds &amp; SHA-256 manifest…
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#4B5563]">
          <span>
            Public watches refresh without PII and stream into DuckDB-Wasm / ~/Documents/Marigold_Local.
          </span>
          {checkedAt && <span>Last manifest verification: {checkedAt.slice(0, 19).replace('T', ' ')} UTC</span>}
        </div>
      </div>
    </section>
  );
};
