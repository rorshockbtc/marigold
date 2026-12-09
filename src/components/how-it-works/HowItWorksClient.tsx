"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PrivacySplitDiagram } from "@/components/home/PrivacySplitDiagram";
import { ProductScreens } from "@/components/home/ProductScreens";
import {
  ArrowRight,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Globe,
  HardDrive,
  Lock,
  Radio,
  Sparkles,
} from "lucide-react";

type SwimLaneId = "citizens" | "writers" | "trackers" | "auditors";

interface SwimLane {
  id: SwimLaneId;
  shortTitle: string;
  eyebrow: string;
  headline: string;
  summary: string;
  howItWorksSteps: Array<{ step: string; title: string; detail: string }>;
  primaryCta: { label: string; href: string; external?: boolean };
  secondaryCta: { label: string; href: string; external?: boolean };
  featuredLinks: Array<{ title: string; subtitle: string; href: string; external?: boolean }>;
}

const SWIM_LANES: SwimLane[] = [
  {
    id: "citizens",
    shortTitle: "Everyday Citizens",
    eyebrow: "Swim Lane 01 · Local Clarity",
    headline: "Understand what is actually happening in your county—without touching a spreadsheet.",
    summary:
      "Most public data sits locked inside cryptic federal ZIP archives. Marigold joins eight verified federal datasets onto every U.S. county so you can inspect bridges you drive over, rent burden, new construction, local hospitals, school funding, and federal dollars in seconds.",
    howItWorksSteps: [
      {
        step: "01",
        title: "Search your county or state",
        detail:
          "Open the County Scorecard and type any of 3,231 U.S. counties—no account, no upload, no setup.",
      },
      {
        step: "02",
        title: "Compare against national percentiles",
        detail:
          "Every number is paired with its national percentile and primary federal source so you can tell immediately what is normal and what is an outlier.",
      },
      {
        step: "03",
        title: "Save or share a clean scorecard",
        detail:
          "Download a publication-ready 1200×675 image card for town halls, neighborhood groups, or social threads.",
      },
    ],
    primaryCta: { label: "Look Up Your County", href: "/county" },
    secondaryCta: { label: "Explore 3D County Map", href: "/manifold" },
    featuredLinks: [
      {
        title: "County Civic Scorecard (3,231 Counties)",
        subtitle: "Bridges, housing burden, 2025 permits, federal contracts, banks, and hospitals.",
        href: "/county",
      },
      {
        title: "163.8M Daily Crossings Over Poor Bridges",
        subtitle: "Interactive breakdown of all 624,167 U.S. bridges from FHWA 2025.",
        href: "/data-stories?starter=fhwa-poor-bridges-daily-commuters",
      },
      {
        title: "659 U.S. Hospital Deserts",
        subtitle: "Where chronic need meets zero acute inpatient hospital facilities.",
        href: "/data-stories?starter=public-health-disability-hospital-deserts",
      },
    ],
  },
  {
    id: "writers",
    shortTitle: "Writers & Analysts",
    eyebrow: "Swim Lane 02 · Verifiable Data Journalism",
    headline: "Go from raw public data to a verifiable story and 1200×675 chart card in minutes.",
    summary:
      "Whether you write a Substack, report local news, or post data threads on X, Marigold runs real DuckDB-Wasm SQL right inside your browser, drafts balanced thesis-and-caveat narratives, and exports crisp archival chart cards ready for Asterisk and Pipes.",
    howItWorksSteps: [
      {
        step: "01",
        title: "Mount a verified shard—or paste any public URL",
        detail:
          "Start from one of our eight SHA-256-verified Parquet datasets, drop your own CSV, or paste any public HTTPS CSV/JSON API link.",
      },
      {
        step: "02",
        title: "Ask questions in plain English or SQL",
        detail:
          "DuckDB-Wasm computes aggregations locally in milliseconds while keeping exact query provenance attached to every chart.",
      },
      {
        step: "03",
        title: "Publish with receipts via Pipes & Asterisk",
        detail:
          "Export a 2× Retina 1200×675 PNG chart card plus an algorithm-safe 2-post thread (chart first, verification link in self-reply).",
      },
    ],
    primaryCta: { label: "Open Data Stories Studio", href: "/data-stories" },
    secondaryCta: { label: "Open Asterisk Composer", href: "https://asterisk.pipes.pink/app", external: true },
    featuredLinks: [
      {
        title: "Data Stories Studio",
        subtitle: "10 curated starters, plain-English SQL, and 1-click X / Asterisk card export.",
        href: "/data-stories",
      },
      {
        title: "1.43M New Homes Permitted in 2025",
        subtitle: "Census Building Permits joined with severe housing cost burden.",
        href: "/data-stories?starter=census-2025-housing-construction-boom",
      },
      {
        title: "Follow $709.5B in FY2025 Federal Contracts",
        subtitle: "USAspending county place-of-performance breakdown stripped of pass-through noise.",
        href: "/data-stories?starter=usaspending-fy25-federal-grants-contracts",
      },
    ],
  },
  {
    id: "trackers",
    shortTitle: "Recurring Trackers",
    eyebrow: "Swim Lane 03 · Living Data Watches",
    headline: "Follow federal reports and public datasets on autopilot—without re-scraping every month.",
    summary:
      "Marigold is built as a living personal observatory, not a one-off tool. Subscribe to recurring daily, weekly, and monthly federal releases—or register your own public CSV/JSON URLs—so fresh Parquet shards and SHA-256 updates stream right into your workspace.",
    howItWorksSteps: [
      {
        step: "01",
        title: "Subscribe to the feeds you care about",
        detail:
          "Pick from live U.S. Treasury Debt to the Penny, monthly Census Building Permits, USAspending awards, OpenFEMA disasters, and more.",
      },
      {
        step: "02",
        title: "Add any custom public HTTPS endpoint",
        detail:
          "Track a state agency CSV, city open-data portal, or federal JSON API on a weekly, monthly, or quarterly cadence.",
      },
      {
        step: "03",
        title: "Verify digests & explore locally",
        detail:
          "One click checks live hashes, normalizes JSON/CSV tables into DuckDB-Wasm, and lets you analyze what moved since last release.",
      },
    ],
    primaryCta: { label: "Configure Data Watches", href: "/#data-watches" },
    secondaryCta: {
      label: "Stream Live Treasury Debt Feed",
      href: "/data-stories?fetchUrl=https%3A%2F%2Fapi.fiscaldata.treasury.gov%2Fservices%2Fapi%2Ffiscal_service%2Fv2%2Faccounting%2Fod%2Fdebt_to_penny%3Fsort%3D-record_date%26page%5Bsize%5D%3D90",
    },
    featuredLinks: [
      {
        title: "Live Data Watches Dashboard",
        subtitle: "Toggle recurring subscriptions and add custom public HTTPS URLs.",
        href: "/#data-watches",
      },
      {
        title: "IRS Income Migration & FDIC Banking",
        subtitle: "Annual Form 1040 AGI flows paired with 76,727 FDIC branches.",
        href: "/data-stories?starter=irs-agi-migration-fdic-deposits",
      },
      {
        title: "Developer API & Parquet Refinery",
        subtitle: "Direct Apache Arrow IPC and Zstd Parquet endpoints for custom pipelines.",
        href: "/developers",
      },
    ],
  },
  {
    id: "auditors",
    shortTitle: "Offline PII & Civic Auditors",
    eyebrow: "Swim Lane 04 · Air-Gapped Local Compute",
    headline: "Analyze 4GB+ sensitive files—like statewide voter rolls—strictly on your own hardware.",
    summary:
      "Certain civic records contain personal names, dates of birth, or residential addresses that should never touch a cloud server. Marigold automatically detects PII, locks into offline local-only compute, and pairs with Pipes.app’s native Rust streaming engine for massive archives.",
    howItWorksSteps: [
      {
        step: "01",
        title: "Automatic PII detection & Air-Gap Lock",
        detail:
          "The moment sensitive columns are detected, Marigold blocks outbound data egress and keeps every row inside your machine’s memory or local disk.",
      },
      {
        step: "02",
        title: "Stream multi-GB files in O(1) memory",
        detail:
          "Chunk large CSVs directly in your browser, or open Pipes.app to stream 4GB+ statewide ZIP archives via our native Rust engine into ~/Documents/Marigold_Local.",
      },
      {
        step: "03",
        title: "Publish only verified Zero-PII summaries",
        detail:
          "Turn local findings into county-level statistical reports—like our flagship Mississippi & North Carolina benchmark studies—with zero personal data exposed.",
      },
    ],
    primaryCta: { label: "Read MS & NC Flagship Report", href: "/reports/mississippi-playbook-analysis" },
    secondaryCta: { label: "Download Pipes.app (4GB+ Rust)", href: "https://pipes.pink/download?module=marigold", external: true },
    featuredLinks: [
      {
        title: "Mississippi & North Carolina Civic Roll Studies",
        subtitle: "Our flagship demonstration of private local audits joined with Census 90% MOE bounds.",
        href: "/reports/mississippi-playbook-analysis",
      },
      {
        title: "Local Browser Chunker & Data Prep",
        subtitle: "Split and sanitize large local files directly in browser memory.",
        href: "/data-prep",
      },
      {
        title: "14 Non-Partisan Audit Playbooks & Zero-PII Standards",
        subtitle: "Full statistical methodology and statutory compliance documentation.",
        href: "/playbooks",
      },
    ],
  },
];

