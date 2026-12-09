import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const PERSONAS = [
  {
    lane: "citizens",
    title: "Everyday Citizens",
    promise: "See what is happening in your county, from the bridges you drive over to the rent you pay, without opening a spreadsheet.",
    photo: "/images/home/persona-citizen.jpg",
    alt: "An older adult at a sunlit kitchen table using a laptop, with reading glasses and a cup of tea",
  },
  {
    lane: "writers",
    title: "Writers & Analysts",
    promise: "Turn a question into a chart and a shareable card, with the query and data fingerprint attached so readers can check you.",
    photo: "/images/home/persona-writer.jpg",
    alt: "A reporter's cafe table with a laptop, spiral notebook, printed bar charts and coffee",
  },
  {
    lane: "trackers",
    title: "Recurring Trackers",
    promise: "Follow monthly Census, Treasury, and USAspending releases. Fresh data lands in your workspace without you hunting for it.",
    photo: "/images/home/persona-tracker.jpg",
    alt: "Hands holding a printed monthly report beside a coffee mug and a wall calendar",
  },
  {
    lane: "auditors",
    title: "Offline PII & Civic Auditors",
    promise: "Analyze voter rolls and private ledgers on your own laptop. Sensitive files never touch a server, and only zero-PII totals leave.",
    photo: "/images/home/persona-auditor.jpg",
    alt: "A sunlit county records office with shelves of archive boxes and a laptop on a wooden table",
  },
];

export function WhoItsFor() {
  return (
    <section className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-20 sm:py-28 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">Who it&apos;s for</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
            Pick your lane. <span className="italic font-normal text-[#B45309]">Go as deep as you like.</span>
          </h2>
          <p className="text-base text-[#4B5563] leading-relaxed">
            Marigold works the same way for a curious neighbor and a county auditor. Start in the lane that fits, and move sideways whenever you want.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PERSONAS.map((p) => (
            <Link
              key={p.lane}
              href={`/how-it-works?lane=${p.lane}`}
              className="group rounded-3xl border border-[#E5DEC9] bg-white overflow-hidden flex flex-col hover:border-[#B45309] transition-colors"
            >
              <div className="relative aspect-[3/2] bg-[#E5DEC9] overflow-hidden">
                <Image
                  src={p.photo}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex flex-col justify-between gap-5 flex-1">
                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-xl text-[#111827] leading-snug">{p.title}</h3>
                  <p className="text-sm text-[#4B5563] leading-relaxed">{p.promise}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309] group-hover:text-[#111827] transition-colors">
                  <span>See this workflow</span>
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
