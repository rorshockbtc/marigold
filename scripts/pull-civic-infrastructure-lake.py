#!/usr/bin/env python3
"""
Pulls 3 keyless, Zero-PII 2025 federal/public civic infrastructure datasets onto
5-digit `county_fips` join keys and outputs CSVs into `public/datasets/civic/`:

  1. us_county_bridges_infrastructure_2025.csv
     - FHWA 2025 National Bridge Inventory (all 50 states + DC + PR)
  2. us_county_housing_economy_2025.csv
     - County Health Rankings 2025 (UWPHI / Census ACS / BLS / EPA / NCES)
     - U.S. Census 2024 & 2025 Annual County Building Permits Survey (co2025a.txt / co2024a.txt)
  3. us_county_federal_spending_2025.csv
     - USAspending.gov API v2 FY2024 & FY2025 county obligations, grants, and contracts

All raw inputs are SHA-256 hashed and summary stats are saved to
`/tmp/marigold_public_lake_cache/infrastructure_highlights.json` for manifest registration.
"""

import concurrent.futures
import csv
import hashlib
import io
import json
import os
import statistics
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CIVIC_DIR = ROOT / "public" / "datasets" / "civic"
CACHE_DIR = Path("/tmp/marigold_public_lake_cache")
CACHE_DIR.mkdir(parents=True, exist_ok=True)

# Reference county names & state abbreviations from existing verified US County Atlas
ATLAS_CSV = CIVIC_DIR / "us_county_election_admin_cvap_2024.csv"

STATE_ABBRS = [
    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
    "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
    "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
    "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
    "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
    "WY", "PR",
]

STATE_FIPS_TO_ABBR = {
    "01": "AL", "02": "AK", "04": "AZ", "05": "AR", "06": "CA",
    "08": "CO", "09": "CT", "10": "DE", "11": "DC", "12": "FL",
    "13": "GA", "15": "HI", "16": "ID", "17": "IL", "18": "IN",
    "19": "IA", "20": "KS", "21": "KY", "22": "LA", "23": "ME",
    "24": "MD", "25": "MA", "26": "MI", "27": "MN", "28": "MS",
    "29": "MO", "30": "MT", "31": "NE", "32": "NV", "33": "NH",
    "34": "NJ", "35": "NM", "36": "NY", "37": "NC", "38": "ND",
    "39": "OH", "40": "OK", "41": "OR", "42": "PA", "44": "RI",
    "45": "SC", "46": "SD", "47": "TN", "48": "TX", "49": "UT",
    "50": "VT", "51": "VA", "53": "WA", "54": "WV", "55": "WI",
    "56": "WY", "72": "PR",
}


def curl_get(url: str, timeout: int = 45) -> bytes:
    return subprocess.check_output(
        ["curl", "-sSL", "--fail", "--max-time", str(timeout), url],
        stderr=subprocess.DEVNULL,
    )


def curl_post_json(url: str, payload: dict, timeout: int = 60) -> bytes:
    return subprocess.check_output(
        [
            "curl", "-sSL", "--fail", "--max-time", str(timeout),
            "-X", "POST",
            "-H", "Content-Type: application/json",
            "-H", "User-Agent: MarigoldCivicLake/1.0",
            "-d", json.dumps(payload),
            url,
        ],
        stderr=subprocess.DEVNULL,
    )


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def safe_float(val):
    if val is None:
        return None
    s = str(val).strip()
    if not s or s.upper() in ("NA", "N/A", "NULL", "NONE", "-"):
        return None
    try:
        return float(s)
    except ValueError:
        return None


def safe_int(val):
    f = safe_float(val)
    return int(round(f)) if f is not None else None


