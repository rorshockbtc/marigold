"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Compass,
  Download,
  ExternalLink,
  Globe,
  HardDrive,
  Lock,
  Pause,
  Play,
  Radio,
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

const WHAT_MARIGOLD_DOES = [
  {
    eyebrow: "Public Big Data, Instant",
    title: "Explore millions of public rows right in your browser",
    body: "Bridges, housing permits, federal spending, IRS income migration, hospitals, and Treasury reports come pre-compiled into lightweight Parquet shards—no accounts, no cloud database, no setup.",
    href: "/how-it-works?lane=citizens",
    cta: "See citizen workflow",
    icon: Globe,
  },
  {
    eyebrow: "Recurring Data Watches",
    title: "Subscribe to federal releases like a living feed",
    body: "Follow daily Treasury reports, monthly Census permits, USAspending updates, or your own public HTTPS dataset URLs. Fresh verified shards stream directly to your workspace.",
    href: "/how-it-works?lane=trackers",
    cta: "See recurring watches",
    icon: Radio,
  },
  {
    eyebrow: "Private & Offline by Default",
    title: "Analyze sensitive files strictly on your own laptop",
    body: "When a dataset contains personal records—like statewide voter rolls or local ledgers—Marigold locks into air-gapped local compute and streams 4GB+ files via browser chunking or Pipes.app.",
    href: "/how-it-works?lane=auditors",
    cta: "See offline PII mode",
    icon: Lock,
  },
];

