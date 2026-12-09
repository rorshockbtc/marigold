import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCta() {
  return (
    <section className="bg-[#111827] py-20 sm:py-28 px-4 sm:px-8">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <h2 className="text-4xl sm:text-5xl font-serif font-bold tracking-tight text-[#FAF8F5] leading-[1.08]">
          Start with <span className="italic font-normal text-[#F2B25C]">your own county.</span>
        </h2>
        <p className="text-base sm:text-lg text-[#D6CEBA] leading-relaxed max-w-2xl mx-auto">
          Look up where you live, open a story, or ask your own question. It takes about ten seconds, and nothing leaves your laptop.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/county"
            className="min-h-[48px] inline-flex items-center gap-2 px-7 rounded-full bg-[#F2B25C] hover:bg-[#FAF8F5] text-[#111827] text-sm font-semibold transition-colors"
          >
            <span>Look up a county</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/data-stories"
            className="min-h-[48px] inline-flex items-center gap-2 px-7 rounded-full border border-[#4B5563] hover:border-[#F2B25C] text-[#FAF8F5] text-sm font-semibold transition-colors"
          >
            <span>Open Data Stories Studio</span>
          </Link>
          <Link
            href="/how-it-works"
            className="min-h-[48px] inline-flex items-center gap-2 px-7 rounded-full border border-[#4B5563] hover:border-[#F2B25C] text-[#FAF8F5] text-sm font-semibold transition-colors"
          >
            <span>How it works</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
