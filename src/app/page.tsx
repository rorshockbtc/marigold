"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Download,
  ExternalLink,
  Globe,
  HardDrive,
  Lock,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { MarigoldAtlasCanvas } from "@/components/home/MarigoldAtlasCanvas";
import { MarigoldPetalHub } from "@/components/home/MarigoldPetalHub";
import { DataWatchesSection } from "@/components/home/DataWatchesSection";
import type { CountyScorecardRecord } from "@/app/api/county-scorecard/route";

const SPOTLIGHT_COUNTIES = [
  { fips: "37183", label: "Wake, NC" },
  { fips: "17031", label: "Cook, IL" },
  { fips: "04013", label: "Maricopa, AZ" },
  { fips: "28049", label: "Hinds, MS" },
  { fips: "42003", label: "Allegheny, PA" },
  { fips: "36005", label: "Bronx, NY" },
];

const QUICK_FETCH_PRESETS = [
  {
    label: "U.S. Treasury Daily Debt (Live JSON)",
    url: "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=90",
  },
  {
    label: "Treasury Avg Interest Rates (Live JSON)",
    url: "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page[size]=100",
  },
];

const FLAGSHIP_STORIES = [
  {
    number: "01",
    category: "Physical Infrastructure · FHWA 2025",
    badge: "Public Parquet · 90 KB",
    title: "163.8 Million Daily Crossings Happen Over Structurally Deficient Bridges",
    summary:
      "Every one of America’s 624,167 inspected bridges rolled up by county—exposing where daily commuter risk concentrates in metro corridors vs. rural maintenance backlogs.",
    metric: "41,677 poor bridges · 3,214 counties",
    href: "/data-stories?starter=fhwa-poor-bridges-daily-commuters",
    cta: "Open Interactive Story",
  },
  {
    number: "02",
    category: "Housing & Supply · Census BPS + CHR 2025",
    badge: "Monthly Watch · 132 KB",
    title: "1.43 Million New Homes Permitted in 2025: Where America Is Actually Building",
    summary:
      "Comparing $378.5B in new residential building permits against severe housing cost burden across 3,152 counties separates metros building out of inflation from constrained markets.",
    metric: "1.43M units · $378.5B valuation",
    href: "/data-stories?starter=census-2025-housing-construction-boom",
    cta: "Open Interactive Story",
  },
  {
    number: "03",
    category: "Flagship Offline PII Case Study · MS & NC Editions",
    badge: "100% Local-Only Audit",
    title: "Mississippi vs. North Carolina: Two Opposite Demographic Forces Behind 100%+ Civic Rolls",
    summary:
      "Our signature proof of private local compute: auditing millions of sensitive state roll records offline on a laptop, then joining Zero-PII county totals against Census 90% MOE bounds and IRS migration.",
    metric: "182 counties · Zero PII uploaded",
    href: "/reports/mississippi-playbook-analysis",
    secondaryHref: "/data-stories?starter=ms-nc-cvap-moe-outliers",
    cta: "Read Full MS & NC Report",
  },
  {
    number: "04",
    category: "Public Money · USAspending FY2025",
    badge: "Monthly Watch · 112 KB",
    title: "Follow the $709.5B in FY2025 Federal Contracts & $313.2B in Grants by County",
    summary:
      "Stripping Medicare administrative pass-throughs out of $4.07T in total obligations reveals where federal procurement and grant dollars actually land across 3,222 counties.",
    metric: "$709.5B contracts · $313.2B grants",
    href: "/data-stories?starter=usaspending-fy25-federal-grants-contracts",
    cta: "Open Interactive Story",
  },
  {
    number: "05",
    category: "Healthcare Access · CDC PLACES + HHS",
    badge: "Public Parquet · 112 KB",
    title: "659 U.S. Counties Have Zero Acute Hospitals — Here Is Where Need Peaks",
    summary:
      "Joining 6,732 HHS registered hospitals with Empirical Bayes disability and transportation barrier rates highlights the exact counties facing compounding access gaps.",
    metric: "659 hospital deserts · 3,143 counties",
    href: "/data-stories?starter=public-health-disability-hospital-deserts",
    cta: "Open Interactive Story",
  },
];