def load_county_ref() -> dict:
    ref = {}
    if ATLAS_CSV.exists():
        with ATLAS_CSV.open("r", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                fips = str(row.get("county_fips", "")).strip().zfill(5)
                if len(fips) == 5 and fips.isdigit():
                    ref[fips] = (
                        row.get("state_abbr", "").strip() or STATE_FIPS_TO_ABBR.get(fips[:2], ""),
                        row.get("county_name", "").strip(),
                    )
    return ref


# ---------------------------------------------------------------------------
# 1. FHWA 2025 NATIONAL BRIDGE INVENTORY (NBI)
# ---------------------------------------------------------------------------
def fetch_nbi_state(st: str):
    url = f"https://www.fhwa.dot.gov/bridge/nbi/2025/delimited/{st}25.txt"
    raw = curl_get(url, timeout=60)
    return st, raw


def build_bridges_dataset(county_ref: dict) -> dict:
    print("[1/3] Fetching FHWA 2025 National Bridge Inventory (52 jurisdictions)...")
    agg = defaultdict(lambda: {
        "total": 0, "good": 0, "fair": 0, "poor": 0,
        "poor_adt": 0, "total_adt": 0, "years": [], "over_50": 0,
    })
    state_hashes = {}

    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        futs = {ex.submit(fetch_nbi_state, st): st for st in STATE_ABBRS}
        for fut in concurrent.futures.as_completed(futs):
            st = futs[fut]
            try:
                _, raw = fut.result()
                state_hashes[st] = sha256_bytes(raw)
                text = raw.decode("latin1", errors="replace")
                reader = csv.DictReader(io.StringIO(text))
                for row in reader:
                    st_code = str(row.get("STATE_CODE_001", "")).strip().zfill(2)
                    cty_code = str(row.get("COUNTY_CODE_003", "")).strip().zfill(3)
                    if not (st_code.isdigit() and cty_code.isdigit()) or cty_code == "000":
                        continue
                    fips = st_code + cty_code
                    rec = agg[fips]
                    rec["total"] += 1

                    cond = str(row.get("BRIDGE_CONDITION", "")).strip().upper()
                    adt = safe_int(row.get("ADT_029")) or 0
                    if adt < 0:
                        adt = 0
                    rec["total_adt"] += adt

                    if cond == "G":
                        rec["good"] += 1
                    elif cond == "F":
                        rec["fair"] += 1
                    elif cond == "P":
                        rec["poor"] += 1
                        rec["poor_adt"] += adt

                    yr = safe_int(row.get("YEAR_BUILT_027"))
                    if yr and 1800 <= yr <= 2025:
                        rec["years"].append(yr)
                        if 2025 - yr >= 50:
                            rec["over_50"] += 1
            except Exception as e:
                print(f"  WARN FHWA {st}: {e}", file=sys.stderr)

    # Combined deterministic digest across all 52 state files
    combined_hash = hashlib.sha256(
        "\n".join(f"{k}:{v}" for k, v in sorted(state_hashes.items())).encode()
    ).hexdigest()

    out_path = CIVIC_DIR / "us_county_bridges_infrastructure_2025.csv"
    fieldnames = [
        "county_fips", "state_abbr", "county_name",
        "total_bridges", "good_bridges", "fair_bridges", "poor_bridges",
        "poor_bridge_pct", "poor_bridge_daily_traffic", "total_bridge_daily_traffic",
        "median_bridge_year_built", "avg_bridge_age_years", "bridges_over_50_years",
        "bridges_over_50_pct",
    ]

    total_bridges = 0
    total_poor = 0
    total_poor_adt = 0
    rows_out = []

    for fips in sorted(agg.keys()):
        r = agg[fips]
        st_abbr, cty_name = county_ref.get(fips, (STATE_FIPS_TO_ABBR.get(fips[:2], ""), f"County {fips}"))
        if not st_abbr:
            continue
        tot = r["total"]
        poor = r["poor"]
        poor_pct = round((poor / tot) * 100.0, 2) if tot > 0 else 0.0
        yrs = r["years"]
        med_yr = int(round(statistics.median(yrs))) if yrs else ""
        avg_age = round(sum(2025 - y for y in yrs) / len(yrs), 1) if yrs else ""
        over50_pct = round((r["over_50"] / tot) * 100.0, 2) if tot > 0 else 0.0

        total_bridges += tot
        total_poor += poor
        total_poor_adt += r["poor_adt"]

        rows_out.append({
            "county_fips": fips,
            "state_abbr": st_abbr,
            "county_name": cty_name,
            "total_bridges": tot,
            "good_bridges": r["good"],
            "fair_bridges": r["fair"],
            "poor_bridges": poor,
            "poor_bridge_pct": poor_pct,
            "poor_bridge_daily_traffic": r["poor_adt"],
            "total_bridge_daily_traffic": r["total_adt"],
            "median_bridge_year_built": med_yr,
            "avg_bridge_age_years": avg_age,
            "bridges_over_50_years": r["over_50"],
            "bridges_over_50_pct": over50_pct,
        })

    with out_path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows_out)

    top_poor_adt = sorted(rows_out, key=lambda x: x["poor_bridge_daily_traffic"], reverse=True)[:5]
    top_poor_cnt = sorted(rows_out, key=lambda x: x["poor_bridges"], reverse=True)[:5]
    print(f"  [OK] {out_path.name}: {len(rows_out)} counties | {total_bridges:,} bridges | {total_poor:,} poor ({round(total_poor/max(1,total_bridges)*100,2)}%) | {total_poor_adt:,} daily crossings on poor bridges")
    return {
        "sha256": combined_hash,
        "statesLoaded": len(state_hashes),
        "counties": len(rows_out),
        "totalBridges": total_bridges,
        "totalPoorBridges": total_poor,
        "poorPct": round(total_poor / max(1, total_bridges) * 100, 2),
        "totalPoorDailyTraffic": total_poor_adt,
        "topPoorTraffic": [(x["county_name"], x["state_abbr"], x["poor_bridges"], x["poor_bridge_daily_traffic"]) for x in top_poor_adt],
        "topPoorCount": [(x["county_name"], x["state_abbr"], x["poor_bridges"], x["poor_bridge_pct"]) for x in top_poor_cnt],
    }


