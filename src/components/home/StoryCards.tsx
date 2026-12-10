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
    <section id="flagship-stories" className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-24 sm:py-32 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-10 border-b border-[#111827]">
          <div className="max-w-2xl space-y-3">
            <p className="mg-eyebrow">Data stories</p>
            <h2 className="text-[2.25rem] sm:text-[3rem] leading-[1.04] font-serif font-normal tracking-[-0.025em] text-[#111827]">
              Stories from the data
            </h2>
          </div>
          <Link href="/data-stories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111827] hover:text-[#B45309] transition-colors">
            See all stories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Lead story: an open spread, no box */}
        <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 py-12 border-b border-[#E5DEC9]">
          <Link href={LEAD.href} className="lg:col-span-7 block group">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[4px] bg-[#E5DEC9]">
              <Image src={LEAD.photo} alt={LEAD.alt} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-[1.02]" />
            </div>
            <p className="mg-plate mt-3"><b>Plate II</b> · {LEAD.alt}</p>
          </Link>
          <div className="lg:col-span-5 flex flex-col justify-center gap-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2D5A3D]">{LEAD.category}</p>
            <h3 className="font-serif font-normal text-[2rem] sm:text-[2.4rem] leading-[1.08] tracking-[-0.02em] text-[#111827]">
              <Link href={LEAD.href} className="hover:text-[#B45309] transition-colors">{LEAD.title}</Link>
            </h3>
            <p className="text-[17px] text-[#4B5563] leading-relaxed">{LEAD.summary}</p>
            <LeadBars rows={data?.top.bridgeTraffic ?? []} />
            <Link href={LEAD.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309] hover:text-[#111827] transition-colors">
              Read the story <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </article>

        {/* Secondary stories: three columns separated by hairlines */}
        <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x divide-[#E5DEC9]">
          {OTHERS.map((s, i) => (
            <article key={s.number} className={`py-10 ${i === 0 ? "md:pr-8" : i === OTHERS.length - 1 ? "md:pl-8" : "md:px-8"} ${i > 0 ? "border-t md:border-t-0 border-[#E5DEC9]" : ""}`}>
              <Link href={s.href} className="block group space-y-5">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-[#E5DEC9]">
                  <Image src={s.photo} alt={s.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2D5A3D]">{s.category}</p>
                <h3 className="font-serif font-normal text-[1.45rem] leading-[1.15] tracking-[-0.01em] text-[#111827] group-hover:text-[#B45309] transition-colors">
                  {s.title}
                </h3>
                <p className="text-[15px] text-[#4B5563] leading-relaxed">{s.summary}</p>
                <div className="flex items-center gap-3 pt-1">
                  {s.series && data && <Sparkline rows={data.top[s.series]} />}
                  <span className="text-xs font-medium tabular-nums text-[#6B7280]">{s.metric}</span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
