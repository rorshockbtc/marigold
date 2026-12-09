"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { type TopEntry, useHomeVisuals } from "./useHomeVisuals";

interface Story {
  number: string;
  category: string;
  badge: string;
  title: string;
  summary: string;
  metric: string;
  href: string;
  secondaryHref?: string;
  cta: string;
  photo: string;
  alt: string;
  series?: "bridgeTraffic" | "permitsPer1k" | "spendingPerCapita" | "housingBurden";
}

const LEAD: Story = {
  number: "01",
  category: "Physical Infrastructure · FHWA 2025",
  badge: "Public Parquet",
  title: "163.8 Million Daily Crossings Happen Over Structurally Deficient Bridges",
  summary:
    "Every one of America’s 624,167 inspected bridges rolled up by county, showing where daily commuter risk concentrates in metro corridors versus rural maintenance backlogs.",
  metric: "41,677 poor bridges · 3,214 counties",
  href: "/data-stories?starter=fhwa-poor-bridges-daily-commuters",
  cta: "Open story",
  photo: "/images/home/story-bridges.jpg",
  alt: "Underside of an aging steel truss bridge with commuter traffic crossing above at golden hour",
  series: "bridgeTraffic",
};

const OTHERS: Story[] = [
  {
    number: "02",
    category: "Housing & Supply · Census BPS + CHR 2025",
    badge: "Monthly watch",
    title: "1.43 Million New Homes Permitted in 2025: Where America Is Actually Building",
    summary:
      "Comparing $378.5B in new residential permits against severe housing cost burden across 3,152 counties separates metros building their way out of inflation from constrained markets.",
    metric: "1.43M units · $378.5B valuation",
    href: "/data-stories?starter=census-2025-housing-construction-boom",
    cta: "Open story",
    photo: "/images/home/story-housing.jpg",
    alt: "Timber-frame houses under construction in a new subdivision at dawn",
    series: "permitsPer1k",
  },
  {
    number: "03",
    category: "Offline PII case study · MS & NC editions",
    badge: "Local-only audit",
    title: "Mississippi vs. North Carolina: Two Opposite Forces Behind 100%+ Voter Rolls",
    summary:
      "Our signature proof of private local compute: auditing millions of sensitive state roll records offline on a laptop, then joining zero-PII county totals against Census margins of error and IRS migration.",
    metric: "182 counties · zero PII uploaded",
    href: "/reports/mississippi-playbook-analysis",
    secondaryHref: "/data-stories?starter=ms-nc-cvap-moe-outliers",
    cta: "Read the report",
    photo: "/images/home/story-offline.jpg",
    alt: "A closed laptop on a wooden desk beside a printed county map, a pencil and a coffee cup",
  },
  {
    number: "04",
    category: "Public money · USAspending FY2025",
    badge: "Monthly watch",
    title: "Follow $709.5B in Federal Contracts and $313.2B in Grants by County",
    summary:
      "Stripping Medicare pass-throughs out of $4.07T in obligations shows where procurement and grant dollars actually land across 3,222 counties.",
    metric: "$709.5B contracts · $313.2B grants",
    href: "/data-stories?starter=usaspending-fy25-federal-grants-contracts",
    cta: "Open story",
    photo: "/images/home/story-spending.jpg",
    alt: "A small-town main street with a classic county courthouse",
    series: "spendingPerCapita",
  },
  {
    number: "05",
    category: "Healthcare access · CDC PLACES + HHS",
    badge: "Public Parquet",
    title: "659 U.S. Counties Have Zero Acute Hospitals. Here Is Where Need Peaks.",
    summary:
      "Joining 6,732 registered hospitals with disability and transportation-barrier rates highlights the exact counties facing compounding access gaps.",
    metric: "659 hospital deserts · 3,143 counties",
    href: "/data-stories?starter=public-health-disability-hospital-deserts",
    cta: "Open story",
    photo: "/images/home/story-health.jpg",
    alt: "A long empty rural two-lane road leading toward a distant small town",
    series: "housingBurden",
  },
];

function Sparkline({ rows }: { rows: TopEntry[] }) {
  const items = rows.slice(0, 5);
  if (items.length === 0) return null;
  const max = Math.max(...items.map((r) => r.value));
  return (
    <svg viewBox="0 0 100 32" className="w-24 h-8" role="img" aria-label="Top five counties on this measure">
      {items.map((r, i) => {
        const h = Math.max(4, (r.value / max) * 30);
        return (
          <rect key={r.fips} x={i * 20 + 2} y={32 - h} width={14} height={h} rx={2} fill="#D97706" opacity={i === 0 ? 1 : 0.55} />
        );
      })}
    </svg>
  );
}

