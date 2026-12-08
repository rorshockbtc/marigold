"use client";

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  Download,
  Copy,
  Check,
  ArrowRight,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { MarigoldIcon } from '@/components/MarigoldIcon';
import type { CountyScorecardRecord } from '@/app/api/county-scorecard/route';
import {
  CountyScorecardMetricItem,
  renderCountyScorecardDataUrl,
  triggerPngDownload,
} from '@/lib/storytelling/socialCardRenderer';

interface SearchOption {
  county_fips: string;
  label: string;
  population: number;
}

const SPOTLIGHT_CHIPS = [
  { fips: '17031', label: 'Cook, IL' },
  { fips: '04013', label: 'Maricopa, AZ' },
  { fips: '37183', label: 'Wake, NC' },
  { fips: '28049', label: 'Hinds, MS' },
  { fips: '48201', label: 'Harris, TX' },
  { fips: '42003', label: 'Allegheny, PA' },
  { fips: '32031', label: 'Washoe, NV' },
  { fips: '36005', label: 'Bronx, NY' },
];

function fmtInt(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  return Math.round(n).toLocaleString();
}

function fmtPct(n: number | null | undefined, digits = 1): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  return `${n.toFixed(digits)}%`;
}

function fmtMoney(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.round(Math.abs(n)).toLocaleString()}`;
}

function fmtMillions(n: number | null | undefined, showPlus = false): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  const sign = n < 0 ? '-' : showPlus && n > 0 ? '+' : '';
  const abs = Math.abs(n);
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(2)}B`;
  return `${sign}$${abs.toFixed(1)}M`;
}

function fmtPercentile(p: number | null | undefined): string | null {
  if (p === null || p === undefined || !Number.isFinite(p)) return null;
  const suffix =
    p % 10 === 1 && p !== 11
      ? 'st'
      : p % 10 === 2 && p !== 12
      ? 'nd'
      : p % 10 === 3 && p !== 13
      ? 'rd'
      : 'th';
  return `${p}${suffix} pct`;
}

