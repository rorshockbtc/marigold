"use client";

import { useEffect, useState } from "react";

export interface TopEntry {
  fips: string;
  name: string;
  state: string;
  value: number;
}

export interface HomeVisuals {
  totals: {
    counties: number;
    bridges: number;
    poorBridges: number;
    poorBridgeDailyTraffic: number;
    permitsUnits: number;
    permitsValuationB: number;
    federalTotalT: number;
    contractsB: number;
    grantsB: number;
  };
  top: {
    bridgeTraffic: TopEntry[];
    permitsPer1k: TopEntry[];
    spendingPerCapita: TopEntry[];
    housingBurden: TopEntry[];
  };
}

let cache: HomeVisuals | null = null;
let inflight: Promise<HomeVisuals | null> | null = null;

function load(): Promise<HomeVisuals | null> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch("/datasets/home/home-visuals.json")
      .then((r) => (r.ok ? (r.json() as Promise<HomeVisuals>) : null))
      .then((v) => {
        cache = v;
        return v;
      })
      .catch(() => null);
  }
  return inflight;
}

/** Shared, cached loader for the precomputed homepage numbers and top-county lists. */
export function useHomeVisuals(): HomeVisuals | null {
  const [data, setData] = useState<HomeVisuals | null>(cache);
  useEffect(() => {
    let cancelled = false;
    load().then((v) => {
      if (!cancelled && v) setData(v);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return data;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}