# ---------------------------------------------------------------------------
# 2. HOUSING, ECONOMY & BUILDING PERMITS 2025 (CHR 2025 + Census BPS 2024/2025)
# ---------------------------------------------------------------------------
def parse_bps_csv(raw_bytes: bytes) -> dict:
    text = raw_bytes.decode("latin1", errors="replace")
    lines = text.splitlines()
    # Skip 2 header rows + blank line
    out = {}
    for line in lines[2:]:
        if not line.strip():
            continue
        parts = [p.strip() for p in line.split(",")]
        if len(parts) < 18:
            continue
        st_fips = parts[1].zfill(2)
        cty_fips = parts[2].zfill(3)
        if not (st_fips.isdigit() and cty_fips.isdigit()):
            continue
        fips = st_fips + cty_fips
        # Units: 1-unit (idx 7), 2-unit (idx 10), 3-4 unit (idx 13), 5+ unit (idx 16)
        # Value ($): idx 8, 11, 14, 17
        u1 = safe_int(parts[7]) or 0
        u2 = safe_int(parts[10]) or 0
        u34 = safe_int(parts[13]) or 0
        u5 = safe_int(parts[16]) or 0
        v1 = safe_float(parts[8]) or 0.0
        v2 = safe_float(parts[11]) or 0.0
        v34 = safe_float(parts[14]) or 0.0
        v5 = safe_float(parts[17]) or 0.0
        total_units = u1 + u2 + u34 + u5
        multi_units = u2 + u34 + u5
        val_m = round((v1 + v2 + v34 + v5) / 1_000_000.0, 2)
        out[fips] = {
            "total_units": total_units,
            "single_family": u1,
            "multi_family": multi_units,
            "valuation_m": val_m,
            "name": parts[5],
        }
    return out


