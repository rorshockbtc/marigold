import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, HardDrive, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/PageHero";

export const metadata = {
  title: "For election officials | Marigold ❁",
  description:
    "Check a voter file on your own computer — no uploads — and compare your county with Census and federal benchmarks. Includes the Mississippi and North Carolina reports.",
};

const CHECKS = [
  { title: "Addresses with many voters", body: "Finds homes with unusually many registrations and sets aside nursing homes, dorms and apartments first." },
  { title: "Out-of-state mail", body: "Lists active voters whose mail goes out of state, so you can send confirmation notices." },
  { title: "Possible duplicates", body: "Exact name matches inside the county, with Jr./Sr. families protected." },
  { title: "Precinct size and splits", body: "Precincts near the 3,000-voter mark and precincts split by town or school lines." },
  { title: "Roll vs. Census", body: "Active and total registration compared with the Census count of eligible citizens." },
  { title: "Ballot history", body: "Every ballot credit matched to a registration, with same-day duplicates flagged." },
];

const REPORTS = [
  {
    title: "Mississippi statewide review",
    meta: "2.1 million registrations · 82 counties",
    href: "/reports/mississippi-playbook-analysis",
    pdf: "/Marigold-Mississippi-Playbook-Analysis.pdf",
  },
  {
    title: "North Carolina statewide review",
    meta: "Statewide roll · 100 counties",
    href: "/reports/mississippi-playbook-analysis",
    pdf: "/Marigold-North-Carolina-Playbook-Analysis.pdf",
  },
];

/**
 * TODO(gemini): wire the "Run a county check" CTA to the offline voter-file flow
 * (src/app/data-prep + the local audit pipeline in scripts/run_mississippi_playbooks.py),
 * and add a downloadable one-county PDF like the Yalobusha County briefing.
 */
export default function ElectionOfficialsPage() {
  return (
    <div className="bg-[#FAF8F5]">
      <PageHero
        eyebrow="For election officials"
        title="Check your voter roll on your own computer."
        lede="Open the state voter file in Marigold and get a plain-language county briefing. Nothing is uploaded: the file never leaves your machine, and only county totals appear in the report."
      >
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/data-prep"
            className="min-h-[46px] inline-flex items-center gap-2 px-6 rounded-full bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-semibold transition-colors"
          >
            <HardDrive className="w-4 h-4" /> Run a county check
          </Link>
          <Link
            href="/county"
            className="min-h-[46px] inline-flex items-center gap-2 px-6 rounded-full border border-[#D6CEBA] bg-white hover:border-[#B45309] text-[#111827] text-sm font-semibold transition-colors"
          >
            Compare your county <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </PageHero>

      <section className="border-b border-[#E5DEC9] px-4 sm:px-8 py-20 sm:py-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="mg-eyebrow">What it checks</p>
            <h2 className="font-serif font-normal text-[2rem] leading-[1.1] tracking-[-0.02em]">Routine list maintenance, made visible.</h2>
            <p className="text-[#4B5563] leading-relaxed">
              Each check starts with the raw count, removes the ordinary explanations, and leaves only what a clerk would actually review.
            </p>
          </div>
          <ol className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 border-t border-[#E5DEC9]">
            {CHECKS.map((c, i) => (
              <li key={c.title} className="py-6 border-b border-[#E5DEC9]">
                <p className="text-sm font-semibold text-[#B45309] tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="font-serif text-xl mt-1">{c.title}</h3>
                <p className="text-[15px] text-[#4B5563] leading-relaxed mt-1.5">{c.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-b border-[#E5DEC9] bg-[#F3EFE9] px-4 sm:px-8 py-20 sm:py-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-[3/2] rounded-[20px] overflow-hidden border border-[#E5DEC9] bg-[#E5DEC9]">
            <Image src="/images/home/story-offline.jpg" alt="A closed laptop beside a printed county map" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="space-y-6">
            <p className="mg-eyebrow">Published reports</p>
            <h2 className="font-serif font-normal text-[2rem] leading-[1.1] tracking-[-0.02em]">Two statewide reviews, done entirely offline.</h2>
            <ul className="border-t border-[#D6CEBA]">
              {REPORTS.map((r) => (
                <li key={r.title} className="py-5 border-b border-[#D6CEBA] flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl">{r.title}</h3>
                    <p className="text-sm text-[#6B7280] mt-0.5">{r.meta}</p>
                  </div>
                  <a
                    href={r.pdf}
                    className="shrink-0 min-h-[44px] inline-flex items-center gap-2 px-4 rounded-full border border-[#D6CEBA] bg-white text-sm font-semibold hover:border-[#B45309]"
                  >
                    <FileText className="w-4 h-4" /> PDF
                  </a>
                </li>
              ))}
            </ul>
            <p className="inline-flex items-start gap-2 text-sm text-[#4B5563]">
              <ShieldCheck className="w-4 h-4 mt-0.5 text-[#2D5A3D] shrink-0" />
              No names, voter IDs, birth dates or house numbers appear in any published report.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
