"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Share2 } from "lucide-react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useHomeVisuals, usePrefersReducedMotion } from "./useHomeVisuals";

const QUESTION = "Where do the most people drive over poor bridges every day?";

const STEPS = [
  {
    n: "01",
    title: "Ask in plain English",
    body: "Type a question the way you would ask a neighbor. Marigold knows the shape of eight federal datasets, so you never have to find a file or learn a column name.",
  },
  {
    n: "02",
    title: "Marigold writes the query and draws the chart",
    body: "A query runs on your own laptop against the public data, with the SQL shown in full. If it fails, it repairs itself and tries again. You get a chart you can inspect row by row.",
  },
  {
    n: "03",
    title: "Share a card anyone can verify",
    body: "Export a ready-to-post image for X, Threads, or Asterisk. Every card carries a fingerprint of the exact data it came from, so readers can check your work.",
  },
];

function Dots() {
  return (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      <span className="w-2.5 h-2.5 rounded-full bg-[#E5DEC9]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#E5DEC9]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#E5DEC9]" />
    </div>
  );
}

function Typewriter({ text, active, instant }: { text: string; active: boolean; instant: boolean }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (instant) {
      setCount(text.length);
      return;
    }
    setCount(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= text.length) window.clearInterval(id);
    }, 32);
    return () => window.clearInterval(id);
  }, [active, instant, text]);
  const done = count >= text.length;
  return (
    <span>
      {text.slice(0, count)}
      {!done && <span className="inline-block w-[2px] h-5 align-middle bg-[#B45309] ml-0.5" aria-hidden="true" />}
    </span>
  );
}

