#!/usr/bin/env node
// Builds the lightweight JSON that powers the homepage county map, proof strip, and mini charts.
// Run: npm run build:home-visuals
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const civic = path.join(root, "public/datasets/civic");
const outDir = path.join(root, "public/datasets/home");
fs.mkdirSync(outDir, { recursive: true });

function parseCsv(file) {
  const text = fs.readFileSync(path.join(civic, file), "utf8");
  const lines = text.split("\n").map((l) => l.replace(/\r$/, "")).filter(Boolean);
  const header = lines[0].split(",");
  return lines.slice(1).map((line) => {
    // county names never contain commas in these files; guard anyway
    const cells = line.split(",");
    const row = {};
    header.forEach((h, i) => (row[h] = cells[i]));
    return row;
  });
}

const num = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const r2 = (n) => Math.round(n * 100) / 100;

const bridges = parseCsv("us_county_bridges_infrastructure_2025.csv");
const housing = parseCsv("us_county_housing_economy_2025.csv");
const spending = parseCsv("us_county_federal_spending_2025.csv");

const pop = {};
const names = {};
for (const r of spending) {
  pop[r.county_fips] = num(r.population);
  names[r.county_fips] = { name: r.county_name, state: r.state_abbr };
}
for (const r of [...bridges, ...housing]) {
  if (!names[r.county_fips]) names[r.county_fips] = { name: r.county_name, state: r.state_abbr };
}

const lenses = {
  bridges: { label: "Share of bridges rated poor", unit: "%", values: {} },
  permits: { label: "New homes permitted per 1,000 residents (2025)", unit: "per 1k", values: {} },
  spending: { label: "Federal dollars per resident (FY2025)", unit: "$", values: {} },
};

for (const r of bridges) {
  const v = num(r.poor_bridge_pct);
  if (v !== null && num(r.total_bridges) > 0) lenses.bridges.values[r.county_fips] = r2(v);
}
const permitsPer1k = {};
for (const r of housing) {
  const units = num(r.permits_2025_total_units);
  const p = pop[r.county_fips];
  if (units !== null && p && p > 0) {
    permitsPer1k[r.county_fips] = r2((units / p) * 1000);
    lenses.permits.values[r.county_fips] = permitsPer1k[r.county_fips];
  }
}
for (const r of spending) {
  const v = num(r.fy2025_per_capita);
  if (v !== null) lenses.spending.values[r.county_fips] = Math.round(v);
}

const sum = (rows, k) => rows.reduce((a, r) => a + (num(r[k]) || 0), 0);

const totals = {
  counties: Object.keys(names).length,
  bridges: sum(bridges, "total_bridges"),
  poorBridges: sum(bridges, "poor_bridges"),
  poorBridgeDailyTraffic: sum(bridges, "poor_bridge_daily_traffic"),
  permitsUnits: sum(housing, "permits_2025_total_units"),
  permitsValuationB: r2(sum(housing, "permits_2025_valuation_m") / 1000),
  federalTotalT: r2(sum(spending, "fy2025_total_obligations_m") / 1_000_000),
  contractsB: r2(sum(spending, "fy2025_contracts_m") / 1000),
  grantsB: r2(sum(spending, "fy2025_grants_m") / 1000),
};

const topN = (entries, n = 10) =>
  entries
    .filter((e) => e.value !== null && Number.isFinite(e.value))
    .sort((a, b) => b.value - a.value)
    .slice(0, n)
    .map((e) => ({ fips: e.fips, name: e.name, state: e.state, value: r2(e.value) }));

const label = (fips) => ({
  name: (names[fips]?.name || fips).replace(/ (County|Parish|Borough|Census Area|Municipio)$/, ""),
  state: names[fips]?.state || "",
});
const big = (fips) => (pop[fips] || 0) >= 50000;

const top = {
  bridgeTraffic: topN(
    bridges.map((r) => ({ fips: r.county_fips, ...label(r.county_fips), value: num(r.poor_bridge_daily_traffic) }))
  ),
  permitsPer1k: topN(
    Object.entries(permitsPer1k)
      .filter(([f]) => big(f))
      .map(([f, v]) => ({ fips: f, ...label(f), value: v }))
  ),
  spendingPerCapita: topN(
    spending
      .filter((r) => big(r.county_fips))
      .map((r) => ({ fips: r.county_fips, ...label(r.county_fips), value: num(r.fy2025_per_capita) }))
  ),
  housingBurden: topN(
    housing
      .filter((r) => big(r.county_fips))
      .map((r) => ({ fips: r.county_fips, ...label(r.county_fips), value: num(r.severe_housing_cost_burden_pct) }))
  ),
};

const out = {
  generatedAt: new Date().toISOString(),
  sources: ["FHWA National Bridge Inventory 2025", "Census Building Permits Survey 2025 + County Health Rankings 2025", "USAspending.gov FY2024–FY2025"],
  lenses,
  totals,
  top,
  names: Object.fromEntries(
    Object.keys(names).map((f) => [f, `${label(f).name}, ${label(f).state}`])
  ),
};

fs.writeFileSync(path.join(outDir, "home-visuals.json"), JSON.stringify(out));
fs.copyFileSync(
  path.join(root, "node_modules/us-atlas/counties-albers-10m.json"),
  path.join(outDir, "us-counties-albers-10m.json")
);

const size = (f) => (fs.statSync(path.join(outDir, f)).size / 1024).toFixed(0) + " KB";
console.log("home-visuals.json", size("home-visuals.json"));
console.log("us-counties-albers-10m.json", size("us-counties-albers-10m.json"));
console.log(
  "lens counts:",
  Object.fromEntries(Object.entries(lenses).map(([k, v]) => [k, Object.keys(v.values).length]))
);
console.log("totals:", totals);