def build_housing_economy_dataset(county_ref: dict) -> dict:
    print("[2/3] Fetching County Health Rankings 2025 + Census Building Permits (2024 & 2025)...")
    chr_url = "https://www.countyhealthrankings.org/sites/default/files/media/document/analytic_data2025.csv"
    bps25_url = "https://www2.census.gov/econ/bps/County/co2025a.txt"
    bps24_url = "https://www2.census.gov/econ/bps/County/co2024a.txt"

    chr_raw = curl_get(chr_url, timeout=90)
    bps25_raw = curl_get(bps25_url, timeout=45)
    bps24_raw = curl_get(bps24_url, timeout=45)

    chr_sha = sha256_bytes(chr_raw)
    bps25_sha = sha256_bytes(bps25_raw)
    bps24_sha = sha256_bytes(bps24_raw)

    bps25 = parse_bps_csv(bps25_raw)
    bps24 = parse_bps_csv(bps24_raw)

    # Parse CHR 2025 (row 0 = human labels, row 1 = variable codes, row 2+ = data)
    text = chr_raw.decode("utf-8", errors="replace")
    reader = csv.reader(io.StringIO(text))
    _labels = next(reader)
    codes = next(reader)
    idx = {c: i for i, c in enumerate(codes)}

    def get_col(row, code):
        i = idx.get(code)
        return row[i] if (i is not None and i < len(row)) else ""

    rows_out = []
    seen_fips = set()

    for row in reader:
        if len(row) < 5:
            continue
        fips = str(get_col(row, "fipscode")).strip().zfill(5)
        cty_code = str(get_col(row, "countycode")).strip().zfill(3)
        if not (len(fips) == 5 and fips.isdigit()) or cty_code == "000":
            continue
        seen_fips.add(fips)

        st_abbr = str(get_col(row, "state")).strip() or county_ref.get(fips, ("", ""))[0]
        cty_name = str(get_col(row, "county")).strip() or county_ref.get(fips, ("", f"County {fips}"))[1]
        if fips in county_ref and county_ref[fips][1]:
            cty_name = county_ref[fips][1]

        def pct(code):
            v = safe_float(get_col(row, code))
            if v is None:
                return ""
            return round(v * 100.0, 2) if v <= 1.0 else round(v, 2)

        def num(code, ndigits=2):
            v = safe_float(get_col(row, code))
            return round(v, ndigits) if v is not None else ""

        p25 = bps25.get(fips, {})
        p24 = bps24.get(fips, {})
        u25 = p25.get("total_units", 0)
        u24 = p24.get("total_units", 0)
        yoy = round(((u25 - u24) / u24) * 100.0, 2) if u24 >= 10 else ""

        rows_out.append({
            "county_fips": fips,
            "state_abbr": st_abbr,
            "county_name": cty_name,
            "median_household_income": safe_int(get_col(row, "v063_rawvalue")) or "",
            "severe_housing_cost_burden_pct": pct("v154_rawvalue"),
            "severe_housing_problems_pct": pct("v136_rawvalue"),
            "homeownership_pct": pct("v153_rawvalue"),
            "broadband_access_pct": pct("v166_rawvalue"),
            "child_care_cost_burden_pct": pct("v171_rawvalue"),
            "child_poverty_pct": pct("v024_rawvalue"),
            "unemployment_pct": pct("v023_rawvalue"),
            "school_funding_adequacy_usd": safe_int(get_col(row, "v169_rawvalue")) if safe_float(get_col(row, "v169_rawvalue")) is not None else "",
            "air_pollution_pm25": num("v125_rawvalue", 2),
            "permits_2025_total_units": u25,
            "permits_2025_single_family": p25.get("single_family", 0),
            "permits_2025_multi_family": p25.get("multi_family", 0),
            "permits_2025_valuation_m": p25.get("valuation_m", 0.0),
            "permits_2024_total_units": u24,
            "permits_yoy_change_pct": yoy,
        })

    rows_out.sort(key=lambda x: x["county_fips"])
    out_path = CIVIC_DIR / "us_county_housing_economy_2025.csv"
    fieldnames = list(rows_out[0].keys())
    with out_path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows_out)

    total_permits_25 = sum(r["permits_2025_total_units"] for r in rows_out)
    total_val_b = round(sum(r["permits_2025_valuation_m"] for r in rows_out) / 1000.0, 2)
    top_burden = sorted(
        [r for r in rows_out if isinstance(r["severe_housing_cost_burden_pct"], (int, float))],
        key=lambda x: x["severe_housing_cost_burden_pct"],
        reverse=True,
    )[:5]
    top_permits = sorted(rows_out, key=lambda x: x["permits_2025_total_units"], reverse=True)[:5]
    print(f"  [OK] {out_path.name}: {len(rows_out)} counties | {total_permits_25:,} new housing units permitted in 2025 (${total_val_b}B)")
    return {
        "chrSha256": chr_sha,
        "bps25Sha256": bps25_sha,
        "bps24Sha256": bps24_sha,
        "counties": len(rows_out),
        "totalPermits2025": total_permits_25,
        "totalPermitsValuationBillions": total_val_b,
        "topHousingBurden": [(x["county_name"], x["state_abbr"], x["severe_housing_cost_burden_pct"], x["median_household_income"]) for x in top_burden],
        "topPermits2025": [(x["county_name"], x["state_abbr"], x["permits_2025_total_units"], x["permits_2025_valuation_m"]) for x in top_permits],
    }