function fmtMillions(n: number | null | undefined, plus = false): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  const sign = n < 0 ? "-" : plus && n > 0 ? "+" : "";
  const abs = Math.abs(n);
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(2)}B`;
  return `${sign}$${abs.toFixed(1)}M`;
}

export default function MarketingHomePage() {
  const router = useRouter();
  const [motionPaused, setMotionPaused] = useState(false);
  const [intakeTab, setIntakeTab] = useState<"atlas" | "fetch" | "offline">("atlas");

  // Live Hero County Pulse (real data from /api/county-scorecard)
  const [activeFips, setActiveFips] = useState("37183");
  const [pulseCounty, setPulseCounty] = useState<CountyScorecardRecord | null>(null);
  const [loadingPulse, setLoadingPulse] = useState(false);

  // Live Fetch Any Public URL input
  const [remoteUrl, setRemoteUrl] = useState(QUICK_FETCH_PRESETS[0].url);
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mq.matches) setMotionPaused(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingPulse(true);
    fetch(`/api/county-scorecard?fips=${encodeURIComponent(activeFips)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.county) {
          setPulseCounty(data.county);
        }
      })
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setLoadingPulse(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeFips]);

  const handleLaunchRemoteUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    const trimmed = remoteUrl.trim();
    if (!trimmed.startsWith("https://")) {
      setUrlError("Please enter a public https:// CSV or JSON dataset URL.");
      return;
    }
    try {
      new URL(trimmed);
    } catch {
      setUrlError("Please enter a valid URL.");
      return;
    }
    router.push(`/data-stories?fetchUrl=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="bg-[#FAF8F5] text-[#111827] font-sans selection:bg-[#B45309]/20 selection:text-[#B45309]">
      {/* ===================================================================== */}
      {/* THRESHOLD HERO: Living Botanical Cartographic Atlas + 3-Door Intake   */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden border-b border-[#E5DEC9] px-4 sm:px-8 pt-10 pb-14 sm:pt-14 sm:pb-16">
        <MarigoldAtlasCanvas paused={motionPaused} />

        <div className="relative z-10 max-w-6xl mx-auto space-y-8">
          {/* Top Eyebrow & WCAG 2.2.2 Motion Control */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3EFE9]/95 border border-[#E5DEC9] text-xs font-mono font-semibold text-[#92400E]">
              <span>❁ SISTER APP TO PIPES |||</span>
              <span className="opacity-40">·</span>
              <span>LOCAL-FIRST BIG DATA OBSERVATORY</span>
              <span className="opacity-40">·</span>
              <span className="text-[#2D5A3D]">ZERO CLOUD PII</span>
            </div>

            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-full border border-[#D6CEBA] bg-white/95 text-xs font-mono font-semibold text-[#111827] hover:border-[#B45309] hover:text-[#B45309] transition-colors cursor-pointer"
            >
              {motionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{motionPaused ? "Play motion" : "Pause motion"}</span>
            </button>
          </div>

          {/* Editorial Display Headline */}
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111827] leading-[1.05]">
              Big public data,{" "}
              <span className="font-serif italic font-normal text-[#B45309]">
                built for your laptop.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-2xl">
              Explore millions of rows of federal reports, bridges, housing, public spending, health, and local files directly in browser DuckDB-Wasm—subscribe to recurring monthly releases, publish verified Data Stories, or lock automatically into air-gapped offline compute when analyzing private files like voter rolls.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/data-stories"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Data Stories Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/county"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D6CEBA] bg-white/95 hover:border-[#B45309] text-[#111827] hover:text-[#B45309] text-sm font-semibold transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span>Look Up Any County (3,231)</span>
              </Link>
            </div>
          </div>

          {/* 3-Door Interactive Data Hub (Zero Nested Cards: 1px Hairlines on White Paper) */}
          <div className="bg-white/95 backdrop-blur-xs border border-[#E5DEC9] rounded-2xl overflow-hidden shadow-xs">
            <div className="flex flex-wrap border-b border-[#E5DEC9] bg-[#F3EFE9]/85">
              {(
                [
                  { id: "atlas", label: "01 · Instant Public Atlas" },
                  { id: "fetch", label: "02 · Fetch Any Public URL" },
                  { id: "offline", label: "03 · Offline PII & Multi-GB Stream" },
                ] as const
              ).map((tab) => {
                const isActive = intakeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setIntakeTab(tab.id)}
                    className={`min-h-[48px] px-5 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                      isActive
                        ? "border-[#B45309] bg-white text-[#111827]"
                        : "border-transparent text-[#4B5563] hover:text-[#111827]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Door 1: Instant Live County Pulse */}
            {intakeTab === "atlas" && (
              <div className="p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">
                      Live County Pulse:
                    </span>
                    {SPOTLIGHT_COUNTIES.map((c) => (
                      <button
                        key={c.fips}
                        type="button"
                        onClick={() => setActiveFips(c.fips)}
                        className={`min-h-[36px] px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          activeFips === c.fips
                            ? "bg-[#111827] text-[#FAF8F5] border-[#111827]"
                            : "bg-[#FAF8F5] text-[#111827] border-[#E5DEC9] hover:border-[#B45309] hover:text-[#B45309]"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <Link
                    href={`/county?fips=${activeFips}`}
                    className="text-xs font-mono font-semibold text-[#B45309] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Full County Scorecard &amp; PNG Card</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5DEC9] border-t border-[#E5DEC9] pt-4">
                  <div className="py-2 sm:px-4 first:sm:pl-0 space-y-1">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">
                      Poor Bridges (FHWA)
                    </div>
                    <div className="text-2xl font-mono font-bold tabular-nums text-[#111827]">
                      {loadingPulse && !pulseCounty
                        ? "…"
                        : `${pulseCounty?.poor_bridges?.toLocaleString() ?? "—"} / ${pulseCounty?.total_bridges?.toLocaleString() ?? "—"}`}
                    </div>
                    <div className="text-xs text-[#4B5563]">
                      {pulseCounty?.poor_bridge_daily_traffic !== null &&
                      pulseCounty?.poor_bridge_daily_traffic !== undefined
                        ? `${pulseCounty.poor_bridge_daily_traffic.toLocaleString()} daily crossings`
                        : "FHWA 2025 NBI"}
                    </div>
                  </div>
                  <div className="py-2 sm:px-4 space-y-1">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">
                      2025 Housing Permits
                    </div>
                    <div className="text-2xl font-mono font-bold tabular-nums text-[#B45309]">
                      {pulseCounty?.permits_2025_total_units?.toLocaleString() ?? "—"}
                    </div>
                    <div className="text-xs text-[#4B5563]">
                      {pulseCounty?.severe_housing_cost_burden_pct !== null &&
                      pulseCounty?.severe_housing_cost_burden_pct !== undefined
                        ? `${pulseCounty.severe_housing_cost_burden_pct.toFixed(1)}% severe housing burden`
                        : "Census BPS + CHR 2025"}
                    </div>
                  </div>
                  <div className="py-2 sm:px-4 space-y-1">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">
                      FY25 Federal Contracts
                    </div>
                    <div className="text-2xl font-mono font-bold tabular-nums text-[#111827]">
                      {fmtMillions(pulseCounty?.fy2025_contracts_m)}
                    </div>
                    <div className="text-xs text-[#4B5563]">
                      Grants: {fmtMillions(pulseCounty?.fy2025_grants_m)} (USAspending)
                    </div>
                  </div>
                  <div className="py-2 sm:px-4 last:sm:pr-0 space-y-1">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">
                      IRS Net AGI Migration
                    </div>
                    <div className="text-2xl font-mono font-bold tabular-nums text-[#111827]">
                      {fmtMillions(pulseCounty?.irs_net_agi_millions, true)}
                    </div>
                    <div className="text-xs text-[#4B5563]">
                      {pulseCounty?.hhs_hospitals_count !== null &&
                      pulseCounty?.hhs_hospitals_count !== undefined
                        ? `${pulseCounty.hhs_hospitals_count} acute hospitals · ${pulseCounty.fdic_branches_2024 ?? "—"} banks`
                        : "IRS SOI + FDIC 2024"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Door 2: Real Working Fetch Any Public URL */}
            {intakeTab === "fetch" && (
              <form onSubmit={handleLaunchRemoteUrl} className="p-5 sm:p-6 space-y-4">
                <div className="space-y-1">
                  <h2 className="font-serif font-bold text-lg text-[#111827]">
                    Paste Any Public CSV or JSON API URL → Query Immediately in DuckDB-Wasm
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4B5563]">
                    Bring any open government endpoint (U.S. Treasury Fiscal Data, Census, data.gov, city open-data portals, GitHub CSVs). Marigold enforces Zero-PII checks, pins a SHA-256 hash, and mounts it directly into your browser SQL table.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <input
                    type="url"
                    value={remoteUrl}
                    onChange={(e) => setRemoteUrl(e.target.value)}
                    placeholder="https://api.fiscaldata.treasury.gov/services/api/..."
                    aria-label="Public dataset HTTPS URL"
                    className="flex-1 min-w-[260px] min-h-[44px] px-4 rounded-xl border border-[#D6CEBA] bg-[#FAF8F5] text-sm font-mono text-[#111827] focus:outline-none focus:border-[#B45309]"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 rounded-xl bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Fetch &amp; Explore</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {urlError && <p className="text-xs font-semibold text-[#B45309]">{urlError}</p>}

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-[#4B5563]">Try live public APIs:</span>
                  {QUICK_FETCH_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setRemoteUrl(p.url)}
                      className="min-h-[34px] px-3 rounded-full border border-[#E5DEC9] bg-[#FAF8F5] text-[#111827] hover:border-[#B45309] hover:text-[#B45309] font-medium cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </form>
            )}

            {/* Door 3: Offline PII & Multi-GB Streaming */}
            {intakeTab === "offline" && (
              <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-6">
                <div className="max-w-2xl space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#D97706] text-[#92400E] text-xs font-mono font-bold">
                      <Lock className="w-3 h-3" />
                      AUTO AIR-GAP LOCK
                    </span>
                    <h2 className="font-serif font-bold text-lg text-[#111827]">
                      Analyze 4GB+ &amp; Sensitive PII Files Strictly Offline
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                    When you upload a statewide voter roll, donor sheet, or municipal ledger containing personal names or addresses, Marigold automatically locks out cloud egress—streaming chunks in O(1) memory in your browser or via our native Rust engine inside <strong className="text-[#111827]">Pipes.app</strong> (`~/Documents/Marigold_Local`).
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/data-prep"
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-xl bg-[#111827] hover:bg-[#B45309] text-white text-xs font-semibold transition-colors"
                  >
                    <HardDrive className="w-4 h-4" />
                    <span>Open Browser Chunker</span>
                  </Link>
                  <a
                    href="https://pipes.pink/download?module=marigold"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-xl border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-[#111827] hover:text-[#B45309] text-xs font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Pipes.app Desktop (4GB+ Rust)</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 1: INTERACTIVE MARIGOLD PETAL HUB & LIVE DATA LENS            */}
      {/* ===================================================================== */}
      <MarigoldPetalHub />

      {/* ===================================================================== */}
      {/* SECTION 2: RECURRING DATA WATCHES (LIVE TREASURY + PARQUET FEEDS)     */}
      {/* ===================================================================== */}
      <DataWatchesSection />

      {/* ===================================================================== */}
      {/* SECTION 3: FLAGSHIP EDITORIAL DATA STORIES (SEMI-INSPIRED SHELF)      */}
      {/* ===================================================================== */}
      <section id="flagship-stories" className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-16 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B45309]">
                03 · Flagship Data Stories · Published by CHB Co-op
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
                Stories anyone can audit{" "}
                <span className="italic font-normal text-[#B45309]">down to the row.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                Every investigation pairs plain-English reporting with the exact SQL query, SHA-256 dataset digest, and a 1-click 1200×675 archival chart card ready for X, Threads, or Substack.
              </p>
            </div>
            <Link
              href="/data-stories"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full border border-[#D6CEBA] bg-white text-xs font-mono font-semibold text-[#111827] hover:border-[#B45309] hover:text-[#B45309] transition-colors"
            >
              <span>Browse All 10 Starters</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Hairline-Divided Editorial Index (Zero Nested Cards) */}
          <div className="border-t border-b border-[#E5DEC9] divide-y divide-[#E5DEC9]">
            {FLAGSHIP_STORIES.map((story) => (
              <article
                key={story.number}
                className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start hover:bg-[#F3EFE9]/55 transition-colors px-3 -mx-3 rounded-xl"
              >
                <div className="lg:col-span-2 flex lg:flex-col items-baseline lg:items-start gap-3">
                  <span className="font-mono text-2xl font-bold text-[#B45309]/80">
                    {story.number}
                  </span>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[#F3EFE9] border border-[#E5DEC9] text-[#4B5563]">
                    {story.badge}
                  </span>
                </div>

                <div className="lg:col-span-7 space-y-1.5">
                  <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#2D5A3D]">
                    {story.category}
                  </div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#111827] leading-snug">
                    <Link href={story.href} className="hover:text-[#B45309] transition-colors">
                      {story.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-[#4B5563] leading-relaxed">{story.summary}</p>
                </div>

                <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-3">
                  <span className="text-xs font-mono font-semibold text-[#111827]">
                    {story.metric}
                  </span>
                  <div className="flex flex-wrap lg:justify-end gap-2">
                    <Link
                      href={story.href}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-4 rounded-full bg-[#111827] hover:bg-[#B45309] text-[#FAF8F5] text-xs font-semibold transition-colors"
                    >
                      <span>{story.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {story.secondaryHref && (
                      <Link
                        href={story.secondaryHref}
                        className="min-h-[40px] inline-flex items-center px-3.5 rounded-full border border-[#D6CEBA] bg-white hover:border-[#B45309] text-xs font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
                      >
                        Live SQL
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 4: FOUR CLEAR USE CASES + SISTER-APP CONSTELLATION            */}
      {/* ===================================================================== */}
      <section className="bg-[#F3EFE9] py-16 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B45309]">
              04 · Built for Everyday Curiosity &amp; Serious Verification
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
              One local engine. Four ways people use it.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5DEC9] border-t border-b border-[#E5DEC9]">
            <div className="py-6 sm:px-5 first:sm:pl-0 space-y-2">
              <div className="text-xs font-mono font-bold text-[#B45309]">01 · EVERYDAY CITIZENS</div>
              <h3 className="font-serif font-bold text-lg text-[#111827]">Read Your County</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Inspect bridges you cross, rent burden, new home construction, school funding, and local hospitals—zero spreadsheets required.
              </p>
            </div>
            <div className="py-6 sm:px-5 space-y-2">
              <div className="text-xs font-mono font-bold text-[#B45309]">02 · WRITERS &amp; ANALYSTS</div>
              <h3 className="font-serif font-bold text-lg text-[#111827]">Tell Data Stories</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Cross-join public Parquet shards in browser SQL, export 1200×675 archival PNG cards, and publish via Asterisk with SHA-256 receipts.
              </p>
            </div>
            <div className="py-6 sm:px-5 space-y-2">
              <div className="text-xs font-mono font-bold text-[#B45309]">03 · RECURRING TRACKERS</div>
              <h3 className="font-serif font-bold text-lg text-[#111827]">Watch Monthly Releases</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Subscribe to U.S. Treasury, Census permits, USAspending, and OpenFEMA—or add your own custom public CSV/JSON URLs.
              </p>
            </div>
            <div className="py-6 sm:px-5 last:sm:pr-0 space-y-2">
              <div className="text-xs font-mono font-bold text-[#B45309]">04 · SENSITIVE LOCAL AUDITS</div>
              <h3 className="font-serif font-bold text-lg text-[#111827]">Air-Gapped PII Mode</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Analyze multi-GB voter rolls or private ledgers strictly offline on your own drive—0 bytes uploaded, provably compliant.
              </p>
            </div>
          </div>

          {/* CHB Sister-App Constellation Strip */}
          <div className="bg-white border border-[#E5DEC9] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#2D5A3D]">
                Colon Hyphen Bracket Open-Source Ecosystem
              </div>
              <h3 className="font-serif font-bold text-2xl text-[#111827]">
                Analyze in Marigold ❁ · Archive in Pipes ||| · Publish with Asterisk *
              </h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Marigold is the quantitative sister app to Pipes—and runs natively inside <strong className="text-[#111827]">Pipes.app</strong> with our O(1)-memory Rust streaming engine for 4GB+ archives.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="https://pipes.pink/explore/marigoldinsights"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-xs font-mono font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
              >
                <span>Pipes ||| Canon</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://asterisk.pipes.pink/app"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-xs font-mono font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
              >
                <span>Asterisk * Composer</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://pipes.pink/download?module=marigold"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-xs font-mono font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Get Pipes.app</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
