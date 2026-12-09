"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { usePrefersReducedMotion } from "./useHomeVisuals";

function Node({ x, y, w, label, sub, tone }: { x: number; y: number; w: number; label: string; sub: string; tone: "amber" | "sage" | "ink" }) {
  const stroke = tone === "amber" ? "#B45309" : tone === "sage" ? "#2D5A3D" : "#111827";
  return (
    <g>
      <rect x={x} y={y} width={w} height={64} rx={14} fill="#FFFFFF" stroke={stroke} strokeWidth={1.5} />
      <text x={x + w / 2} y={y + 28} textAnchor="middle" fontSize={15} fontWeight={600} fill="#111827">
        {label}
      </text>
      <text x={x + w / 2} y={y + 48} textAnchor="middle" fontSize={13} fill="#4B5563">
        {sub}
      </text>
    </g>
  );
}

export function PrivacySplitDiagram({ paused = false, showCopy = true }: { paused?: boolean; showCopy?: boolean }) {
  const reduced = usePrefersReducedMotion();
  const still = paused || reduced;

  return (
    <section className="border-b border-[#E5DEC9] bg-[#F3EFE9] py-20 sm:py-28 px-4 sm:px-8" aria-labelledby="privacy-split-title">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {showCopy && (
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2D5A3D]">Two paths, one rule</p>
            <h2 id="privacy-split-title" className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
              Public data goes to your browser. <span className="italic font-normal text-[#B45309]">Private data never leaves your laptop.</span>
            </h2>
            <p className="text-base text-[#4B5563] leading-relaxed">
              Public datasets are streamed in compact pieces and crunched right in your browser. When a file holds personal records, Marigold blocks any upload and runs everything offline.
            </p>
            <Link
              href="/compliance"
              className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#B45309] hover:text-[#111827] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Read the privacy standard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        <div className={showCopy ? "lg:col-span-7" : "lg:col-span-12"}>
          <div className="rounded-3xl border border-[#E5DEC9] bg-white p-4 sm:p-8">
            <svg viewBox="0 0 640 330" className="w-full h-auto" role="img" aria-label="Public data flows into your browser and becomes a chart. Private files stay on your laptop and cloud upload is blocked.">
              <style>{`
                @keyframes mg-flow { to { stroke-dashoffset: -28; } }
                .mg-flow { animation: mg-flow 1.4s linear infinite; }
                @media (prefers-reduced-motion: reduce) { .mg-flow { animation: none; } }
              `}</style>

              <text x={0} y={22} fontSize={13} fontWeight={600} fill="#B45309" letterSpacing="1.2">
                PUBLIC DATA
              </text>
              <Node x={0} y={40} w={168} label="Public dataset" sub="Census, FHWA, Treasury" tone="amber" />
              <Node x={236} y={40} w={168} label="Your browser" sub="DuckDB-Wasm" tone="amber" />
              <Node x={472} y={40} w={168} label="Chart & story" sub="Shareable card" tone="amber" />
              <line x1={168} y1={72} x2={236} y2={72} stroke="#B45309" strokeWidth={2} strokeDasharray="6 8" className={still ? "" : "mg-flow"} />
              <line x1={404} y1={72} x2={472} y2={72} stroke="#B45309" strokeWidth={2} strokeDasharray="6 8" className={still ? "" : "mg-flow"} />

              <line x1={0} y1={165} x2={640} y2={165} stroke="#E5DEC9" strokeWidth={1.5} />

              <text x={0} y={206} fontSize={13} fontWeight={600} fill="#2D5A3D" letterSpacing="1.2">
                PRIVATE FILES
              </text>
              <Node x={0} y={224} w={168} label="Private file" sub="Voter roll, ledger" tone="sage" />
              <Node x={236} y={224} w={168} label="Stays on your laptop" sub="Offline compute" tone="sage" />
              <line x1={168} y1={256} x2={236} y2={256} stroke="#2D5A3D" strokeWidth={2} />

              <g>
                <rect x={472} y={224} width={168} height={64} rx={14} fill="#FAF8F5" stroke="#D6CEBA" strokeWidth={1.5} strokeDasharray="5 5" />
                <path d="M520 262h72a14 14 0 0 0 0-28 20 20 0 0 0-38-4 16 16 0 0 0-34 32z" fill="none" stroke="#9CA3AF" strokeWidth={2} transform="translate(0 -4) scale(1)" />
                <line x1={534} y1={276} x2={578} y2={236} stroke="#B45309" strokeWidth={3} strokeLinecap="round" />
                <text x={556} y={306} textAnchor="middle" fontSize={13} fontWeight={600} fill="#B45309">
                  Cloud upload blocked
                </text>
              </g>
              <line x1={404} y1={256} x2={472} y2={256} stroke="#D6CEBA" strokeWidth={2} strokeDasharray="3 6" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
