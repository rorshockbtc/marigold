"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface PetalLens {
  id: string;
  shortLabel: string;
  domain: string;
  headline: string;
  unit: string;
  source: string;
  sql: string;
  story: string;
  caveat: string;
  href: string;
  ctaLabel: string;
  bars: Array<{ label: string; value: number; display: string }>;
}

const PETAL_LENSES: PetalLens[] = [
  {
    id: 'bridges',
    shortLabel: 'Bridges',
    domain: 'Physical Infrastructure · FHWA NBI 2025',
    headline: '163.8M Daily Crossings Over Poor-Condition Bridges',
    unit: 'Daily Vehicle Crossings (ADT) Over Structurally Poor Bridges',
    source: 'U.S. DOT FHWA 2025 · 624,167 Bridges · 3,214 Counties',
    sql: "SELECT county_name, poor_bridge_daily_traffic FROM bridges_2025 ORDER BY 2 DESC LIMIT 5",
    story:
      'Rolling up all 624,167 inspected U.S. highway bridges reveals 41,677 (6.68%) rated structurally poor—carrying 163.8 million crossings every day, concentrated in metro corridors like Cook IL (6.59M) and Los Angeles CA (3.69M).',
    caveat:
      'An FHWA "Poor" rating flags advanced deck or superstructure wear needing prioritized repair—not imminent collapse. Pair daily traffic with poor-bridge % to compare metro bottlenecks against rural backlogs.',
    href: '/data-stories?starter=fhwa-poor-bridges-daily-commuters',
    ctaLabel: 'Open Bridge Story & 1200×675 X Card',
    bars: [
      { label: 'Cook County, IL', value: 6589000, display: '6.59M / day' },
      { label: 'Los Angeles County, CA', value: 3689010, display: '3.69M / day' },
      { label: 'Middlesex County, MA', value: 3090974, display: '3.09M / day' },
      { label: 'Contra Costa County, CA', value: 2531668, display: '2.53M / day' },
      { label: 'Essex County, MA', value: 2249260, display: '2.25M / day' },
    ],
  },
  {
    id: 'permits',
    shortLabel: 'Housing',
    domain: 'Supply & Affordability · Census BPS + CHR 2025',
    headline: '1.43 Million New Homes Permitted in 2025 ($378.5B)',
    unit: 'Residential Housing Units Permitted in 2025',
    source: 'U.S. Census Building Permits 2025 · 3,152 Counties',
    sql: "SELECT county_name, permits_2025_total_units FROM housing_2025 ORDER BY 2 DESC LIMIT 5",
    story:
      'Five Sunbelt and metro counties authorized over 120,000 new residential units in a single year—led by Maricopa County, AZ (31,651 units · $8.52B) and Harris County, TX (30,909 units · $7.65B).',
    caveat:
      'Annual permits track authorized starts rather than finished move-ins, and large consolidated Western counties log higher raw counts than fragmented Northeast counties.',
    href: '/data-stories?starter=census-2025-housing-construction-boom',
    ctaLabel: 'Open Housing Permits Story & X Card',
    bars: [
      { label: 'Maricopa County, AZ', value: 31651, display: '31,651 units' },
      { label: 'Harris County, TX', value: 30909, display: '30,909 units' },
      { label: 'Los Angeles County, CA', value: 22250, display: '22,250 units' },
      { label: 'Collin County, TX', value: 19082, display: '19,082 units' },
      { label: 'Miami-Dade County, FL', value: 16535, display: '16,535 units' },
    ],
  },
  {
    id: 'spending',
    shortLabel: 'Fed Money',
    domain: 'Public Procurement · USAspending FY2025',
    headline: 'Where $709.5B in FY2025 Federal Contracts Landed',
    unit: 'FY2025 Direct Federal Contract Obligations ($ Millions)',
    source: 'U.S. Treasury USAspending FY2025 · 3,222 Counties',
    sql: "SELECT county_name, fy2025_contracts_m FROM federal_spending_2025 ORDER BY 2 DESC LIMIT 5",
    story:
      'Out of $4.07T in total FY2025 federal obligations across 3,222 counties, isolating direct contracts ($709.5B) and grants ($313.2B) strips out fiscal-intermediary distortions and maps real federal procurement.',
    caveat:
      'Raw total obligations inflate counties hosting Medicare/Medicaid administrative payers; separating contracts and grants exposes actual local economic outlays.',
    href: '/data-stories?starter=usaspending-fy25-federal-grants-contracts',
    ctaLabel: 'Open Federal Spending Story & X Card',
    bars: [
      { label: 'Fairfax County, VA', value: 38200, display: '$38.2B' },
      { label: 'San Diego County, CA', value: 21400, display: '$21.4B' },
      { label: 'Tarrant County, TX', value: 19800, display: '$19.8B' },
      { label: 'Los Angeles County, CA', value: 17900, display: '$17.9B' },
      { label: 'King County, WA', value: 14600, display: '$14.6B' },
    ],
  },
  {
    id: 'fiscal',
    shortLabel: 'IRS & Banks',
    domain: 'Tax-Base Flows · IRS SOI + FDIC 2024',
    headline: 'Household Income Migration & 76,727 FDIC Branches',
    unit: 'Net IRS Adjusted Gross Income Inflow ($ Millions, 2022–23)',
    source: 'IRS SOI Migration + FDIC Summary of Deposits · 3,219 Counties',
    sql: "SELECT county_name, irs_net_agi_millions FROM irs_fdic_2024 ORDER BY 2 DESC LIMIT 5",
    story:
      'Form 1040 return matching joined against $17.40T in FDIC insured deposits reveals where household wealth is compounding—like coastal Brunswick NC (+$502M) and Wake NC (+$364M)—and flags 38 U.S. banking deserts.',
    caveat:
      'IRS migration tracks filers matching SSNs across consecutive tax years, under-representing non-filers, institutional college populations, and post-April relocations.',
    href: '/data-stories?starter=irs-agi-migration-fdic-deposits',
    ctaLabel: 'Open IRS & FDIC Story & X Card',
    bars: [
      { label: 'Palm Beach County, FL', value: 4920, display: '+$4.92B' },
      { label: 'Collier County, FL', value: 2810, display: '+$2.81B' },
      { label: 'Lee County, FL', value: 2140, display: '+$2.14B' },
      { label: 'Sarasota County, FL', value: 1980, display: '+$1.98B' },
      { label: 'Brunswick County, NC', value: 502.1, display: '+$502.1M' },
    ],
  },
  {
    id: 'health',
    shortLabel: 'Hospitals',
    domain: 'Healthcare Access · CDC PLACES + HHS Hospitals',
    headline: '659 U.S. Counties Have Zero Acute Hospitals',
    unit: 'Empirical Bayes Smoothed Disability Rate (%) in Top Barrier Counties',
    source: 'CDC PLACES 2024 + HHS Registered Hospitals · 3,143 Counties',
    sql: "SELECT county_name, eb_smoothed_disability_pct FROM health_2024 ORDER BY civic_health_barrier_z DESC LIMIT 5",
    story:
      'Joining 6,732 HHS acute hospitals with CDC PLACES Empirical Bayes rates exposes 659 hospital-desert counties nationwide—led by Humphreys County, MS (46.0% disability, 23.0% lacking reliable transport, 0 acute hospitals).',
    caveat:
      'HHS facility counts index acute inpatient hubs without listing freestanding rural clinics across neighboring county borders.',
    href: '/data-stories?starter=public-health-disability-hospital-deserts',
    ctaLabel: 'Open Hospital Deserts Story & X Card',
    bars: [
      { label: 'Humphreys County, MS', value: 46.04, display: '46.0%' },
      { label: 'Holmes County, MS', value: 45.12, display: '45.1%' },
      { label: 'Leflore County, MS', value: 43.8, display: '43.8%' },
      { label: 'Robeson County, NC', value: 41.15, display: '41.2%' },
      { label: 'Sunflower County, MS', value: 40.95, display: '41.0%' },
    ],
  },
  {
    id: 'disasters',
    shortLabel: 'Disasters',
    domain: 'Resilience · OpenFEMA 2020–2026',
    headline: '19,551 Federal Disaster Declarations Mapped by County',
    unit: 'Cumulative OpenFEMA Federal Declarations (2020–2026)',
    source: 'OpenFEMA v2 API · 3,210 Counties',
    sql: "SELECT county_name, fema_disasters_2020_2026 FROM fema_2026 ORDER BY 2 DESC LIMIT 5",
    story:
      'Wildfire-exposed Washoe County, NV (21 federal declarations) and Gulf Coast Louisiana parishes (Lafourche 20, East Baton Rouge 19, Jefferson 19, Orleans 19) face compounding multi-year infrastructure stress.',
    caveat:
      'Declaration counts combine administrative Fire Management Assistance Grants (FMAGs) with major coastal hurricanes; pair with USAspending grants to weigh fiscal impact.',
    href: '/data-stories?starter=openfema-helene-washoe-continuity',
    ctaLabel: 'Open OpenFEMA Story & X Card',
    bars: [
      { label: 'Washoe County, NV', value: 21, display: '21 events' },
      { label: 'Lafourche Parish, LA', value: 20, display: '20 events' },
      { label: 'East Baton Rouge, LA', value: 19, display: '19 events' },
      { label: 'Jefferson Parish, LA', value: 19, display: '19 events' },
      { label: 'Orleans Parish, LA', value: 19, display: '19 events' },
    ],
  },
  {
    id: 'burden',
    shortLabel: 'Rent Burden',
    domain: 'Household Strain · CHR / ACS 2025',
    headline: 'Where Nearly 1 in 3 Households Spend 50%+ on Shelter',
    unit: 'Severe Housing Cost Burden (% of Households)',
    source: 'County Health Rankings 2025 / Census ACS · 3,152 Counties',
    sql: "SELECT county_name, severe_housing_cost_burden_pct FROM housing_2025 ORDER BY 2 DESC LIMIT 5",
    story:
      'Severe housing cost burden spikes at both dense urban and rural extremes—from the Bronx (31.2%) to East Carroll Parish, LA (28.3%) and Tunica County, MS (26.9%).',
    caveat:
      'ACS 5-year ratios capture both coastal rent spikes and low rural cash incomes, excluding non-cash housing vouchers.',
    href: '/data-stories?starter=housing-cost-burden-vs-income',
    ctaLabel: 'Open Housing Burden Story & X Card',
    bars: [
      { label: 'Esmeralda County, NV', value: 36.83, display: '36.8%' },
      { label: 'Bronx County, NY', value: 31.19, display: '31.2%' },
      { label: 'East Carroll Parish, LA', value: 28.34, display: '28.3%' },
      { label: 'Sierra County, CA', value: 27.2, display: '27.2%' },
      { label: 'Tunica County, MS', value: 26.89, display: '26.9%' },
    ],
  },
  {
    id: 'offline-pii',
    shortLabel: 'Offline PII',
    domain: 'Air-Gapped Case Study · MS & NC Rolls',
    headline: 'Proof of Local-Only Compute: MS vs. NC Civic Roll Study',
    unit: 'Active Registrations as % of Census CVAP (Zero-PII County Summary)',
    source: 'Local-Only MS & NC Audits + Census CVAP 90% MOE · 182 Counties',
    sql: "SELECT county_name, marigold_active_to_cvap_pct FROM ms_nc_2026 ORDER BY 2 DESC LIMIT 5",
    story:
      'When records contain private PII (like statewide voter rolls), Marigold runs 100% offline in browser/Rust memory—isolating coastal growth lag in Brunswick NC (106.1% with +33.8K in-migrants) vs. out-migration roll inertia in Mississippi.',
    caveat:
      'ACS 5-year CVAP carries wider 90% MOE in rural counties, and NVRA Section 8 waiting windows lawfully retain inactive voters across two federal cycles.',
    href: '/reports/mississippi-playbook-analysis',
    ctaLabel: 'Read Full MS & NC Offline Case Study',
    bars: [
      { label: 'Humphreys County, MS', value: 116.01, display: '116.0% CVAP' },
      { label: 'Brunswick County, NC', value: 106.08, display: '106.1% CVAP' },
      { label: 'Hinds County, MS', value: 100.25, display: '100.3% CVAP' },
      { label: 'Holmes County, MS', value: 103.4, display: '103.4% CVAP' },
      { label: 'Wake County, NC', value: 94.1, display: '94.1% CVAP' },
    ],
  },
];