const FLAGSHIP_STORIES = [
  {
    number: "01",
    category: "Physical Infrastructure · FHWA 2025",
    badge: "Public Parquet",
    title: "163.8 Million Daily Crossings Happen Over Structurally Deficient Bridges",
    summary:
      "Every one of America’s 624,167 inspected bridges rolled up by county—exposing where daily commuter risk concentrates in metro corridors versus rural maintenance backlogs.",
    metric: "41,677 poor bridges · 3,214 counties",
    href: "/data-stories?starter=fhwa-poor-bridges-daily-commuters",
    cta: "Open Story",
  },
  {
    number: "02",
    category: "Housing & Supply · Census BPS + CHR 2025",
    badge: "Monthly Watch",
    title: "1.43 Million New Homes Permitted in 2025: Where America Is Actually Building",
    summary:
      "Comparing $378.5B in new residential building permits against severe housing cost burden across 3,152 counties separates metros building out of inflation from constrained markets.",
    metric: "1.43M units · $378.5B valuation",
    href: "/data-stories?starter=census-2025-housing-construction-boom",
    cta: "Open Story",
  },
  {
    number: "03",
    category: "Flagship Offline PII Case Study · MS & NC Editions",
    badge: "Local-Only Audit",
    title: "Mississippi vs. North Carolina: Two Opposite Demographic Forces Behind 100%+ Civic Rolls",
    summary:
      "Our signature proof of private local compute: auditing millions of sensitive state roll records offline on a laptop, then joining Zero-PII county totals against Census 90% MOE bounds and IRS migration.",
    metric: "182 counties · Zero PII uploaded",
    href: "/reports/mississippi-playbook-analysis",
    secondaryHref: "/data-stories?starter=ms-nc-cvap-moe-outliers",
    cta: "Read Full Report",
  },
  {
    number: "04",
    category: "Public Money · USAspending FY2025",
    badge: "Monthly Watch",
    title: "Follow the $709.5B in FY2025 Federal Contracts & $313.2B in Grants by County",
    summary:
      "Stripping Medicare administrative pass-throughs out of $4.07T in total obligations reveals where federal procurement and grant dollars actually land across 3,222 counties.",
    metric: "$709.5B contracts · $313.2B grants",
    href: "/data-stories?starter=usaspending-fy25-federal-grants-contracts",
    cta: "Open Story",
  },
  {
    number: "05",
    category: "Healthcare Access · CDC PLACES + HHS",
    badge: "Public Parquet",
    title: "659 U.S. Counties Have Zero Acute Hospitals — Here Is Where Need Peaks",
    summary:
      "Joining 6,732 HHS registered hospitals with Empirical Bayes disability and transportation barrier rates highlights the exact counties facing compounding access gaps.",
    metric: "659 hospital deserts · 3,143 counties",
    href: "/data-stories?starter=public-health-disability-hospital-deserts",
    cta: "Open Story",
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

  const [activeFips, setActiveFips] = useState("37183");
  const [pulseCounty, setPulseCounty] = useState<CountyScorecardRecord | null>(null);
  const [loadingPulse, setLoadingPulse] = useState(false);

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
      <section className="relative overflow-hidden border-b border-[#E5DEC9] px-4 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-24">
        <MarigoldAtlasCanvas paused={motionPaused} />

        <div className="relative z-10 max-w-6xl mx-auto space-y-10">
          {/* Calm Top Eyebrow & WCAG 2.2.2 Motion Control */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#6B7280]">
              <span className="text-[#B45309] font-semibold">Marigold ❁</span>
              <span className="opacity-40">·</span>
              <span>Sister app to Pipes</span>
              <span className="opacity-40">·</span>
              <span className="text-[#2D5A3D] font-medium">Local-first &amp; Zero-PII</span>
            </div>

            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 rounded-full border border-[#E5DEC9] bg-white/90 text-xs font-medium text-[#4B5563] hover:border-[#B45309] hover:text-[#111827] transition-colors cursor-pointer"
            >
              {motionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{motionPaused ? "Play motion" : "Pause motion"}</span>
            </button>
          </div>

          {/* Editorial Display Headline */}
          <div className="max-w-3xl space-y-5">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-[#111827] leading-[1.06]">
              Big public data,{" "}
              <span className="italic font-normal text-[#B45309]">
                built for your laptop.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-2xl">
              Explore millions of rows of federal reports, bridges, housing, public spending, health, and local files directly in your browser—subscribe to monthly releases automatically, tell verifiable data stories, or work completely offline on private files.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/data-stories"
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Data Stories Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/how-it-works"
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D6CEBA] bg-white/95 hover:border-[#B45309] text-[#111827] hover:text-[#B45309] text-sm font-semibold transition-colors"
              >
                <Compass className="w-4 h-4" />
                <span>How It Works</span>
              </Link>
            </div>
          </div>

          {/* 3-Door Interactive Data Hub (Spacious, Ultra-Clean Sans-Serif) */}
          <div className="bg-white/95 backdrop-blur-xs border border-[#E5DEC9] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(28,25,23,0.05)]">
            <div className="flex flex-wrap border-b border-[#E5DEC9] bg-[#F3EFE9]/75 px-2 pt-2 gap-1">
              {(
                [
                  { id: "atlas", label: "Instant Public Atlas" },
                  { id: "fetch", label: "Fetch Any Public URL" },
                  { id: "offline", label: "Offline PII & Multi-GB Files" },
                ] as const
              ).map((tab) => {
                const isActive = intakeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setIntakeTab(tab.id)}
                    className={`min-h-[44px] px-5 rounded-t-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-white text-[#111827] border-t border-x border-[#E5DEC9] -mb-px"
                        : "text-[#6B7280] hover:text-[#111827]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Door 1: Instant Live County Pulse */}
            {intakeTab === "atlas" && (
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mr-1">
                      Inspect a county
                    </span>
                    {SPOTLIGHT_COUNTIES.map((c) => (
                      <button
                        key={c.fips}
                        type="button"
                        onClick={() => setActiveFips(c.fips)}
                        className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          activeFips === c.fips
                            ? "bg-[#111827] text-[#FAF8F5] border-[#111827]"
                            : "bg-[#FAF8F5] text-[#374151] border-[#E5DEC9] hover:border-[#B45309] hover:text-[#B45309]"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <Link
                    href={`/county?fips=${activeFips}`}
                    className="text-sm font-semibold text-[#B45309] hover:underline inline-flex items-center gap-1.5"
                  >
                    <span>Full County Scorecard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EFECE4] border-t border-[#EFECE4] pt-6">
                  <div className="py-3 sm:px-5 first:sm:pl-0 space-y-1.5">
                    <div className="text-xs font-medium text-[#6B7280]">Poor Bridges (FHWA)</div>
                    <div className="text-2xl font-semibold tabular-nums tracking-tight text-[#111827]">
                      {loadingPulse && !pulseCounty
                        ? "…"
                        : `${pulseCounty?.poor_bridges?.toLocaleString() ?? "—"} / ${pulseCounty?.total_bridges?.toLocaleString() ?? "—"}`}
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      {pulseCounty?.poor_bridge_daily_traffic !== null &&
                      pulseCounty?.poor_bridge_daily_traffic !== undefined
                        ? `${pulseCounty.poor_bridge_daily_traffic.toLocaleString()} daily crossings`
                        : "FHWA 2025 Bridge Inventory"}
                    </div>
                  </div>
                  <div className="py-3 sm:px-5 space-y-1.5">
                    <div className="text-xs font-medium text-[#6B7280]">2025 Housing Permits</div>
                    <div className="text-2xl font-semibold tabular-nums tracking-tight text-[#B45309]">
                      {pulseCounty?.permits_2025_total_units?.toLocaleString() ?? "—"}
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      {pulseCounty?.severe_housing_cost_burden_pct !== null &&
                      pulseCounty?.severe_housing_cost_burden_pct !== undefined
                        ? `${pulseCounty.severe_housing_cost_burden_pct.toFixed(1)}% severe housing burden`
                        : "Census Building Permits 2025"}
                    </div>
                  </div>
                  <div className="py-3 sm:px-5 space-y-1.5">
                    <div className="text-xs font-medium text-[#6B7280]">FY25 Federal Contracts</div>
                    <div className="text-2xl font-semibold tabular-nums tracking-tight text-[#111827]">
                      {fmtMillions(pulseCounty?.fy2025_contracts_m)}
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      Grants: {fmtMillions(pulseCounty?.fy2025_grants_m)}
                    </div>
                  </div>
                  <div className="py-3 sm:px-5 last:sm:pr-0 space-y-1.5">
                    <div className="text-xs font-medium text-[#6B7280]">IRS Net Income Flow</div>
                    <div className="text-2xl font-semibold tabular-nums tracking-tight text-[#111827]">
                      {fmtMillions(pulseCounty?.irs_net_agi_millions, true)}
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      {pulseCounty?.hhs_hospitals_count !== null &&
                      pulseCounty?.hhs_hospitals_count !== undefined
                        ? `${pulseCounty.hhs_hospitals_count} hospitals · ${pulseCounty.fdic_branches_2024 ?? "—"} bank branches`
                        : "IRS Migration & FDIC"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Door 2: Real Working Fetch Any Public URL */}
            {intakeTab === "fetch" && (
              <form onSubmit={handleLaunchRemoteUrl} className="p-6 sm:p-8 space-y-5">
                <div className="space-y-1.5 max-w-2xl">
                  <h2 className="font-serif font-bold text-xl text-[#111827]">
                    Paste any public CSV or JSON API link to explore it immediately
                  </h2>
                  <p className="text-sm text-[#4B5563] leading-relaxed">
                    Works with U.S. Treasury Fiscal Data, Census, data.gov, city open-data portals, and public GitHub CSVs. Marigold checks for PII, hashes the source, and mounts it directly in your browser.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <input
                    type="url"
                    value={remoteUrl}
                    onChange={(e) => setRemoteUrl(e.target.value)}
                    placeholder="https://api.fiscaldata.treasury.gov/services/api/..."
                    aria-label="Public dataset HTTPS URL"
                    className="flex-1 min-w-[260px] min-h-[46px] px-4 rounded-xl border border-[#D6CEBA] bg-[#FAF8F5] text-sm text-[#111827] focus:outline-none focus:border-[#B45309]"
                  />
                  <button
                    type="submit"
                    className="min-h-[46px] px-6 rounded-xl bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Fetch &amp; Explore</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {urlError && <p className="text-xs font-semibold text-[#B45309]">{urlError}</p>}

                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-medium text-[#6B7280]">Try a live federal API:</span>
                  {QUICK_FETCH_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setRemoteUrl(p.url)}
                      className="min-h-[36px] px-3.5 rounded-full border border-[#E5DEC9] bg-[#FAF8F5] text-[#111827] hover:border-[#B45309] hover:text-[#B45309] font-medium cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </form>
            )}

            {/* Door 3: Offline PII & Multi-GB Streaming */}
            {intakeTab === "offline" && (
              <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
                <div className="max-w-2xl space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Automatic Air-Gap Protection</span>
                  </div>
                  <h2 className="font-serif font-bold text-xl text-[#111827]">
                    Analyze multi-GB and sensitive files strictly on your own machine
                  </h2>
                  <p className="text-sm text-[#4B5563] leading-relaxed">
                    When a dataset contains personal names or home addresses—like statewide voter rolls or local municipal ledgers—Marigold blocks cloud egress and streams chunks in browser memory or via our native Rust engine inside <strong className="text-[#111827]">Pipes.app</strong>.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/data-prep"
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full bg-[#111827] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors"
                  >
                    <HardDrive className="w-4 h-4" />
                    <span>Open Browser Chunker</span>
                  </Link>
                  <a
                    href="https://pipes.pink/download?module=marigold"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-[#111827] hover:text-[#B45309] text-sm font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Pipes.app Desktop</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* WHAT MARIGOLD DOES: 3 Spacious Editorial Cards + How It Works Link    */}
      {/* ===================================================================== */}
      <section className="border-b border-[#E5DEC9] bg-[#F3EFE9] py-20 sm:py-24 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
                What Marigold Does
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
                A personal data studio for curious people—not just data engineers.
              </h2>
              <p className="text-base text-[#4B5563] leading-relaxed">
                Public big data should belong to the public. Marigold brings the speed of a modern analytics warehouse onto your laptop so you can ask questions, track monthly releases, and publish clear, verifiable stories.
              </p>
            </div>
            <Link
              href="/how-it-works"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#D6CEBA] hover:border-[#B45309] text-sm font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
            >
              <span>Read How It Works &amp; Pick Your Swim Lane</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {WHAT_MARIGOLD_DOES.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_1px_3px_rgba(28,25,23,0.04)]"
                >
                  <div className="space-y-4">
                    <div className="w-11 h-11 rounded-xl bg-[#FAF8F5] border border-[#E5DEC9] flex items-center justify-center text-[#B45309]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                        {card.eyebrow}
                      </p>
                      <h3 className="font-serif font-bold text-xl text-[#111827] leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[#4B5563] leading-relaxed">{card.body}</p>
                    </div>
                  </div>

                  <Link
                    href={card.href}
                    className="text-sm font-semibold text-[#B45309] hover:text-[#111827] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* INTERACTIVE MARIGOLD PETAL HUB & LIVE DATA LENS                       */}
      {/* ===================================================================== */}
      <MarigoldPetalHub />

      {/* ===================================================================== */}
      {/* RECURRING DATA WATCHES (LIVE TREASURY + PARQUET FEEDS)                */}
      {/* ===================================================================== */}
      <DataWatchesSection />

      {/* ===================================================================== */}
      {/* FLAGSHIP EDITORIAL DATA STORIES SHELF                                 */}
      {/* ===================================================================== */}
      <section id="flagship-stories" className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-20 sm:py-24 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
                Flagship Data Stories
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
                Stories anyone can audit{" "}
                <span className="italic font-normal text-[#B45309]">down to the row.</span>
              </h2>
              <p className="text-base text-[#4B5563] leading-relaxed">
                Every story pairs plain-English reporting with the underlying query, verifiable dataset digest, and a 1-click 1200×675 chart card ready for X, Threads, or Substack.
              </p>
            </div>
            <Link
              href="/data-stories"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full border border-[#D6CEBA] bg-white text-sm font-semibold text-[#111827] hover:border-[#B45309] hover:text-[#B45309] transition-colors"
            >
              <span>Browse All Stories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="border-t border-b border-[#E5DEC9] divide-y divide-[#E5DEC9]">
            {FLAGSHIP_STORIES.map((story) => (
              <article
                key={story.number}
                className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start hover:bg-[#F3EFE9]/50 transition-colors px-4 -mx-4 rounded-2xl"
              >
                <div className="lg:col-span-2 flex lg:flex-col items-baseline lg:items-start gap-3">
                  <span className="text-2xl font-serif font-bold tabular-nums text-[#B45309]/80">
                    {story.number}
                  </span>
                  <span className="text-xs font-medium px-3 py-1 rounded-full bg-[#F3EFE9] border border-[#E5DEC9] text-[#4B5563]">
                    {story.badge}
                  </span>
                </div>

                <div className="lg:col-span-7 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#2D5A3D]">
                    {story.category}
                  </div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#111827] leading-snug">
                    <Link href={story.href} className="hover:text-[#B45309] transition-colors">
                      {story.title}
                    </Link>
                  </h3>
                  <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">{story.summary}</p>
                </div>

                <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-4">
                  <span className="text-xs font-semibold tabular-nums text-[#4B5563]">
                    {story.metric}
                  </span>
                  <div className="flex flex-wrap lg:justify-end gap-2">
                    <Link
                      href={story.href}
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-5 rounded-full bg-[#111827] hover:bg-[#B45309] text-[#FAF8F5] text-xs font-semibold transition-colors"
                    >
                      <span>{story.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {story.secondaryHref && (
                      <Link
                        href={story.secondaryHref}
                        className="min-h-[42px] inline-flex items-center px-4 rounded-full border border-[#D6CEBA] bg-white hover:border-[#B45309] text-xs font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
                      >
                        Live Query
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
      {/* SISTER-APP ECOSYSTEM CONSTELLATION                                    */}
      {/* ===================================================================== */}
      <section className="bg-[#F3EFE9] py-20 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white border border-[#E5DEC9] rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#2D5A3D]">
                Part of the Colon Hyphen Bracket Studio
              </p>
              <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#111827]">
                Analyze in Marigold ❁ · Archive in Pipes · Publish with Asterisk
              </h3>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                Marigold is the quantitative sister app to Pipes—and runs natively inside <strong className="text-[#111827]">Pipes.app</strong> with our native Rust streaming engine for 4GB+ archives.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="https://pipes.pink/explore/marigoldinsights"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-sm font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
              >
                <span>Pipes Canon</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://asterisk.pipes.pink/app"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-sm font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
              >
                <span>Asterisk Composer</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://pipes.pink/download?module=marigold"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Get Pipes.app</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
