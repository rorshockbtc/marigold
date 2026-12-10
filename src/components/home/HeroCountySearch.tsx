"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

interface CountyOption {
  fips: string;
  label: string;
}

let namesCache: CountyOption[] | null = null;

async function loadCountyNames(): Promise<CountyOption[]> {
  if (namesCache) return namesCache;
  const res = await fetch("/datasets/home/home-visuals.json");
  if (!res.ok) return [];
  const data = (await res.json()) as { names?: Record<string, string> };
  namesCache = Object.entries(data.names ?? {})
    .map(([fips, label]) => ({ fips, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return namesCache;
}

const SUGGESTIONS = [
  { fips: "37183", label: "Wake, NC" },
  { fips: "17031", label: "Cook, IL" },
  { fips: "28161", label: "Yalobusha, MS" },
  { fips: "04013", label: "Maricopa, AZ" },
];

/**
 * The homepage front door: "Type your county."
 * Searches all 3,231 county names locally (no network after the first JSON load).
 *
 * TODO(gemini): accept 5-digit ZIP codes. Needs a ZIP→county crosswalk
 * (HUD USPS ZIP-County file) compiled into /datasets/home/zip-county.json.
 * Until then, a 5-digit input that is not a county FIPS routes to /county?q=<input>.
 */
export function HeroCountySearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<CountyOption[]>([]);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    loadCountyNames().then(setOptions).catch(() => setOptions([]));
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const starts: CountyOption[] = [];
    const contains: CountyOption[] = [];
    for (const o of options) {
      const l = o.label.toLowerCase();
      if (l.startsWith(q)) starts.push(o);
      else if (l.includes(q)) contains.push(o);
      if (starts.length >= 7) break;
    }
    return [...starts, ...contains].slice(0, 7);
  }, [query, options]);

  const go = (fips: string) => router.push(`/county?fips=${fips}`);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matches[highlight]) return go(matches[highlight].fips);
    const q = query.trim();
    if (/^\d{5}$/.test(q) && options.some((o) => o.fips === q)) return go(q);
    if (q) router.push(`/county?q=${encodeURIComponent(q)}`);
  };

  return (
    <div ref={wrapRef} className="relative w-full max-w-xl">
      <form onSubmit={submit} role="search" aria-label="Find your county">
        <label htmlFor="hero-county" className="sr-only">
          Type your county
        </label>
        <div className="flex items-center gap-2 rounded-full border border-[#D6CEBA] bg-white pl-5 pr-1.5 py-1.5 shadow-[0_1px_2px_rgba(17,24,39,0.04),0_8px_24px_-12px_rgba(17,24,39,0.12)] focus-within:border-[#B45309] transition-colors">
          <Search className="w-5 h-5 text-[#6B7280] shrink-0" aria-hidden="true" />
          <input
            id="hero-county"
            type="text"
            autoComplete="off"
            role="combobox"
            aria-expanded={open && matches.length > 0}
            aria-controls="hero-county-list"
            placeholder="Type your county — e.g. Wake, NC"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setHighlight((h) => Math.min(h + 1, Math.max(0, matches.length - 1)));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setHighlight((h) => Math.max(h - 1, 0));
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
            className="flex-1 min-w-0 bg-transparent py-2.5 text-base text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[46px] inline-flex items-center gap-2 px-5 rounded-full bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <span>Look it up</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {open && matches.length > 0 && (
        <ul
          id="hero-county-list"
          role="listbox"
          className="absolute z-30 left-0 right-0 mt-2 rounded-2xl border border-[#E5DEC9] bg-white py-1.5 shadow-[0_16px_40px_-16px_rgba(17,24,39,0.25)]"
        >
          {matches.map((m, i) => (
            <li key={m.fips} role="option" aria-selected={i === highlight}>
              <button
                type="button"
                onMouseEnter={() => setHighlight(i)}
                onClick={() => go(m.fips)}
                className={`w-full text-left px-5 py-2.5 text-[15px] flex items-center justify-between cursor-pointer ${
                  i === highlight ? "bg-[#FDF3E3] text-[#111827]" : "text-[#374151]"
                }`}
              >
                <span>{m.label}</span>
                <span className="text-xs text-[#9CA3AF] tabular-nums">{m.fips}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-sm text-[#6B7280]">
        Or try{" "}
        {SUGGESTIONS.map((s, i) => (
          <React.Fragment key={s.fips}>
            <button
              type="button"
              onClick={() => go(s.fips)}
              className="font-medium text-[#111827] underline decoration-[#D6CEBA] underline-offset-4 hover:decoration-[#B45309] cursor-pointer"
            >
              {s.label}
            </button>
            {i < SUGGESTIONS.length - 1 ? ", " : "."}
          </React.Fragment>
        ))}
      </p>
    </div>
  );
}