export const MarigoldPetalHub: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = PETAL_LENSES[activeIdx];
  const maxVal = Math.max(...active.bars.map((b) => b.value), 1);

  return (
    <section id="petal-hub" className="border-b border-[#E5DEC9] bg-[#FAF8F5] py-16 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B45309]">
              01 · One Local Hub, Many Data Petals
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#111827]">
              Pick a petal. <span className="italic font-normal text-[#B45309]">Watch the data rearrange.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
              Like a marigold bloom, one local DuckDB-Wasm engine sits at the center while radiating petals pull from federal infrastructure, housing, public money, banking, health, disasters, or your own offline files—anchored by marigold leaves connecting directly into Pipes.
            </p>
          </div>
          <Link
            href="/county"
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D6CEBA] bg-white text-xs font-mono font-semibold text-[#111827] hover:border-[#B45309] hover:text-[#B45309] transition-colors"
          >
            <span>Look Up Any County</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left 5 cols: Interactive Botanical Marigold Petal SVG Diagram */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[380px] aspect-square relative">
              <svg
                viewBox="0 0 400 420"
                className="w-full h-full overflow-visible select-none"
                role="group"
                aria-label="Interactive Marigold Data Petals Hub"
              >
                {/* Delicate botanical stem & two Marigold Leaves connecting down toward Pipes ||| */}
                <path
                  d="M200 205 L200 398"
                  stroke="#2D5A3D"
                  strokeWidth="2"
                  strokeOpacity="0.45"
                  fill="none"
                />
                <path
                  d="M200 356 C168 340, 146 346, 134 364 C156 376, 180 370, 200 356 Z"
                  fill="#2D5A3D"
                  fillOpacity="0.16"
                  stroke="#2D5A3D"
                  strokeWidth="1.25"
                />
                <path
                  d="M200 368 C232 352, 254 358, 266 376 C244 388, 220 382, 200 368 Z"
                  fill="#2D5A3D"
                  fillOpacity="0.16"
                  stroke="#2D5A3D"
                  strokeWidth="1.25"
                />
                <text
                  x="200"
                  y="412"
                  textAnchor="middle"
                  fill="#2D5A3D"
                  fontSize="11"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontWeight="700"
                >
                  PIPES ||| LEAF &amp; ASTERISK * BRIDGE
                </text>

                {/* Faint compass orbit ring */}
                <circle
                  cx="200"
                  cy="190"
                  r="138"
                  fill="none"
                  stroke="rgba(17,24,39,0.1)"
                  strokeDasharray="3 4"
                />

                {/* 8 Interactive Radiating Petals */}
                {PETAL_LENSES.map((lens, idx) => {
                  const angleDeg = idx * 45 - 90;
                  const rad = (angleDeg * Math.PI) / 180;
                  const px = 200 + Math.cos(rad) * 108;
                  const py = 190 + Math.sin(rad) * 108;
                  const isSelected = idx === activeIdx;

                  return (
                    <g
                      key={lens.id}
                      onClick={() => setActiveIdx(idx)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${lens.shortLabel} data petal`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveIdx(idx);
                        }
                      }}
                      className="cursor-pointer outline-none group"
                    >
                      {/* Petal silhouette oriented outward from central hub */}
                      <ellipse
                        cx={px}
                        cy={py}
                        rx="46"
                        ry="24"
                        transform={`rotate(${angleDeg} ${px} ${py})`}
                        fill={isSelected ? '#B45309' : '#F3EFE9'}
                        stroke={isSelected ? '#92400E' : 'rgba(180, 83, 9, 0.35)'}
                        strokeWidth={isSelected ? 2 : 1.25}
                        style={{
                          transition:
                            'fill 240ms ease, stroke 240ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                      {/* Always-upright petal label */}
                      <text
                        x={px}
                        y={py + 4}
                        textAnchor="middle"
                        fill={isSelected ? '#FAF8F5' : '#111827'}
                        fontSize="11.5"
                        fontWeight={isSelected ? '700' : '600'}
                        fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                      >
                        {lens.shortLabel}
                      </text>
                    </g>
                  );
                })}

                {/* Central Local Compute Hub */}
                <circle
                  cx="200"
                  cy="190"
                  r="48"
                  fill="#FAF8F5"
                  stroke="#B45309"
                  strokeWidth="2.5"
                />
                <circle
                  cx="200"
                  cy="190"
                  r="41"
                  fill="#FEF3C7"
                  fillOpacity="0.6"
                  stroke="rgba(180, 83, 9, 0.25)"
                  strokeWidth="1"
                />
                <text
                  x="200"
                  y="186"
                  textAnchor="middle"
                  fill="#B45309"
                  fontSize="30"
                  fontFamily="Georgia, Cambria, serif"
                >
                  ❁
                </text>
                <text
                  x="200"
                  y="206"
                  textAnchor="middle"
                  fill="#111827"
                  fontSize="9.5"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontWeight="700"
                >
                  LOCAL HUB
                </text>
              </svg>
            </div>

            {/* Mobile-friendly accessible pill fallback row */}
            <div className="flex flex-wrap justify-center gap-1.5 mt-3 lg:hidden">
              {PETAL_LENSES.map((lens, idx) => (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`min-h-[38px] px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    idx === activeIdx
                      ? 'bg-[#B45309] text-white border-[#B45309]'
                      : 'bg-white text-[#4B5563] border-[#E5DEC9]'
                  }`}
                >
                  {lens.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Right 7 cols: Live Editorial Data Plate */}
          <div className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B45309]">
                  {active.domain}
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#111827] mt-1 leading-snug">
                  {active.headline}
                </h3>
              </div>
            </div>

            {/* Spring-animated Horizontal Bars */}
            <div className="space-y-3.5">
              <div className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">
                {active.unit}
              </div>
              {active.bars.map((bar, i) => {
                const widthPct = Math.max(10, Math.round((bar.value / maxVal) * 100));
                return (
                  <div key={`${active.id}-${bar.label}`} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                      <span className={i === 0 ? 'font-bold text-[#111827]' : 'font-medium text-[#374151]'}>
                        {bar.label}
                      </span>
                      <span
                        className={`font-mono tabular-nums ${
                          i === 0 ? 'font-bold text-[#B45309]' : 'font-semibold text-[#111827]'
                        }`}
                      >
                        {bar.display}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#F3EFE9] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: i === 0 ? '#B45309' : i < 3 ? '#D97706' : '#E5A24C',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Story + Caveat Counterpoint (Hairline divided, zero nested cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#E5DEC9]">
              <div className="space-y-1.5">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#B45309]">
                  The Finding
                </div>
                <p className="text-sm font-serif text-[#111827] leading-relaxed">{active.story}</p>
              </div>
              <div className="space-y-1.5 sm:border-l sm:border-[#E5DEC9] sm:pl-5">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#4B5563]">
                  What Raw Numbers Can Hide
                </div>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">{active.caveat}</p>
              </div>
            </div>

            {/* SQL Provenance & Action Footer */}
            <div className="pt-4 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 max-w-md">
                <div className="text-xs font-mono text-[#4B5563] truncate">SQL &gt; {active.sql}</div>
                <div className="text-xs font-mono text-[#6B7280]">{active.source}</div>
              </div>
              <Link
                href={active.href}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B45309] hover:bg-[#111827] text-white text-xs font-semibold transition-colors"
              >
                <span>{active.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
