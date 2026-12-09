"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Globe, Lock, Pause, Play, Radio, Sparkles } from "lucide-react";
import { MarigoldAtlasCanvas } from "@/components/home/MarigoldAtlasCanvas";
import { MarigoldPetalHub } from "@/components/home/MarigoldPetalHub";
import { DataWatchesSection } from "@/components/home/DataWatchesSection";
import { HeroCountyMap } from "@/components/home/HeroCountyMap";
import { ProofStrip } from "@/components/home/ProofStrip";
import { AskSeeShareDemo } from "@/components/home/AskSeeShareDemo";
import { HomeIntakePanel } from "@/components/home/HomeIntakePanel";
import { StoryCards } from "@/components/home/StoryCards";
import { ProductScreens } from "@/components/home/ProductScreens";
import { WhoItsFor } from "@/components/home/WhoItsFor";
import { PrivacySplitDiagram } from "@/components/home/PrivacySplitDiagram";
import { FinalCta } from "@/components/home/FinalCta";
import { Download, ExternalLink } from "lucide-react";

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

export default function MarketingHomePage() {
  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mq.matches) setMotionPaused(true);
    }
  }, []);

  return (
    <div className="bg-[#FAF8F5] text-[#111827] font-sans selection:bg-[#B45309]/20 selection:text-[#B45309]">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#E5DEC9] px-4 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="absolute inset-0 opacity-50" aria-hidden="true">
          <MarigoldAtlasCanvas paused={motionPaused} />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#6B7280]">
              <span className="text-[#B45309] font-semibold">Marigold ❁</span>
              <span className="opacity-40">·</span>
              <span>Sister app to Pipes</span>
              <span className="opacity-40">·</span>
              <span className="text-[#2D5A3D] font-medium">Local-first &amp; zero-PII</span>
            </div>
            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-full border border-[#E5DEC9] bg-white/90 text-xs font-medium text-[#4B5563] hover:border-[#B45309] hover:text-[#111827] transition-colors cursor-pointer"
            >
              {motionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{motionPaused ? "Play motion" : "Pause motion"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-6">
              <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-tight text-[#111827] leading-[1.06]">
                Public data about where you live,{" "}
                <span className="italic font-normal text-[#B45309]">turned into stories.</span>
              </h1>
              <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed">
                Explore millions of rows of federal and local data right in your browser, with nothing to install. Your private files never leave your laptop.
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/data-stories"
                  className="min-h-[48px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Open Data Stories Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/how-it-works"
                  className="min-h-[48px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D6CEBA] bg-white/95 hover:border-[#B45309] text-[#111827] hover:text-[#B45309] text-sm font-semibold transition-colors"
                >
                  <Compass className="w-4 h-4" />
                  <span>How It Works</span>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7">
              <HeroCountyMap paused={motionPaused} />
            </div>
          </div>
        </div>
      </section>

      <ProofStrip paused={motionPaused} />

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

      <AskSeeShareDemo paused={motionPaused} />

      <HomeIntakePanel />

      <StoryCards />

      <ProductScreens />

      <WhoItsFor />

      <PrivacySplitDiagram paused={motionPaused} />

      <DataWatchesSection />

      <MarigoldPetalHub />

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

      <FinalCta />
    </div>
  );
}
