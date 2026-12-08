import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';

const CIVIC_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', 'datasets', 'civic');

export interface CountyScorecardRecord {
  county_fips: string;
  county_name: string;
  state_abbr: string;
  population: number | null;
  // Bridges (FHWA 2025)
  total_bridges: number | null;
  poor_bridges: number | null;
  poor_bridge_pct: number | null;
  poor_bridge_daily_traffic: number | null;
  avg_bridge_age_years: number | null;
  bridges_over_50_pct: number | null;
  // Housing & Economy (CHR 2025 + Census BPS 2025)
  median_household_income: number | null;
  severe_housing_cost_burden_pct: number | null;
  homeownership_pct: number | null;
  broadband_access_pct: number | null;
  child_care_cost_burden_pct: number | null;
  child_poverty_pct: number | null;
  unemployment_pct: number | null;
  school_funding_adequacy_usd: number | null;
  permits_2025_total_units: number | null;
  permits_2025_valuation_m: number | null;
  permits_yoy_change_pct: number | null;
  // Federal Spending (USAspending FY25)
  fy2025_total_obligations_m: number | null;
  fy2025_per_capita: number | null;
  fy2025_grants_m: number | null;
  fy2025_contracts_m: number | null;
  yoy_spending_change_pct: number | null;
  // IRS Migration & FDIC Banking
  irs_net_returns: number | null;
  irs_net_agi_millions: number | null;
  fdic_branches_2024: number | null;
  fdic_deposits_millions_2024: number | null;
  banking_desert_flag: number | null;
  // Health & Disasters
  hhs_hospitals_count: number | null;
  hospital_desert_flag: number | null;
  eb_smoothed_disability_pct: number | null;
  uninsured_adj_prev: number | null;
  lack_transport_adj_prev: number | null;
  fema_disasters_2020_2026: number | null;
}

interface CountyIndexCache {
  byFips: Map<string, CountyScorecardRecord>;
  list: Array<{ fips: string; label: string; searchKey: string; population: number }>;
  sortedMetrics: Record<string, number[]>;
}

let cachedIndex: CountyIndexCache | null = null;

function toNum(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function readCsvByFips(filename: string): Map<string, Record<string, string>> {
  const fullPath = path.join(CIVIC_DIR, filename);
  const map = new Map<string, Record<string, string>>();
  if (!fs.existsSync(fullPath)) return map;
  const raw = fs.readFileSync(fullPath, 'utf-8');
  const parsed = Papa.parse<Record<string, string>>(raw, {
    header: true,
    skipEmptyLines: true,
  });
  for (const row of parsed.data) {
    const fips = String(row.county_fips || '').trim().padStart(5, '0');
    if (/^\d{5}$/.test(fips)) {
      map.set(fips, row);
    }
  }
  return map;
}

function getOrBuildIndex(): CountyIndexCache {
  if (cachedIndex) return cachedIndex;

  const bridges = readCsvByFips('us_county_bridges_infrastructure_2025.csv');
  const housing = readCsvByFips('us_county_housing_economy_2025.csv');
  const spending = readCsvByFips('us_county_federal_spending_2025.csv');
  const fiscal = readCsvByFips('us_county_irs_migration_fdic_banking_2024.csv');
  const health = readCsvByFips('us_county_public_health_access_2024.csv');
  const fema = readCsvByFips('fema_county_election_continuity_2020_2026.csv');

  const allFips = new Set<string>([
    ...bridges.keys(),
    ...housing.keys(),
    ...spending.keys(),
    ...fiscal.keys(),
    ...health.keys(),
    ...fema.keys(),
  ]);

  const byFips = new Map<string, CountyScorecardRecord>();
  const list: CountyIndexCache['list'] = [];

  for (const fips of allFips) {
    const b = bridges.get(fips);
    const h = housing.get(fips);
    const s = spending.get(fips);
    const f = fiscal.get(fips);
    const hl = health.get(fips);
    const fm = fema.get(fips);

    const county_name =
      h?.county_name || b?.county_name || s?.county_name || f?.county_name || hl?.county_name || fm?.county_name || `County ${fips}`;
    const state_abbr =
      h?.state_abbr || b?.state_abbr || s?.state_abbr || f?.state_abbr || hl?.state_abbr || fm?.state_abbr || '';
    if (!state_abbr) continue;

    const population = toNum(s?.population);
    const rec: CountyScorecardRecord = {
      county_fips: fips,
      county_name,
      state_abbr,
      population,
      total_bridges: toNum(b?.total_bridges),
      poor_bridges: toNum(b?.poor_bridges),
      poor_bridge_pct: toNum(b?.poor_bridge_pct),
      poor_bridge_daily_traffic: toNum(b?.poor_bridge_daily_traffic),
      avg_bridge_age_years: toNum(b?.avg_bridge_age_years),
      bridges_over_50_pct: toNum(b?.bridges_over_50_pct),
      median_household_income: toNum(h?.median_household_income),
      severe_housing_cost_burden_pct: toNum(h?.severe_housing_cost_burden_pct),
      homeownership_pct: toNum(h?.homeownership_pct),
      broadband_access_pct: toNum(h?.broadband_access_pct),
      child_care_cost_burden_pct: toNum(h?.child_care_cost_burden_pct),
      child_poverty_pct: toNum(h?.child_poverty_pct),
      unemployment_pct: toNum(h?.unemployment_pct),
      school_funding_adequacy_usd: toNum(h?.school_funding_adequacy_usd),
      permits_2025_total_units: toNum(h?.permits_2025_total_units),
      permits_2025_valuation_m: toNum(h?.permits_2025_valuation_m),
      permits_yoy_change_pct: toNum(h?.permits_yoy_change_pct),
      fy2025_total_obligations_m: toNum(s?.fy2025_total_obligations_m),
      fy2025_per_capita: toNum(s?.fy2025_per_capita),
      fy2025_grants_m: toNum(s?.fy2025_grants_m),
      fy2025_contracts_m: toNum(s?.fy2025_contracts_m),
      yoy_spending_change_pct: toNum(s?.yoy_spending_change_pct),
      irs_net_returns: toNum(f?.irs_net_returns),
      irs_net_agi_millions: toNum(f?.irs_net_agi_millions),
      fdic_branches_2024: toNum(f?.fdic_branches_2024),
      fdic_deposits_millions_2024: toNum(f?.fdic_deposits_millions_2024),
      banking_desert_flag: toNum(f?.banking_desert_flag),
      hhs_hospitals_count: toNum(hl?.hhs_hospitals_count),
      hospital_desert_flag: toNum(hl?.hospital_desert_flag),
      eb_smoothed_disability_pct: toNum(hl?.eb_smoothed_disability_pct),
      uninsured_adj_prev: toNum(hl?.uninsured_adj_prev),
      lack_transport_adj_prev: toNum(hl?.lack_transport_adj_prev),
      fema_disasters_2020_2026: toNum(fm?.fema_disasters_2020_2026),
    };

    byFips.set(fips, rec);
    const label = `${county_name}, ${state_abbr}`;
    list.push({
      fips,
      label,
      searchKey: `${label} ${fips}`.toLowerCase(),
      population: population || 0,
    });
  }

  // Sort default search list by population desc so major counties appear first on ambiguous queries
  list.sort((a, b) => b.population - a.population);

  const percentileKeys: Array<keyof CountyScorecardRecord> = [
    'poor_bridge_pct',
    'poor_bridge_daily_traffic',
    'median_household_income',
    'severe_housing_cost_burden_pct',
    'broadband_access_pct',
    'permits_2025_total_units',
    'fy2025_contracts_m',
    'fy2025_grants_m',
    'irs_net_agi_millions',
    'fema_disasters_2020_2026',
  ];
  const sortedMetrics: Record<string, number[]> = {};
  for (const key of percentileKeys) {
    const vals: number[] = [];
    for (const rec of byFips.values()) {
      const v = rec[key];
      if (typeof v === 'number' && Number.isFinite(v)) vals.push(v);
    }
    vals.sort((a, b) => a - b);
    sortedMetrics[key] = vals;
  }

  cachedIndex = { byFips, list, sortedMetrics };
  return cachedIndex;
}

function percentileOf(sorted: number[], value: number | null): number | null {
  if (value === null || !sorted || sorted.length === 0) return null;
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid] < value) lo = mid + 1;
    else hi = mid;
  }
  return Math.round((lo / sorted.length) * 100);
}

