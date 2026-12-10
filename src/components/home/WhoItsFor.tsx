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
    <section className="border-b border-[#E5DEC9] bg-[#F3EFE9] py-24 sm:py-32 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12">
          <div className="lg:col-span-7 space-y-3">
            <p className="mg-eyebrow">Who it&apos;s for</p>
            <h2 className="text-[2.25rem] sm:text-[3rem] leading-[1.04] font-serif font-normal tracking-[-0.025em] text-[#111827]">
              Made for curious people, not data teams
            </h2>
          </div>
          <p className="lg:col-span-5 lg:self-end text-[17px] text-[#4B5563] leading-relaxed">
            The same county data, three ways in. Start where you fit and go as deep as you like.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-10">
          {PERSONAS.map((p, i) => (
            <Link key={p.title} href={p.href} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#E5DEC9]">
                <Image
                  src={p.photo}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="pt-5 mt-5 border-t border-[#111827] space-y-2.5">
                <p className="text-sm font-medium text-[#B45309] tabular-nums">0{i + 1}</p>
                <h3 className="font-serif font-normal text-[1.6rem] leading-tight text-[#111827]">{p.title}</h3>
                <p className="text-[15px] text-[#4B5563] leading-relaxed">{p.promise}</p>
                <span className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-[#111827] group-hover:text-[#B45309] transition-colors">
                  {p.cta} <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