const FOUR_PILLARS = [
  {
    step: "1",
    title: "Your laptop is the server",
    body: "Instead of uploading datasets to a centralized SaaS warehouse, Marigold loads a full analytical database (DuckDB-Wasm) directly inside your browser—or our native Rust engine in Pipes.app for 4GB+ archives.",
    icon: HardDrive,
  },
  {
    step: "2",
    title: "Public data flows in automatically",
    body: "Zero-PII federal datasets (FHWA Bridges, Census Building Permits, USAspending, Treasury Fiscal Data, IRS, FDIC, CDC, OpenFEMA) compile into compact Zstd Parquet shards and stream in milliseconds.",
    icon: Radio,
  },
  {
    step: "3",
    title: "Private files stay air-gapped",
    body: "Whenever you inspect sensitive local files—like voter rolls, donor lists, or municipal ledgers—Marigold enforces zero-cloud PII guardrails so personal records never leave your device.",
    icon: Lock,
  },
  {
    step: "4",
    title: "Every query becomes a shareable story",
    body: "Turn live queries into balanced data stories with statistical caveats, download 1200×675 archival chart cards, archive proofs in Pipes, and publish threads via Asterisk.",
    icon: Sparkles,
  },
];

export function HowItWorksClient() {
  const [activeLane, setActiveLane] = useState<SwimLaneId>("citizens");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const lane = params.get("lane") as SwimLaneId | null;
      if (lane && SWIM_LANES.some((l) => l.id === lane)) {
        setActiveLane(lane);
      }
    }
  }, []);

  const selectLane = (id: SwimLaneId) => {
    setActiveLane(id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("lane", id);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const current = SWIM_LANES.find((l) => l.id === activeLane) || SWIM_LANES[0];

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#111827] font-sans">
      {/* HERO: Big Plain-English Explanation */}
      <section className="border-b border-[#E5DEC9] bg-[#F3EFE9] py-16 sm:py-20 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            <Compass className="w-4 h-4" />
            <span>How Marigold Works</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-tight text-[#111827] leading-[1.08] max-w-3xl">
            One local data hub.{" "}
            <span className="italic font-normal text-[#B45309]">
              Every public dataset around you, finally within reach.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-3xl">
            Marigold is a local-first public data and civic storytelling platform—and the quantitative sister app to{" "}
            <a
              href="https://pipes.pink"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#B45309]/50 underline-offset-4 text-[#111827] hover:text-[#B45309]"
            >
              Pipes
            </a>
            . Think of it like a marigold bloom: one fast analytical engine sits quietly on your own laptop, while radiating petals pull in federal infrastructure, housing, spending, Treasury reports, health data, custom URLs, or sensitive offline files.
          </p>
        </div>
      </section>

      {/* THE 4-STEP ARCHITECTURE OVERVIEW (Spacious, Clean Cards) */}
      <section className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-16 sm:py-20 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              The Big Picture
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#111827]">
              Two-lane compute: effortless for public data, air-gapped for private files.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FOUR_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-8 space-y-4 shadow-[0_1px_3px_rgba(28,25,23,0.04)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#F3EFE9] border border-[#E5DEC9] flex items-center justify-center text-[#B45309]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-[#9CA3AF]">
                      0{item.step}
                    </span>
                  </div>
                  <h3 className="text-xl font-serif font-bold text-[#111827]">{item.title}</h3>
                  <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PrivacySplitDiagram />

      <ProductScreens />


      {/* LATERAL SWIM-LANE EXPLORER */}
      <section id="swim-lanes" className="py-16 sm:py-24 px-4 sm:px-8 bg-[#F3EFE9]">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              Choose Your Swim Lane
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
              Dive deeper into how Marigold fits your work—and move laterally anytime.
            </h2>
          </div>

          {/* Lateral Swim-Lane Switcher Tabs */}
          <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Marigold use-case swim lanes">
            {SWIM_LANES.map((lane) => {
              const isActive = lane.id === activeLane;
              return (
                <button
                  key={lane.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectLane(lane.id)}
                  className={`min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#111827] text-[#FAF8F5] border-[#111827]"
                      : "bg-white text-[#4B5563] border-[#E5DEC9] hover:border-[#B45309] hover:text-[#111827]"
                  }`}
                >
                  {lane.shortTitle}
                </button>
              );
            })}
          </div>

          {/* Active Swim-Lane Deep-Dive Panel */}
          <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-10 space-y-10 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
            <div className="space-y-4 max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
                {current.eyebrow}
              </p>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#111827] leading-snug">
                {current.headline}
              </h3>
              <p className="text-base text-[#4B5563] leading-relaxed">{current.summary}</p>
            </div>

            {/* 3 Clear Workflow Steps */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#E5DEC9]">
              {current.howItWorksSteps.map((s) => (
                <div key={s.step} className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#B45309] tabular-nums">
                    Step {s.step}
                  </span>
                  <h4 className="font-serif font-bold text-lg text-[#111827]">{s.title}</h4>
                  <p className="text-sm text-[#4B5563] leading-relaxed">{s.detail}</p>
                </div>
              ))}
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {current.primaryCta.external ? (
                <a
                  href={current.primaryCta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors"
                >
                  <span>{current.primaryCta.label}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  href={current.primaryCta.href}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors"
                >
                  <span>{current.primaryCta.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}

              {current.secondaryCta.external ? (
                <a
                  href={current.secondaryCta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-[#111827] hover:text-[#B45309] text-sm font-semibold transition-colors"
                >
                  <span>{current.secondaryCta.label}</span>
                  <Download className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  href={current.secondaryCta.href}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-[#111827] hover:text-[#B45309] text-sm font-semibold transition-colors"
                >
                  <span>{current.secondaryCta.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            {/* Recommended Next Doors for This Swim Lane */}
            <div className="pt-8 border-t border-[#E5DEC9] space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#4B5563]">
                Recommended Starting Points in This Lane
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {current.featuredLinks.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group p-5 rounded-xl bg-[#FAF8F5] border border-[#E5DEC9] hover:bg-white hover:border-[#B45309] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="font-serif font-bold text-base text-[#111827] group-hover:text-[#B45309] transition-colors leading-snug">
                        {item.title}
                      </div>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{item.subtitle}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#B45309] inline-flex items-center gap-1">
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Lateral Jump Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-sm text-[#4B5563]">
            <span>Want to inspect our cryptographic architecture and Zero-PII rules?</span>
            <div className="flex flex-wrap gap-5 font-semibold">
              <Link href="/compliance" className="text-[#111827] hover:text-[#B45309] inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#B45309]" />
                <span>Security &amp; Zero-PII Standards</span>
              </Link>
              <Link href="/overview" className="text-[#111827] hover:text-[#B45309] inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#B45309]" />
                <span>Printable One-Pager</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
