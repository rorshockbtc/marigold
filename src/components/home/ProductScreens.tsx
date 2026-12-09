"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "./useHomeVisuals";

const SCREENS = [
  {
    id: "county",
    tab: "County Scorecard",
    url: "marigoldinsights.org/county",
    caption: "Search any of 3,231 counties and see bridges, housing, federal dollars, health access, and disasters on one page, with national percentiles and a downloadable chart card.",
    src: "/images/product/county.png",
    alt: "Marigold County Scorecard showing Wake County, North Carolina with bridge conditions and percentile ranks",
    href: "/county?fips=37183",
    cta: "Open the scorecard",
  },
  {
    id: "how",
    tab: "How It Works guide",
    url: "marigoldinsights.org/how-it-works",
    caption: "Choose a lane (citizen, writer, tracker, or offline auditor) and follow a plain-English guide from first question to finished story.",
    src: "/images/product/how-it-works.png",
    alt: "Marigold How It Works page introducing the local data hub and two-lane compute model",
    href: "/how-it-works",
    cta: "Read the guide",
  },
];

export function ProductScreens() {
  const [active, setActive] = useState(SCREENS[0].id);
  const reduced = usePrefersReducedMotion();
  const screen = SCREENS.find((s) => s.id === active) ?? SCREENS[0];

  return (
    <section className="border-b border-[#E5DEC9] bg-[#F3EFE9] py-20 sm:py-28 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">See the studio</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
            Real screens, <span className="italic font-normal text-[#B45309]">real data.</span>
          </h2>
        </div>

        <div className="space-y-6">
          <div role="tablist" aria-label="Product screens" className="inline-flex flex-wrap gap-1.5">
            {SCREENS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active === s.id}
                onClick={() => setActive(s.id)}
                className={`min-h-[44px] px-5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                  active === s.id
                    ? "bg-[#111827] text-[#FAF8F5] border-[#111827]"
                    : "bg-white text-[#374151] border-[#E5DEC9] hover:border-[#B45309] hover:text-[#B45309]"
                }`}
              >
                {s.tab}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E5DEC9] bg-white shadow-[0_8px_30px_rgba(28,25,23,0.07)] overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#EFECE4] bg-[#FAF8F5]">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5DEC9]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5DEC9]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5DEC9]" />
              </div>
              <span className="flex-1 max-w-md text-xs text-[#6B7280] bg-white border border-[#E5DEC9] rounded-full px-4 py-1.5 truncate">
                {screen.url}
              </span>
            </div>
            <div className="relative aspect-[1800/1125] bg-[#FAF8F5]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={screen.id}
                  className="absolute inset-0"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.3 }}
                >
                  <Image src={screen.src} alt={screen.alt} fill sizes="(min-width: 1152px) 1088px, 100vw" className="object-cover object-top" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-base text-[#4B5563] leading-relaxed max-w-2xl">{screen.caption}</p>
            <Link
              href={screen.href}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors"
            >
              <span>{screen.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
