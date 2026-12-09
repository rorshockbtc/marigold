"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Download, HardDrive, Lock } from "lucide-react";
import type { CountyScorecardRecord } from "@/app/api/county-scorecard/route";

const SPOTLIGHT_COUNTIES = [
  { fips: "37183", label: "Wake, NC" },
  { fips: "17031", label: "Cook, IL" },
  { fips: "04013", label: "Maricopa, AZ" },
  { fips: "28049", label: "Hinds, MS" },
  { fips: "42003", label: "Allegheny, PA" },
  { fips: "36005", label: "Bronx, NY" },
];

const QUICK_FETCH_PRESETS = [
  {
    label: "U.S. Treasury Daily Debt (Live JSON)",
    url: "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=90",
  },
  {
    label: "Treasury Avg Interest Rates (Live JSON)",
    url: "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page[size]=100",
  },
];

function fmtMillions(n: number | null | undefined, plus = false): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  const sign = n < 0 ? "-" : plus && n > 0 ? "+" : "";
  const abs = Math.abs(n);
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(2)}B`;
  return `${sign}$${abs.toFixed(1)}M`;
}

export function HomeIntakePanel() {
  const router = useRouter();
  const [intakeTab, setIntakeTab] = useState<"atlas" | "fetch" | "offline">("atlas");
  const [activeFips, setActiveFips] = useState("37183");
  const [pulseCounty, setPulseCounty] = useState<CountyScorecardRecord | null>(null);
  const [loadingPulse, setLoadingPulse] = useState(false);

  const [remoteUrl, setRemoteUrl] = useState(QUICK_FETCH_PRESETS[0].url);
  const [urlError, setUrlError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    setLoadingPulse(true);
    fetch(`/api/county-scorecard?fips=${encodeURIComponent(activeFips)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.county) {
          setPulseCounty(data.county);
        }
      })
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setLoadingPulse(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeFips]);

  const handleLaunchRemoteUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    const trimmed = remoteUrl.trim();
    if (!trimmed.startsWith("https://")) {
      setUrlError("Please enter a public https:// CSV or JSON dataset URL.");
      return;
    }
    try {
      new URL(trimmed);
    } catch {
      setUrlError("Please enter a valid URL.");
      return;
    }
    router.push(`/data-stories?fetchUrl=${encodeURIComponent(trimmed)}`);
  };

  return (
    <section className="border-b border-[#E5DEC9] bg-[#F3EFE9] py-20 sm:py-28 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">Try it right now</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
            Your county, in <span className="italic font-normal text-[#B45309]">ten seconds.</span>
          </h2>
          <p className="text-base text-[#4B5563] leading-relaxed">
            Pick a county, paste a public data link, or open a private file. Nothing to install and no account needed to look around.
          </p>
        </div>
      <div className="bg-white/95 backdrop-blur-xs border border-[#E5DEC9] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(28,25,23,0.05)]">
        <div className="flex flex-wrap border-b border-[#E5DEC9] bg-[#F3EFE9]/75 px-2 pt-2 gap-1">
          {(
            [
              { id: "atlas", label: "Instant Public Atlas" },
              { id: "fetch", label: "Fetch Any Public URL" },
              { id: "offline", label: "Offline PII & Multi-GB Files" },
            ] as const
          ).map((tab) => {
            const isActive = intakeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setIntakeTab(tab.id)}
                className={`min-h-[44px] px-5 rounded-t-xl text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-white text-[#111827] border-t border-x border-[#E5DEC9] -mb-px"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Door 1: Instant Live County Pulse */}
        {intakeTab === "atlas" && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mr-1">
                  Inspect a county
                </span>
                {SPOTLIGHT_COUNTIES.map((c) => (
                  <button
                    key={c.fips}
                    type="button"
                    onClick={() => setActiveFips(c.fips)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      activeFips === c.fips
                        ? "bg-[#111827] text-[#FAF8F5] border-[#111827]"
                        : "bg-[#FAF8F5] text-[#374151] border-[#E5DEC9] hover:border-[#B45309] hover:text-[#B45309]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <Link
                href={`/county?fips=${activeFips}`}
                className="text-sm font-semibold text-[#B45309] hover:underline inline-flex items-center gap-1.5"
              >
                <span>Full County Scorecard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EFECE4] border-t border-[#EFECE4] pt-6">
              <div className="py-3 sm:px-5 first:sm:pl-0 space-y-1.5">
                <div className="text-xs font-medium text-[#6B7280]">Poor Bridges (FHWA)</div>
                <div className="text-2xl font-semibold tabular-nums tracking-tight text-[#111827]">
                  {loadingPulse && !pulseCounty
                    ? "…"
                    : `${pulseCounty?.poor_bridges?.toLocaleString() ?? "—"} / ${pulseCounty?.total_bridges?.toLocaleString() ?? "—"}`}
                </div>
                <div className="text-xs text-[#6B7280]">
                  {pulseCounty?.poor_bridge_daily_traffic !== null &&
                  pulseCounty?.poor_bridge_daily_traffic !== undefined
                    ? `${pulseCounty.poor_bridge_daily_traffic.toLocaleString()} daily crossings`
                    : "FHWA 2025 Bridge Inventory"}
                </div>
              </div>
              <div className="py-3 sm:px-5 space-y-1.5">
                <div className="text-xs font-medium text-[#6B7280]">2025 Housing Permits</div>
                <div className="text-2xl font-semibold tabular-nums tracking-tight text-[#B45309]">
                  {pulseCounty?.permits_2025_total_units?.toLocaleString() ?? "—"}
                </div>
                <div className="text-xs text-[#6B7280]">
                  {pulseCounty?.severe_housing_cost_burden_pct !== null &&
                  pulseCounty?.severe_housing_cost_burden_pct !== undefined
                    ? `${pulseCounty.severe_housing_cost_burden_pct.toFixed(1)}% severe housing burden`
                    : "Census Building Permits 2025"}
                </div>
              </div>
              <div className="py-3 sm:px-5 space-y-1.5">
                <div className="text-xs font-medium text-[#6B7280]">FY25 Federal Contracts</div>
                <div className="text-2xl font-semibold tabular-nums tracking-tight text-[#111827]">
                  {fmtMillions(pulseCounty?.fy2025_contracts_m)}
                </div>
                <div className="text-xs text-[#6B7280]">
                  Grants: {fmtMillions(pulseCounty?.fy2025_grants_m)}
                </div>
              </div>
              <div className="py-3 sm:px-5 last:sm:pr-0 space-y-1.5">
                <div className="text-xs font-medium text-[#6B7280]">IRS Net Income Flow</div>
                <div className="text-2xl font-semibold tabular-nums tracking-tight text-[#111827]">
                  {fmtMillions(pulseCounty?.irs_net_agi_millions, true)}
                </div>
                <div className="text-xs text-[#6B7280]">
                  {pulseCounty?.hhs_hospitals_count !== null &&
                  pulseCounty?.hhs_hospitals_count !== undefined
                    ? `${pulseCounty.hhs_hospitals_count} hospitals · ${pulseCounty.fdic_branches_2024 ?? "—"} bank branches`
                    : "IRS Migration & FDIC"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Door 2: Real Working Fetch Any Public URL */}
        {intakeTab === "fetch" && (
          <form onSubmit={handleLaunchRemoteUrl} className="p-6 sm:p-8 space-y-5">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-serif font-bold text-xl text-[#111827]">
                Paste any public CSV or JSON API link to explore it immediately
              </h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Works with U.S. Treasury Fiscal Data, Census, data.gov, city open-data portals, and public GitHub CSVs. Marigold checks for PII, hashes the source, and mounts it directly in your browser.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <input
                type="url"
                value={remoteUrl}
                onChange={(e) => setRemoteUrl(e.target.value)}
                placeholder="https://api.fiscaldata.treasury.gov/services/api/..."
                aria-label="Public dataset HTTPS URL"
                className="flex-1 min-w-[260px] min-h-[46px] px-4 rounded-xl border border-[#D6CEBA] bg-[#FAF8F5] text-sm text-[#111827] focus:outline-none focus:border-[#B45309]"
              />
              <button
                type="submit"
                className="min-h-[46px] px-6 rounded-xl bg-[#B45309] hover:bg-[#111827] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Fetch &amp; Explore</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {urlError && <p className="text-xs font-semibold text-[#B45309]">{urlError}</p>}

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-medium text-[#6B7280]">Try a live federal API:</span>
              {QUICK_FETCH_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setRemoteUrl(p.url)}
                  className="min-h-[36px] px-3.5 rounded-full border border-[#E5DEC9] bg-[#FAF8F5] text-[#111827] hover:border-[#B45309] hover:text-[#B45309] font-medium cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </form>
        )}

        {/* Door 3: Offline PII & Multi-GB Streaming */}
        {intakeTab === "offline" && (
          <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                <Lock className="w-3.5 h-3.5" />
                <span>Automatic Air-Gap Protection</span>
              </div>
              <h2 className="font-serif font-bold text-xl text-[#111827]">
                Analyze multi-GB and sensitive files strictly on your own machine
              </h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                When a dataset contains personal names or home addresses—like statewide voter rolls or local municipal ledgers—Marigold blocks cloud egress and streams chunks in browser memory or via our native Rust engine inside <strong className="text-[#111827]">Pipes.app</strong>.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/data-prep"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full bg-[#111827] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors"
              >
                <HardDrive className="w-4 h-4" />
                <span>Open Browser Chunker</span>
              </Link>
              <a
                href="https://pipes.pink/download?module=marigold"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full border border-[#D6CEBA] bg-[#FAF8F5] hover:border-[#B45309] text-[#111827] hover:text-[#B45309] text-sm font-semibold transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Pipes.app Desktop</span>
              </a>
            </div>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