# ---------------------------------------------------------------------------
# 3. USASPENDING.GOV FY2024 & FY2025 FEDERAL OBLIGATIONS BY COUNTY
# ---------------------------------------------------------------------------
def build_federal_spending_dataset(county_ref: dict) -> dict:
    print("[3/3] Fetching USAspending.gov FY2024 & FY2025 County Federal Spending (Total, Grants, Contracts)...")
    url = "https://api.usaspending.gov/api/v2/search/spending_by_geography/"

    queries = {
        "fy25_all": {
            "scope": "place_of_performance",
            "geo_layer": "county",
            "filters": {"time_period": [{"start_date": "2024-10-01", "end_date": "2025-09-30"}]},
        },
        "fy24_all": {
            "scope": "place_of_performance",
            "geo_layer": "county",
            "filters": {"time_period": [{"start_date": "2023-10-01", "end_date": "2024-09-30"}]},
        },
        "fy25_grants": {
            "scope": "place_of_performance",
            "geo_layer": "county",
            "filters": {
                "time_period": [{"start_date": "2024-10-01", "end_date": "2025-09-30"}],
                "award_type_codes": ["02", "03", "04", "05"],
            },
        },
        "fy25_contracts": {
            "scope": "place_of_performance",
            "geo_layer": "county",
            "filters": {
                "time_period": [{"start_date": "2024-10-01", "end_date": "2025-09-30"}],
                "award_type_codes": ["A", "B", "C", "D"],
            },
        },
    }

    raw_blobs = {}
    parsed = {}
    for key, payload in queries.items():
        raw = curl_post_json(url, payload, timeout=90)
        raw_blobs[key] = sha256_bytes(raw)
        data = json.loads(raw.decode("utf-8"))
        by_fips = {}
        for item in data.get("results", []):
            code = str(item.get("shape_code", "")).strip().zfill(5)
            if len(code) == 5 and code.isdigit():
                by_fips[code] = item
        parsed[key] = by_fips

    combined_sha = hashlib.sha256(
        "\n".join(f"{k}:{v}" for k, v in sorted(raw_blobs.items())).encode()
    ).hexdigest()

    all_fips = sorted(set(parsed["fy25_all"].keys()) | set(parsed["fy24_all"].keys()))
    rows_out = []
    tot_fy25 = 0.0
    tot_grants = 0.0
    tot_contracts = 0.0

    for fips in all_fips:
        a25 = parsed["fy25_all"].get(fips, {})
        a24 = parsed["fy24_all"].get(fips, {})
        g25 = parsed["fy25_grants"].get(fips, {})
        c25 = parsed["fy25_contracts"].get(fips, {})

        st_abbr, cty_name = county_ref.get(
            fips,
            (STATE_FIPS_TO_ABBR.get(fips[:2], ""), a25.get("display_name") or a24.get("display_name") or f"County {fips}"),
        )
        if not st_abbr:
            continue

        amt25 = float(a25.get("aggregated_amount") or 0.0)
        amt24 = float(a24.get("aggregated_amount") or 0.0)
        grants25 = float(g25.get("aggregated_amount") or 0.0)
        contracts25 = float(c25.get("aggregated_amount") or 0.0)
        pop = safe_int(a25.get("population") or a24.get("population")) or 0
        per_cap = round(amt25 / pop, 2) if pop > 0 else 0.0
        yoy = round(((amt25 - amt24) / abs(amt24)) * 100.0, 2) if abs(amt24) >= 1_000_000 else ""
        grants_share = round((grants25 / amt25) * 100.0, 2) if amt25 > 0 else 0.0
        contracts_share = round((contracts25 / amt25) * 100.0, 2) if amt25 > 0 else 0.0

        tot_fy25 += amt25
        tot_grants += grants25
        tot_contracts += contracts25

        rows_out.append({
            "county_fips": fips,
            "state_abbr": st_abbr,
            "county_name": cty_name,
            "population": pop,
            "fy2025_total_obligations_m": round(amt25 / 1_000_000.0, 2),
            "fy2025_per_capita": per_cap,
            "fy2025_grants_m": round(grants25 / 1_000_000.0, 2),
            "fy2025_contracts_m": round(contracts25 / 1_000_000.0, 2),
            "fy2024_total_obligations_m": round(amt24 / 1_000_000.0, 2),
            "yoy_spending_change_pct": yoy,
            "grants_share_pct": grants_share,
            "contracts_share_pct": contracts_share,
        })

    out_path = CIVIC_DIR / "us_county_federal_spending_2025.csv"
    fieldnames = list(rows_out[0].keys())
    with out_path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows_out)

    top_total = sorted(rows_out, key=lambda x: x["fy2025_total_obligations_m"], reverse=True)[:5]
    top_pc = sorted(
        [r for r in rows_out if r["population"] >= 50000],
        key=lambda x: x["fy2025_per_capita"],
        reverse=True,
    )[:5]
    print(f"  [OK] {out_path.name}: {len(rows_out)} counties | FY2025 total ${tot_fy25/1e9:,.1f}B (Grants ${tot_grants/1e9:,.1f}B, Contracts ${tot_contracts/1e9:,.1f}B)")
    return {
        "sha256": combined_sha,
        "rawHashes": raw_blobs,
        "counties": len(rows_out),
        "fy2025TotalBillions": round(tot_fy25 / 1e9, 2),
        "fy2025GrantsBillions": round(tot_grants / 1e9, 2),
        "fy2025ContractsBillions": round(tot_contracts / 1e9, 2),
        "topTotalObligations": [(x["county_name"], x["state_abbr"], x["fy2025_total_obligations_m"]) for x in top_total],
        "topPerCapita50kPlus": [(x["county_name"], x["state_abbr"], x["fy2025_per_capita"], x["fy2025_total_obligations_m"]) for x in top_pc],
    }


def main():
    county_ref = load_county_ref()
    print(f"Loaded {len(county_ref)} county FIPS reference labels from {ATLAS_CSV.name}")

    bridges = build_bridges_dataset(county_ref)
    housing = build_housing_economy_dataset(county_ref)
    spending = build_federal_spending_dataset(county_ref)

    highlights = {
        "bridges": bridges,
        "housing": housing,
        "spending": spending,
    }
    hl_path = CACHE_DIR / "infrastructure_highlights.json"
    hl_path.write_text(json.dumps(highlights, indent=2) + "\n", encoding="utf-8")
    print(f"\nSaved verified highlights to {hl_path}")
    print(json.dumps(highlights, indent=2))


if __name__ == "__main__":
    main()
