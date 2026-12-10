import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const PERSONAS = [
  {
    href: "/county",
    title: "Residents",
    promise: "Understand what is happening in your county — the bridges you drive over, the rent you pay, the dollars coming in — without a spreadsheet.",
    cta: "Look up your county",
    photo: "/images/home/persona-citizen.jpg",
    alt: "An older adult at a sunlit kitchen table using a laptop, with reading glasses and a cup of tea",
  },
  {
    href: "/how-it-works?lane=auditors",
    title: "Local officials",
    promise: "See how your county compares with counties like it, with numbers you can cite in a meeting and sources you can hand out.",
    cta: "See the county tools",
    photo: "/images/home/persona-auditor.jpg",
    alt: "A sunlit county records office with shelves of archive boxes and a laptop on a wooden table",
  },
  {
    href: "/how-it-works?lane=writers",
    title: "Researchers & writers",
    promise: "Every county, every dataset, side by side. Find the pattern, export the chart, and publish it with the sources attached.",
    cta: "Start a data story",
    photo: "/images/home/persona-writer.jpg",
    alt: "A reporter's cafe table with a laptop, spiral notebook, printed bar charts and coffee",
  },
];

export function WhoItsFor() {
  return (
    <section className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-20 sm:py-28 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="mg-eyebrow">Who it&apos;s for</p>
          <h2 className="text-[2rem] sm:text-[2.6rem] leading-[1.08] font-serif font-normal tracking-[-0.02em] text-[#111827]">
            Made for curious people, not data teams
          </h2>
          <p className="text-base text-[#4B5563] leading-relaxed">
            The same county data, three ways in. Start where you fit and go as deep as you like.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PERSONAS.map((p) => (
            <Link
              key={p.title}
              href={p.href}
              className="group rounded-3xl border border-[#E5DEC9] bg-white overflow-hidden flex flex-col hover:border-[#B45309] transition-colors"
            >
              <div className="relative aspect-[3/2] bg-[#E5DEC9] overflow-hidden">
                <Image
                  src={p.photo}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex flex-col justify-between gap-5 flex-1">
                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-xl text-[#111827] leading-snug">{p.title}</h3>
                  <p className="text-sm text-[#4B5563] leading-relaxed">{p.promise}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309] group-hover:text-[#111827] transition-colors">
                  <span>{p.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