export async function GET(req: NextRequest) {
  try {
    const index = getOrBuildIndex();
    const { searchParams } = new URL(req.url);
    const fipsParam = (searchParams.get('fips') || '').trim();
    const qParam = (searchParams.get('q') || '').trim().toLowerCase();

    if (fipsParam) {
      const fips = fipsParam.padStart(5, '0');
      const rec = index.byFips.get(fips);
      if (!rec) {
        return NextResponse.json({ error: `County FIPS ${fips} not found` }, { status: 404 });
      }
      const percentiles: Record<string, number | null> = {};
      for (const [k, sorted] of Object.entries(index.sortedMetrics)) {
        const val = rec[k as keyof CountyScorecardRecord];
        percentiles[k] = percentileOf(sorted, typeof val === 'number' ? val : null);
      }
      return NextResponse.json(
        {
          zeroPiiVerified: true,
          totalCountiesIndexed: index.byFips.size,
          county: rec,
          percentiles,
        },
        { headers: { 'Cache-Control': 'public, max-age=3600' } }
      );
    }

    if (qParam) {
      const tokens = qParam.split(/[\s,]+/).filter(Boolean);
      const matches = index.list
        .filter((it) => tokens.every((tok) => it.searchKey.includes(tok)))
        .slice(0, 12);
      return NextResponse.json(
        {
          totalCountiesIndexed: index.byFips.size,
          results: matches.map((m) => ({
            county_fips: m.fips,
            label: m.label,
            population: m.population,
          })),
        },
        { headers: { 'Cache-Control': 'public, max-age=3600' } }
      );
    }

    // Default: return national summary + spotlight counties
    const spotlightFips = ['17031', '04013', '37183', '28049', '48201', '42003', '32031', '36005'];
    const spotlights = spotlightFips
      .map((f) => index.byFips.get(f))
      .filter((r): r is CountyScorecardRecord => Boolean(r))
      .map((r) => ({
        county_fips: r.county_fips,
        county_name: r.county_name,
        state_abbr: r.state_abbr,
        population: r.population,
        poor_bridges: r.poor_bridges,
        severe_housing_cost_burden_pct: r.severe_housing_cost_burden_pct,
        permits_2025_total_units: r.permits_2025_total_units,
      }));

    return NextResponse.json(
      {
        zeroPiiVerified: true,
        totalCountiesIndexed: index.byFips.size,
        spotlights,
      },
      { headers: { 'Cache-Control': 'public, max-age=3600' } }
    );
  } catch (err) {
    console.error('[/api/county-scorecard] error:', err);
    return NextResponse.json({ error: 'Failed to load county civic scorecard' }, { status: 500 });
  }
}