export function CountyScorecardClient() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchOption[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedFips, setSelectedFips] = useState<string>('37183');
  const [county, setCounty] = useState<CountyScorecardRecord | null>(null);
  const [percentiles, setPercentiles] = useState<Record<string, number | null>>({});
  const [totalIndexed, setTotalIndexed] = useState<number>(3222);
  const [loading, setLoading] = useState<boolean>(true);
  const [copiedReply, setCopiedReply] = useState<boolean>(false);

  const loadCounty = useCallback(async (fips: string, updateUrl = true) => {
    setLoading(true);
    setSelectedFips(fips);
    try {
      const res = await fetch(`/api/county-scorecard?fips=${encodeURIComponent(fips)}`);
      if (res.ok) {
        const data = await res.json();
        setCounty(data.county);
        setPercentiles(data.percentiles || {});
        if (data.totalCountiesIndexed) setTotalIndexed(data.totalCountiesIndexed);
        if (updateUrl && typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          url.searchParams.set('fips', fips);
          window.history.replaceState({}, '', url.toString());
        }
      }
    } catch {
      // keep previous county on transient network error
    } finally {
      setLoading(false);
    }
  }, []);

  // Read initial ?fips= from URL on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const initialFips = params.get('fips');
      if (initialFips && /^\d{4,5}$/.test(initialFips)) {
        loadCounty(initialFips.padStart(5, '0'), false);
        return;
      }
    }
    loadCounty('37183', false);
  }, [loadCounty]);

  // Debounced county search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/county-scorecard?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.results || []);
          setShowDropdown(true);
        }
      } catch {
        setSuggestions([]);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectCounty = (opt: SearchOption) => {
    setQuery(opt.label);
    setShowDropdown(false);
    loadCounty(opt.county_fips, true);
  };

  const handleDownloadCardPng = () => {
    if (!county) return;
    const metrics: CountyScorecardMetricItem[] = [
      {
        pillar: 'FHWA Bridges 2025',
        label: 'Poor-Condition Bridges',
        value: `${fmtInt(county.poor_bridges)} (${fmtPct(county.poor_bridge_pct)})`,
        detail: `${fmtInt(county.poor_bridge_daily_traffic)} daily crossings · ${fmtInt(county.total_bridges)} total bridges`,
        highlight: (county.poor_bridge_pct ?? 0) >= 12,
      },
      {
        pillar: 'Housing Burden (CHR 2025)',
        label: 'Spending 50%+ Income',
        value: fmtPct(county.severe_housing_cost_burden_pct),
        detail: `Median income ${fmtMoney(county.median_household_income)} · Homeownership ${fmtPct(county.homeownership_pct)}`,
        highlight: (county.severe_housing_cost_burden_pct ?? 0) >= 18,
      },
      {
        pillar: 'Census Building Permits',
        label: '2025 New Housing Units',
        value: fmtInt(county.permits_2025_total_units),
        detail: `${fmtMillions(county.permits_2025_valuation_m)} valuation · YoY ${county.permits_yoy_change_pct !== null ? `${county.permits_yoy_change_pct > 0 ? '+' : ''}${county.permits_yoy_change_pct.toFixed(1)}%` : '—'}`,
      },
      {
        pillar: 'Digital & Family Costs',
        label: 'Broadband / Child Care',
        value: fmtPct(county.broadband_access_pct),
        detail: `Broadband access · Child care burden ${fmtPct(county.child_care_cost_burden_pct)} of income`,
      },
      {
        pillar: 'USAspending FY2025',
        label: 'Federal Contracts + Grants',
        value: fmtMillions((county.fy2025_contracts_m || 0) + (county.fy2025_grants_m || 0)),
        detail: `Contracts ${fmtMillions(county.fy2025_contracts_m)} · Grants ${fmtMillions(county.fy2025_grants_m)}`,
      },
      {
        pillar: 'IRS Migration & FDIC',
        label: 'Net AGI Tax Flow',
        value: fmtMillions(county.irs_net_agi_millions, true),
        detail: `${county.irs_net_returns !== null ? `${county.irs_net_returns > 0 ? '+' : ''}${fmtInt(county.irs_net_returns)} returns` : '—'} · ${fmtInt(county.fdic_branches_2024)} bank branches`,
      },
      {
        pillar: 'Healthcare Access (HHS/CDC)',
        label: 'Acute Hospitals',
        value: county.hospital_desert_flag === 1 ? '0 (Desert)' : fmtInt(county.hhs_hospitals_count),
        detail: `Disability ${fmtPct(county.eb_smoothed_disability_pct)} · Uninsured ${fmtPct(county.uninsured_adj_prev)}`,
        highlight: county.hospital_desert_flag === 1,
      },
      {
        pillar: 'OpenFEMA (2020–2026)',
        label: 'Disaster Declarations',
        value: fmtInt(county.fema_disasters_2020_2026),
        detail: `Federal disaster & emergency declarations since 2020`,
        highlight: (county.fema_disasters_2020_2026 ?? 0) >= 10,
      },
    ];

    const dataUrl = renderCountyScorecardDataUrl({
      countyName: county.county_name,
      stateAbbr: county.state_abbr,
      countyFips: county.county_fips,
      populationLabel: county.population ? county.population.toLocaleString() : undefined,
      metrics,
      footerUrl: `marigoldinsights.org/county?fips=${county.county_fips}`,
    });
    const slug = `${county.county_name}-${county.state_abbr}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerPngDownload(dataUrl, `marigold-scorecard-${slug}.png`);
  };

  const handleCopyXReply = async () => {
    if (!county) return;
    const text = `❁ ${county.county_name}, ${county.state_abbr} Civic Scorecard:
• Bridges: ${fmtInt(county.poor_bridges)}/${fmtInt(county.total_bridges)} poor (${fmtInt(county.poor_bridge_daily_traffic)} daily crossings)
• Housing: ${fmtPct(county.severe_housing_cost_burden_pct)} spend 50%+ income · ${fmtInt(county.permits_2025_total_units)} homes permitted in 2025
• Federal FY25: ${fmtMillions(county.fy2025_contracts_m)} contracts, ${fmtMillions(county.fy2025_grants_m)} grants
• IRS Net AGI: ${fmtMillions(county.irs_net_agi_millions, true)} · ${fmtInt(county.hhs_hospitals_count)} hospitals

Full zero-PII data: https://marigoldinsights.org/county?fips=${county.county_fips}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 2200);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#1C1917] font-sans pb-24">
      {/* Top Search & Framing Header */}
      <section className="border-b border-[#E5DEC9] bg-[#F6F3EC] py-10 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MarigoldIcon className="w-7 h-7 text-[#B45309]" />
              <span className="text-xs tabular-nums font-bold uppercase tracking-wider text-[#B45309]">
                Marigold Civic Infrastructure Scorecard · {totalIndexed.toLocaleString()} U.S. Counties
              </span>
            </div>
            <Link
              href="/data-stories"
              className="text-xs font-semibold text-[#B45309] hover:text-[#92400E] underline inline-flex items-center gap-1"
            >
              Open Full Data Stories Studio
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#1C1917]">
              Look Up Any U.S. County’s Real Civic Numbers.
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              No file upload, no sign-up, zero partisan spin. Search any county to inspect verified federal data on bridges, housing burden, 2025 building permits, federal spending, tax-base migration, banks, hospitals, and disasters—then download a 1200×675 card or launch live browser SQL.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative max-w-2xl">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#78716C] absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && suggestions.length > 0) {
                    e.preventDefault();
                    handleSelectCounty(suggestions[0]);
                  }
                }}
                placeholder="Type any county or state (e.g., Wake NC, Cook IL, Travis TX, Hinds MS, or FIPS)..."
                aria-label="Search U.S. county"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-[#D6CEBA] bg-white text-sm sm:text-base text-[#1C1917] placeholder-[#78716C] focus:outline-none focus:border-[#B45309] shadow-2xs"
              />
            </div>

            {showDropdown && suggestions.length > 0 && (
              <ul
                role="listbox"
                className="absolute left-0 right-0 mt-1.5 bg-white border border-[#D6CEBA] rounded-xl shadow-lg overflow-hidden z-40 divide-y divide-[#EFECE4]"
              >
                {suggestions.map((opt) => (
                  <li key={opt.county_fips}>
                    <button
                      type="button"
                      onClick={() => handleSelectCounty(opt)}
                      className="w-full px-4 py-2.5 text-left hover:bg-[#FAF8F5] flex items-center justify-between text-sm transition-colors"
                    >
                      <span className="font-semibold text-[#1C1917]">{opt.label}</span>
                      <span className="text-xs tabular-nums text-[#78716C]">
                        FIPS {opt.county_fips}
                        {opt.population > 0 ? ` · Pop ${opt.population.toLocaleString()}` : ''}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick-Pick Spotlights */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs tabular-nums uppercase tracking-wider text-[#78716C] mr-1">
              Spotlights:
            </span>
            {SPOTLIGHT_CHIPS.map((chip) => (
              <button
                key={chip.fips}
                type="button"
                onClick={() => {
                  setQuery('');
                  loadCounty(chip.fips, true);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  selectedFips === chip.fips
                    ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]'
                    : 'bg-white text-[#44403C] border-[#E5DEC9] hover:border-[#B45309] hover:text-[#B45309]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Active County Report Card */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 pt-10 space-y-10">
        {loading && !county ? (
          <div className="py-16 text-center text-sm tabular-nums text-[#78716C]">
            Loading county civic scorecard…
          </div>
        ) : county ? (
          <>
            {/* County Title & Actions Bar */}
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DEC9] pb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-[#57534E] mb-1.5">
                  <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 font-bold">
                    FIPS {county.county_fips}
                  </span>
                  {county.population && (
                    <span>Population: {county.population.toLocaleString()}</span>
                  )}
                  <span>·</span>
                  <span>Zero-PII Federal Public Domain</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1C1917]">
                  {county.county_name}, {county.state_abbr}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleDownloadCardPng}
                  className="bg-[#B45309] hover:bg-[#92400E] text-white"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Download 1200×675 Card (PNG)
                </Button>
                <Button variant="outline" size="sm" onClick={handleCopyXReply}>
                  {copiedReply ? (
                    <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  {copiedReply ? 'Copied X Summary' : 'Copy X Reply'}
                </Button>
                <a
                  href="https://asterisk.pipes.pink/app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-1.5 rounded-lg border border-[#D6CEBA] bg-white text-xs font-semibold text-[#1C1917] hover:border-[#B45309] hover:text-[#B45309]"
                >
                  Asterisk
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </div>
            </div>

            {/* Pillar 1: Bridges & Physical Infrastructure */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-2">
                <div>
                  <span className="text-[11px] tabular-nums font-bold uppercase tracking-wider text-[#B45309]">
                    01 · Physical Infrastructure
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#1C1917]">
                    Bridges &amp; Commuter Exposure (FHWA NBI 2025)
                  </h3>
                </div>
                <Link
                  href="/data-stories?starter=fhwa-poor-bridges-daily-commuters"
                  className="text-xs font-semibold text-[#B45309] hover:underline"
                >
                  Explore National Bridge Story →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5DEC9] border-b border-[#E5DEC9] pb-4">
                <MetricCell
                  label="Poor-Condition Bridges"
                  value={`${fmtInt(county.poor_bridges)} / ${fmtInt(county.total_bridges)}`}
                  sub={`${fmtPct(county.poor_bridge_pct)} rated structurally poor`}
                  percentile={fmtPercentile(percentiles.poor_bridge_pct)}
                  alert={(county.poor_bridge_pct ?? 0) >= 12}
                />
                <MetricCell
                  label="Daily Crossings on Poor Bridges"
                  value={fmtInt(county.poor_bridge_daily_traffic)}
                  sub="Average Daily Traffic (ADT)"
                  percentile={fmtPercentile(percentiles.poor_bridge_daily_traffic)}
                />
                <MetricCell
                  label="Average Bridge Age"
                  value={county.avg_bridge_age_years !== null ? `${county.avg_bridge_age_years} yrs` : '—'}
                  sub={`${fmtPct(county.bridges_over_50_pct)} are 50+ years old`}
                />
                <MetricCell
                  label="FEMA Disaster Declarations"
                  value={fmtInt(county.fema_disasters_2020_2026)}
                  sub="OpenFEMA federal events (2020–2026)"
                  percentile={fmtPercentile(percentiles.fema_disasters_2020_2026)}
                  alert={(county.fema_disasters_2020_2026 ?? 0) >= 10}
                />
              </div>
            </div>

            {/* Pillar 2: Housing, Building Permits & Cost of Living */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-2">
                <div>
                  <span className="text-[11px] tabular-nums font-bold uppercase tracking-wider text-[#B45309]">
                    02 · Housing &amp; Household Economy
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#1C1917]">
                    Affordability, 2025 Construction &amp; Broadband (CHR 2025 · Census BPS)
                  </h3>
                </div>
                <Link
                  href="/data-stories?starter=census-2025-housing-construction-boom"
                  className="text-xs font-semibold text-[#B45309] hover:underline"
                >
                  Explore Housing &amp; Permits Story →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5DEC9] border-b border-[#E5DEC9] pb-4">
                <MetricCell
                  label="Severe Housing Burden"
                  value={fmtPct(county.severe_housing_cost_burden_pct)}
                  sub="Households paying 50%+ of income"
                  percentile={fmtPercentile(percentiles.severe_housing_cost_burden_pct)}
                  alert={(county.severe_housing_cost_burden_pct ?? 0) >= 18}
                />
                <MetricCell
                  label="2025 Residential Permits"
                  value={fmtInt(county.permits_2025_total_units)}
                  sub={`${fmtMillions(county.permits_2025_valuation_m)} · YoY ${
                    county.permits_yoy_change_pct !== null
                      ? `${county.permits_yoy_change_pct > 0 ? '+' : ''}${county.permits_yoy_change_pct.toFixed(1)}%`
                      : '—'
                  }`}
                  percentile={fmtPercentile(percentiles.permits_2025_total_units)}
                />
                <MetricCell
                  label="Median Household Income"
                  value={fmtMoney(county.median_household_income)}
                  sub={`Homeownership ${fmtPct(county.homeownership_pct)} · Child poverty ${fmtPct(county.child_poverty_pct)}`}
                  percentile={fmtPercentile(percentiles.median_household_income)}
                />
                <MetricCell
                  label="Broadband &amp; Child Care"
                  value={fmtPct(county.broadband_access_pct)}
                  sub={`Broadband · Child care ${fmtPct(county.child_care_cost_burden_pct)} of income`}
                  percentile={fmtPercentile(percentiles.broadband_access_pct)}
                />
              </div>
            </div>

            {/* Pillar 3: Federal Spending, IRS Migration & Local Banking */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-2">
                <div>
                  <span className="text-[11px] tabular-nums font-bold uppercase tracking-wider text-[#B45309]">
                    03 · Public Money &amp; Local Tax Base
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#1C1917]">
                    USAspending FY2025, IRS Migration &amp; FDIC Banking
                  </h3>
                </div>
                <Link
                  href="/data-stories?starter=usaspending-fy25-federal-grants-contracts"
                  className="text-xs font-semibold text-[#B45309] hover:underline"
                >
                  Explore Federal Spending Story →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5DEC9] border-b border-[#E5DEC9] pb-4">
                <MetricCell
                  label="FY2025 Federal Contracts"
                  value={fmtMillions(county.fy2025_contracts_m)}
                  sub="Direct procurement place of performance"
                  percentile={fmtPercentile(percentiles.fy2025_contracts_m)}
                />
                <MetricCell
                  label="FY2025 Federal Grants"
                  value={fmtMillions(county.fy2025_grants_m)}
                  sub={`Total per capita: ${fmtMoney(county.fy2025_per_capita)}`}
                  percentile={fmtPercentile(percentiles.fy2025_grants_m)}
                />
                <MetricCell
                  label="IRS Net AGI Migration"
                  value={fmtMillions(county.irs_net_agi_millions, true)}
                  sub={
                    county.irs_net_returns !== null
                      ? `${county.irs_net_returns > 0 ? '+' : ''}${fmtInt(county.irs_net_returns)} net tax returns (2022–23)`
                      : 'IRS SOI return flow'
                  }
                  percentile={fmtPercentile(percentiles.irs_net_agi_millions)}
                />
                <MetricCell
                  label="FDIC Bank Capacity (2024)"
                  value={
                    county.banking_desert_flag === 1
                      ? 'Banking Desert'
                      : `${fmtInt(county.fdic_branches_2024)} branches`
                  }
                  sub={`${fmtMillions(county.fdic_deposits_millions_2024)} insured deposits`}
                  alert={county.banking_desert_flag === 1}
                />
              </div>
            </div>

            {/* Pillar 4: Healthcare Access & Community Resilience */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-2">
                <div>
                  <span className="text-[11px] tabular-nums font-bold uppercase tracking-wider text-[#B45309]">
                    04 · Health &amp; Access Infrastructure
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#1C1917]">
                    Acute Hospitals &amp; Access Barriers (HHS · CDC PLACES 2024)
                  </h3>
                </div>
                <Link
                  href="/data-stories?starter=public-health-disability-hospital-deserts"
                  className="text-xs font-semibold text-[#B45309] hover:underline"
                >
                  Explore Hospital Deserts Story →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5DEC9] border-b border-[#E5DEC9] pb-4">
                <MetricCell
                  label="HHS Acute Hospitals"
                  value={
                    county.hospital_desert_flag === 1
                      ? '0 (Hospital Desert)'
                      : fmtInt(county.hhs_hospitals_count)
                  }
                  sub="Registered acute inpatient facilities"
                  alert={county.hospital_desert_flag === 1}
                />
                <MetricCell
                  label="Smoothed Disability Rate"
                  value={fmtPct(county.eb_smoothed_disability_pct)}
                  sub="Empirical Bayes age-adjusted prevalence"
                />
                <MetricCell
                  label="Uninsured Adults"
                  value={fmtPct(county.uninsured_adj_prev)}
                  sub="CDC PLACES age-adjusted share"
                />
                <MetricCell
                  label="School Funding Adequacy"
                  value={
                    county.school_funding_adequacy_usd !== null
                      ? `${county.school_funding_adequacy_usd >= 0 ? '+' : ''}${fmtMoney(county.school_funding_adequacy_usd)}`
                      : '—'
                  }
                  sub="Per-pupil vs. adequacy benchmark (CHR 2025)"
                  alert={(county.school_funding_adequacy_usd ?? 0) < -3000}
                />
              </div>
            </div>

            {/* Bottom Callout to Run Custom SQL */}
            <div className="rounded-xl bg-[#F6F3EC] border border-[#E5DEC9] p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-xl space-y-1">
                <p className="text-xs tabular-nums font-bold uppercase tracking-wider text-[#B45309]">
                  100% Local DuckDB-Wasm · SHA-256 Verified
                </p>
                <h4 className="text-lg font-serif font-bold text-[#1C1917]">
                  Want to compare {county.county_name} against every county in {county.state_abbr}?
                </h4>
                <p className="text-sm text-[#57534E]">
                  Open the Data Stories Studio to query the raw Zstd Parquet shards directly in your browser and export custom 1200×675 X &amp; Asterisk chart cards.
                </p>
              </div>
              <Link
                href="/data-stories?dataset=housingEconomy"
                className="px-5 py-2.5 rounded-xl bg-[#1C1917] text-[#FAF8F5] text-sm font-bold hover:bg-[#B45309] transition-colors"
              >
                Launch Data Stories Studio →
              </Link>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}

function MetricCell({
  label,
  value,
  sub,
  percentile,
  alert,
}: {
  label: string;
  value: string;
  sub: string;
  percentile?: string | null;
  alert?: boolean;
}) {
  return (
    <div className="py-3 sm:px-4 first:sm:pl-0 last:sm:pr-0 flex flex-col justify-between gap-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#57534E]">{label}</span>
        {percentile && (
          <span className="text-[10px] tabular-nums px-1.5 py-0.5 rounded bg-[#F6F3EC] border border-[#E5DEC9] text-[#57534E]">
            {percentile}
          </span>
        )}
      </div>
      <div className={`text-2xl tabular-nums font-bold tracking-tight flex items-center gap-1.5 ${alert ? 'text-[#B45309]' : 'text-[#1C1917]'}`}>
        {alert && <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0" />}
        <span>{value}</span>
      </div>
      <span className="text-xs text-[#78716C] leading-snug">{sub}</span>
    </div>
  );
}
