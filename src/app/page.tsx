"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { MarigoldAtlasCanvas } from "@/components/home/MarigoldAtlasCanvas";
import { HeroCountyMap } from "@/components/home/HeroCountyMap";
import { HeroCountySearch } from "@/components/home/HeroCountySearch";
import { ProofStrip } from "@/components/home/ProofStrip";
import { AskSeeShareDemo } from "@/components/home/AskSeeShareDemo";
import { StoryCards } from "@/components/home/StoryCards";
import { WhoItsFor } from "@/components/home/WhoItsFor";
import { PrivacySplitDiagram } from "@/components/home/PrivacySplitDiagram";
import { FinalCta } from "@/components/home/FinalCta";

/**
 * Marigold homepage — seven sections, one front door (your county).
 * 1 Hero + search · 2 Proof · 3 Ask→Chart→Share · 4 Stories · 5 Who it's for · 6 Privacy · 7 CTA
 * Data Watches now lives at /watches and the petal dataset picker at /datasets.
 */
export default function MarketingHomePage() {
  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) setMotionPaused(true);
  }, []);

  return (
    <div className="bg-[#FAF8F5] text-[#111827] font-sans selection:bg-[#B45309]/20 selection:text-[#7C2D12]">
      {/* 1 · HERO */}
      <section className="relative overflow-hidden border-b border-[#E5DEC9] px-4 sm:px-8 pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="absolute inset-0 opacity-40" aria-hidden="true">
          <MarigoldAtlasCanvas paused={motionPaused} />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-7">
            <p className="mg-eyebrow">Marigold · Data stories about where you live</p>
            <h1 className="font-serif text-[2.75rem] sm:text-6xl leading-[1.02] tracking-[-0.025em] font-normal text-[#111827]">
              See what the data says about{" "}
              <em className="italic text-[#B45309]">where you live.</em>
            </h1>
            <p className="text-lg text-[#4B5563] leading-relaxed max-w-md">
              Bridges, housing, federal dollars, health and more for every U.S. county — right in your browser, with the sources attached.
            </p>
            <HeroCountySearch />
            <div className="flex items-center gap-5 pt-1 text-sm">
              <Link
                href="/data-stories"
                className="inline-flex items-center gap-1.5 font-semibold text-[#111827] hover:text-[#B45309] transition-colors"
              >
                Read the data stories <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="h-4 w-px bg-[#E5DEC9]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setMotionPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 text-[#6B7280] hover:text-[#111827] transition-colors cursor-pointer"
              >
                {motionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {motionPaused ? "Play motion" : "Pause motion"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <HeroCountyMap paused={motionPaused} />
          </div>
        </div>
      </section>

      {/* 2 · PROOF */}
      <ProofStrip paused={motionPaused} />

      {/* 3 · ASK → CHART → SHARE */}
      <AskSeeShareDemo paused={motionPaused} />

      {/* 4 · STORIES */}
      <StoryCards />

      {/* 5 · WHO IT'S FOR */}
      <WhoItsFor />

      {/* 6 · PRIVACY */}
      <PrivacySplitDiagram paused={motionPaused} />

      {/* 7 · CTA */}
      <FinalCta />
    </div>
  );
}