function Photo({ story, className, sizes, priority }: { story: Story; className: string; sizes: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-[#E5DEC9] ${className}`}>
      <Image src={story.photo} alt={story.alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}

function LeadBars({ rows }: { rows: TopEntry[] }) {
  const items = rows.slice(0, 5);
  if (items.length === 0) return null;
  const max = items[0].value;
  return (
    <ul className="space-y-2.5" aria-label="Top five counties by daily crossings over poor bridges">
      {items.map((r, i) => (
        <li key={r.fips} className="grid grid-cols-[120px_1fr_48px] items-center gap-3 text-sm">
          <span className="text-[#374151] truncate">
            {r.name}, {r.state}
          </span>
          <span className="h-3 rounded-full bg-[#F3EFE9] overflow-hidden">
            <span
              className="block h-full rounded-full bg-[#B45309]"
              style={{ width: `${(r.value / max) * 100}%`, opacity: i === 0 ? 1 : 0.7 }}
            />
          </span>
          <span className="tabular-nums text-[#111827] font-semibold text-right">{Math.round(r.value / 1000)}k</span>
        </li>
      ))}
    </ul>
  );
}

export function StoryCards() {
  const data = useHomeVisuals();

  return (
    <section id="flagship-stories" className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-20 sm:py-28 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">Flagship data stories</p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
              Stories anyone can audit <span className="italic font-normal text-[#B45309]">down to the row.</span>
            </h2>
            <p className="text-base text-[#4B5563] leading-relaxed">
              Every story pairs plain-English reporting with the underlying query, a verifiable dataset fingerprint, and a one-click chart card ready for X, Threads, or Substack.
            </p>
          </div>
          <Link
            href="/data-stories"
            className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full border border-[#D6CEBA] bg-white text-sm font-semibold text-[#111827] hover:border-[#B45309] hover:text-[#B45309] transition-colors"
          >
            <span>Browse all stories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <article className="grid grid-cols-1 lg:grid-cols-2 rounded-3xl border border-[#E5DEC9] bg-white overflow-hidden">
          <Photo story={LEAD} className="aspect-[3/2] lg:aspect-auto lg:min-h-[420px]" sizes="(min-width: 1024px) 560px, 100vw" />
          <div className="p-7 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2D5A3D]">{LEAD.category}</p>
              <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#111827] leading-snug">
                <Link href={LEAD.href} className="hover:text-[#B45309] transition-colors">
                  {LEAD.title}
                </Link>
              </h3>
              <p className="text-base text-[#4B5563] leading-relaxed">{LEAD.summary}</p>
            </div>
            <div className="space-y-5">
              <LeadBars rows={data?.top.bridgeTraffic ?? []} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold tabular-nums text-[#4B5563]">{LEAD.metric}</span>
                <Link
                  href={LEAD.href}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full bg-[#111827] hover:bg-[#B45309] text-[#FAF8F5] text-sm font-semibold transition-colors"
                >
                  <span>{LEAD.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </article>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {OTHERS.map((s) => (
            <article key={s.number} className="rounded-3xl border border-[#E5DEC9] bg-white overflow-hidden flex flex-col">
              <Photo story={s} className="aspect-[3/2]" sizes="(min-width: 768px) 50vw, 100vw" />
              <div className="p-7 flex flex-col justify-between gap-6 flex-1">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2D5A3D]">{s.category}</p>
                    <span className="text-xs font-medium px-3 py-1 rounded-full bg-[#F3EFE9] border border-[#E5DEC9] text-[#4B5563] shrink-0">
                      {s.badge}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-xl text-[#111827] leading-snug">
                    <Link href={s.href} className="hover:text-[#B45309] transition-colors">
                      {s.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-[#4B5563] leading-relaxed">{s.summary}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {s.series && data && <Sparkline rows={data.top[s.series]} />}
                    <span className="text-xs font-semibold tabular-nums text-[#4B5563]">{s.metric}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={s.href}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-5 rounded-full bg-[#111827] hover:bg-[#B45309] text-[#FAF8F5] text-sm font-semibold transition-colors"
                    >
                      <span>{s.cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    {s.secondaryHref && (
                      <Link
                        href={s.secondaryHref}
                        className="min-h-[44px] inline-flex items-center px-4 rounded-full border border-[#D6CEBA] bg-white hover:border-[#B45309] text-sm font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
                      >
                        Live query
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
