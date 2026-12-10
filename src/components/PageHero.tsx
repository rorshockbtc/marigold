import React from "react";

/** Shared full-bleed page header for secondary Marigold pages. */
export function PageHero({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-[#E5DEC9] bg-[#FAF8F5] px-4 sm:px-8 pt-16 pb-14 sm:pt-20 sm:pb-16">
      <div className="max-w-6xl mx-auto space-y-5">
        <p className="mg-eyebrow">{eyebrow}</p>
        <h1 className="font-serif font-normal text-[2.5rem] sm:text-[3.4rem] leading-[1.04] tracking-[-0.025em] text-[#111827] max-w-3xl">
          {title}
        </h1>
        {lede && <p className="text-lg text-[#4B5563] leading-relaxed max-w-2xl">{lede}</p>}
        {children}
      </div>
    </section>
  );
}
