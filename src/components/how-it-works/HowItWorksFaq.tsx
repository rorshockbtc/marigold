import React from "react";
import Link from "next/link";

const FAQ: Array<{ q: string; a: React.ReactNode }> = [
  {
    q: "Is my data uploaded anywhere?",
    a: "Public datasets load into your browser and are processed there. If you open your own file, it stays on your computer. Nothing you open is sent to our servers.",
  },
  {
    q: "Do I need an account?",
    a: "No. You can look up any county, read every data story and build charts without signing in. An account only saves your work across devices.",
  },
  {
    q: "Where does the data come from?",
    a: (
      <>
        Federal agencies: the Census Bureau, the Federal Highway Administration, USAspending, the IRS, the CDC, HHS, FEMA, the
        Election Assistance Commission and the U.S. Treasury. Every chart lists its source and year.{" "}
        <Link href="/datasets" className="underline decoration-[#D6CEBA] underline-offset-4 hover:decoration-[#B45309]">
          See all datasets
        </Link>
        .
      </>
    ),
  },
  {
    q: "How fresh is it?",
    a: "Each dataset is as recent as its agency publishes: daily for Treasury, monthly for building permits and federal spending, yearly for bridges and health. You can follow a dataset to get new releases as they land.",
  },
  {
    q: "Can I use my own file?",
    a: "Yes. Open a CSV or paste a link to a public dataset and Marigold will load it next to the county data, so you can compare the two.",
  },
  {
    q: "Is it partisan?",
    a: "No. Marigold describes what public data shows and links to the source. It doesn't take sides or tell you what to think.",
  },
  {
    q: "What does it cost?",
    a: "Looking things up and reading stories is free. Paid plans for teams and offices are coming later.",
  },
  {
    q: "Who makes it?",
    a: (
      <>
        Colon Hyphen Bracket, the studio behind{" "}
        <a href="https://pipes.pink" className="underline decoration-[#D6CEBA] underline-offset-4 hover:decoration-[#B45309]">
          Pipes
        </a>{" "}
        and{" "}
        <a href="https://asterisk.pipes.pink" className="underline decoration-[#D6CEBA] underline-offset-4 hover:decoration-[#B45309]">
          Asterisk
        </a>
        .
      </>
    ),
  },
];

export function HowItWorksFaq() {
  return (
    <section className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-20 sm:py-24 px-4 sm:px-8" aria-labelledby="faq-title">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <p className="mg-eyebrow">Questions</p>
          <h2 id="faq-title" className="font-serif font-normal text-[2rem] sm:text-[2.4rem] leading-[1.1] tracking-[-0.02em]">
            The short answers.
          </h2>
        </div>
        <div className="lg:col-span-8 border-t border-[#E5DEC9]">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-[#E5DEC9] py-1">
              <summary className="flex items-center justify-between gap-6 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="font-serif text-xl text-[#111827]">{f.q}</span>
                <span
                  aria-hidden="true"
                  className="text-[#B45309] text-2xl leading-none transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 pr-10 text-[16px] text-[#4B5563] leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