function BridgeChart({ rows }: { rows: Array<{ label: string; value: number }> }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 56, bottom: 4, left: 4 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="label"
            width={116}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#374151", fontSize: 13 }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} isAnimationActive={false} barSize={18}>
            {rows.map((r, i) => (
              <Cell key={r.label} fill={i === 0 ? "#B45309" : "#D97706"} fillOpacity={i === 0 ? 1 : 0.75} />
            ))}
            <LabelList
              dataKey="value"
              position="right"
              formatter={(v: unknown) => `${(Number(v) / 1000).toFixed(0)}k`}
              fill="#111827"
              fontSize={13}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function StepWindow({
  step,
  rows,
  instant,
}: {
  step: number;
  rows: Array<{ label: string; value: number }>;
  instant: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#E5DEC9] bg-white shadow-[0_8px_30px_rgba(28,25,23,0.07)] overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[#EFECE4] bg-[#FAF8F5]">
        <Dots />
        <span className="text-xs text-[#6B7280]">marigoldinsights.org/data-stories</span>
      </div>

      <div className="p-5 sm:p-6 space-y-5 min-h-[420px]">
        <div className="rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-4 py-3.5 text-base text-[#111827] min-h-[56px]">
          <Typewriter text={QUESTION} active={step >= 0} instant={instant} />
        </div>

        <div className={`space-y-5 transition-opacity duration-500 ${step >= 1 ? "opacity-100" : "opacity-25"}`} aria-hidden={step < 1}>
          <div className="rounded-xl bg-[#F3EFE9] border border-[#E5DEC9] px-4 py-3.5 text-[13px] leading-relaxed text-[#374151]">
            <span className="font-semibold text-[#B45309]">SELECT</span> county_name, state_abbr, poor_bridge_daily_traffic{" "}
            <span className="font-semibold text-[#B45309]">FROM</span> bridges_2025{" "}
            <span className="font-semibold text-[#B45309]">ORDER BY</span> poor_bridge_daily_traffic{" "}
            <span className="font-semibold text-[#B45309]">DESC LIMIT</span> 8
          </div>
          {rows.length > 0 ? (
            <BridgeChart rows={rows} />
          ) : (
            <div className="h-[260px] rounded-xl bg-[#F3EFE9] flex items-center justify-center text-sm text-[#6B7280]">Loading chart…</div>
          )}
        </div>

        <div className={`transition-opacity duration-500 ${step >= 2 ? "opacity-100" : "opacity-25"}`} aria-hidden={step < 2}>
          <div className="rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-serif font-bold text-base text-[#111827] leading-snug">
                {rows[0] ? `${rows[0].label} leads the nation in daily crossings over poor bridges` : "Poor bridges carry millions of daily crossings"}
              </p>
              <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D5A3D] border border-[#2D5A3D]/30 rounded-full px-3 py-1.5">
                <Share2 className="w-3.5 h-3.5" /> Ready to post
              </span>
            </div>
            <div className="flex items-end gap-1.5 h-10" aria-hidden="true">
              {rows.slice(0, 8).map((r, i) => (
                <span
                  key={r.label}
                  className="flex-1 rounded-t-sm bg-[#D97706]"
                  style={{ height: `${Math.max(12, (r.value / (rows[0]?.value || 1)) * 100)}%`, opacity: i === 0 ? 1 : 0.6 }}
                />
              ))}
            </div>
            <p className="text-xs text-[#6B7280]">marigoldinsights.org · FHWA 2025 · source fingerprint attached</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AskSeeShareDemo({ paused }: { paused: boolean }) {
  const data = useHomeVisuals();
  const reduced = usePrefersReducedMotion();
  const instant = paused || reduced;
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setStep(p < 0.33 ? 0 : p < 0.66 ? 1 : 2);
  });

  const rows = (data?.top.bridgeTraffic ?? []).slice(0, 8).map((r) => ({
    label: `${r.name}, ${r.state}`,
    value: r.value,
  }));

  return (
    <section className="border-b border-[#E5DEC9] bg-[#FAF8F5]" aria-labelledby="ask-see-share-title">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-20 sm:pt-28 pb-6 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">How a data story gets made</p>
        <h2 id="ask-see-share-title" className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827] max-w-2xl">
          From a question to a chart you can{" "}
          <span className="italic font-normal text-[#B45309]">defend.</span>
        </h2>
      </div>

      {/* Desktop: sticky scroll storytelling */}
      <div ref={sectionRef} className="hidden lg:block relative h-[270vh]">
        <div className="sticky top-20 max-w-6xl mx-auto px-8 grid grid-cols-12 gap-14 items-center h-[calc(100vh-6rem)]">
          <ol className="col-span-5 space-y-8">
            {STEPS.map((s, i) => (
              <li
                key={s.n}
                className={`border-l-2 pl-6 transition-all duration-500 ${
                  step === i ? "border-[#B45309] opacity-100" : "border-[#E5DEC9] opacity-45"
                }`}
              >
                <p className="text-sm font-semibold text-[#B45309] tabular-nums">{s.n}</p>
                <h3 className="font-serif font-bold text-2xl text-[#111827] mt-1 leading-snug">{s.title}</h3>
                <p className="text-base text-[#4B5563] leading-relaxed mt-2">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="col-span-7">
            <StepWindow step={step} rows={rows} instant={instant} />
          </div>
        </div>
      </div>

      {/* Mobile and tablet: stacked, no sticky */}
      <div className="lg:hidden max-w-3xl mx-auto px-4 sm:px-8 pb-6 space-y-12 mt-8">
        {STEPS.map((s, i) => (
          <div key={s.n} className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-[#B45309] tabular-nums">{s.n}</p>
              <h3 className="font-serif font-bold text-xl text-[#111827] mt-1 leading-snug">{s.title}</h3>
              <p className="text-base text-[#4B5563] leading-relaxed mt-2">{s.body}</p>
            </div>
            <StepWindow step={i} rows={rows} instant />
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pb-20 sm:pb-24">
        <Link
          href="/data-stories?starter=fhwa-poor-bridges-daily-commuters"
          className="min-h-[46px] inline-flex items-center gap-2 px-6 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors"
        >
          <span>Try this story live</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
