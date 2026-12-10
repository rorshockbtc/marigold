"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";

type LensId = "bridges" | "permits" | "spending";

interface Lens {
  label: string;
  unit: string;
  values: Record<string, number>;
}

interface VisualsPayload {
  lenses: Record<LensId, Lens>;
  totals: { counties: number };
  names?: Record<string, string>;
}

interface CountyShape {
  id: string;
  d: string;
}

const LENS_TABS: Array<{ id: LensId; short: string; source: string }> = [
  { id: "bridges", short: "Bridges", source: "FHWA National Bridge Inventory 2025" },
  { id: "permits", short: "New homes", source: "Census Building Permits 2025" },
  { id: "spending", short: "Federal $", source: "USAspending FY2025" },
];

const RAMPS: Record<LensId, string[]> = {
  bridges: ["#F3EFE9", "#F8D9A8", "#F2B25C", "#D97706", "#B45309"],
  permits: ["#F3EFE9", "#F8D9A8", "#F2B25C", "#D97706", "#B45309"],
  spending: ["#EEF2EC", "#C9D8C9", "#8FB096", "#4F7F5C", "#2D5A3D"],
};
const MISSING = "#EDE8DF";

function quantileBreaks(values: number[], steps: number): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  const breaks: number[] = [];
  for (let i = 1; i < steps; i++) {
    breaks.push(sorted[Math.min(sorted.length - 1, Math.floor((i / steps) * sorted.length))]);
  }
  return breaks;
}

function bucketOf(v: number, breaks: number[]): number {
  let i = 0;
  while (i < breaks.length && v >= breaks[i]) i++;
  return i;
}

function formatValue(lens: LensId, v: number | undefined): string {
  if (v === undefined) return "No data";
  if (lens === "bridges") return `${v.toFixed(1)}% of bridges rated poor`;
  if (lens === "permits") return `${v.toFixed(1)} new homes per 1,000 residents`;
  return `$${Math.round(v).toLocaleString()} federal dollars per resident`;
}

function formatLegend(lens: LensId, v: number): string {
  if (lens === "bridges") return `${v.toFixed(0)}%`;
  if (lens === "permits") return `${v.toFixed(0)}`;
  return `$${Math.round(v / 1000)}k`;
}

export function HeroCountyMap({ paused }: { paused: boolean }) {
  const router = useRouter();
  const [visuals, setVisuals] = useState<VisualsPayload | null>(null);
  const [shapes, setShapes] = useState<CountyShape[]>([]);
  const [stateMesh, setStateMesh] = useState<string>("");
  const [failed, setFailed] = useState(false);
  const [lens, setLens] = useState<LensId>("bridges");
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPicked, setUserPicked] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/datasets/home/home-visuals.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error("visuals")))),
      fetch("/datasets/home/us-counties-albers-10m.json").then((r) =>
        r.ok ? r.json() : Promise.reject(new Error("topology"))
      ),
    ])
      .then(([v, topo]: [VisualsPayload, Topology]) => {
        if (cancelled) return;
        const path = geoPath();
        const counties = feature(topo, topo.objects.counties as GeometryCollection);
        const out: CountyShape[] = [];
        for (const f of counties.features) {
          const d = path(f);
          if (d) out.push({ id: String(f.id).padStart(5, "0"), d });
        }
        const states = mesh(topo, topo.objects.states as GeometryCollection, (a, b) => a !== b);
        setShapes(out);
        setStateMesh(path(states) || "");
        setVisuals(v);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const autoCycle = !paused && !reducedMotion && !userPicked && !hover && visuals !== null;
  useEffect(() => {
    if (!autoCycle) return;
    const t = window.setInterval(() => {
      setLens((cur) => {
        const idx = LENS_TABS.findIndex((l) => l.id === cur);
        return LENS_TABS[(idx + 1) % LENS_TABS.length].id;
      });
    }, 6000);
    return () => window.clearInterval(t);
  }, [autoCycle]);

  const active = visuals?.lenses[lens];
  const breaks = useMemo(
    () => (active ? quantileBreaks(Object.values(active.values), 5) : []),
    [active]
  );
  const legendValues = useMemo(() => {
    if (!active) return { min: 0, max: 0 };
    const vals = Object.values(active.values);
    return { min: Math.min(...vals), max: Math.max(...vals) };
  }, [active]);

  const fills = useMemo(() => {
    const map: Record<string, string> = {};
    if (!active) return map;
    const ramp = RAMPS[lens];
    for (const s of shapes) {
      const v = active.values[s.id];
      map[s.id] = v === undefined ? MISSING : ramp[bucketOf(v, breaks)];
    }
    return map;
  }, [active, breaks, lens, shapes]);

  const hoverInfo = useMemo(() => {
    if (!hover || !visuals) return null;
    return { id: hover.id, value: visuals.lenses[lens].values[hover.id] };
  }, [hover, visuals, lens]);

  const handleMove = (e: React.PointerEvent<SVGPathElement>, id: string) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHover({ id, x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const lensMeta = LENS_TABS.find((l) => l.id === lens)!;
  const ramp = RAMPS[lens];
  const countyCount = visuals?.totals.counties ?? 3100;

  return (
    <figure className="space-y-4" aria-label="Interactive map of U.S. counties">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Map lens" className="inline-flex rounded-full border border-[#E5DEC9] bg-white/90 p-1">
          {LENS_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={lens === t.id}
              onClick={() => {
                setLens(t.id);
                setUserPicked(true);
              }}
              className={`min-h-[40px] px-4 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                lens === t.id ? "bg-[#111827] text-[#FAF8F5]" : "text-[#4B5563] hover:text-[#111827]"
              }`}
            >
              {t.short}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#6B7280]">Hover a county · click for its page</p>
      </div>

      <div className="rounded-[20px] border border-[#E5DEC9] bg-white p-3 sm:p-4 shadow-[0_1px_2px_rgba(17,24,39,0.04),0_24px_48px_-28px_rgba(17,24,39,0.25)]">
      <div
        ref={wrapRef}
        className="relative w-full aspect-[975/610] overflow-hidden rounded-xl bg-[#FCFBF8]"
        onPointerLeave={() => setHover(null)}
      >
        {!visuals && !failed && (
          <div className="absolute inset-0 bg-[#F3EFE9] flex items-center justify-center text-sm text-[#6B7280]">
            Drawing {countyCount.toLocaleString()} counties…
          </div>
        )}
        {failed && (
          <div className="absolute inset-0 bg-[#F3EFE9] flex items-center justify-center text-sm text-[#6B7280] px-6 text-center">
            The county map could not load. Try the county lookup below instead.
          </div>
        )}
        {visuals && (
          <svg viewBox="0 0 975 610" className="w-full h-full" role="img" aria-label={`${active?.label} by U.S. county`}>
            <g>
              {shapes.map((s) => (
                <path
                  key={s.id}
                  d={s.d}
                  fill={fills[s.id]}
                  stroke={hover?.id === s.id ? "#111827" : "none"}
                  strokeWidth={hover?.id === s.id ? 1.2 : 0}
                  className="cursor-pointer motion-safe:transition-[fill] motion-safe:duration-700"
                  onPointerMove={(e) => handleMove(e, s.id)}
                  onClick={() => router.push(`/county?fips=${s.id}`)}
                />
              ))}
            </g>
            <path d={stateMesh} fill="none" stroke="#FAF8F5" strokeWidth={0.75} pointerEvents="none" />
          </svg>
        )}
        {hover && hoverInfo && (
          <div
            className="pointer-events-none absolute z-10 max-w-[240px] rounded-xl bg-[#111827] text-[#FAF8F5] px-3.5 py-2.5 text-xs shadow-lg"
            style={{
              left: Math.min(hover.x + 14, (wrapRef.current?.clientWidth ?? 600) - 250),
              top: Math.max(hover.y - 56, 8),
            }}
          >
            <p className="font-semibold text-sm">{visuals?.names?.[hoverInfo.id] ?? `FIPS ${hoverInfo.id}`}</p>
            <p className="text-[#E5DEC9] mt-0.5 leading-snug">{formatValue(lens, hoverInfo.value)}</p>
            <p className="text-[#F8D9A8] mt-1">Click for the full scorecard</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3 px-1 pt-3">
        <figcaption className="mg-plate" aria-live="polite">
          <b>Plate I</b> · {active?.label ?? "Loading county data…"}
          <span className="block text-xs font-sans text-[#9CA3AF] mt-0.5">
            {countyCount.toLocaleString()} counties · {lensMeta.source}
          </span>
        </figcaption>
        <div className="flex items-center gap-2 text-xs text-[#4B5563]">
          <span className="tabular-nums">{breaks.length ? `≤ ${formatLegend(lens, breaks[0])}` : formatLegend(lens, legendValues.min)}</span>
          <div className="flex h-2.5 rounded-full overflow-hidden" aria-hidden="true">
            {ramp.map((c) => (
              <span key={c} className="w-7 h-full" style={{ backgroundColor: c }} />
            ))}
          </div>
          <span className="tabular-nums">{breaks.length ? `≥ ${formatLegend(lens, breaks[breaks.length - 1])}` : formatLegend(lens, legendValues.max)}</span>
        </div>
      </div>
      </div>
    </figure>
  );
}
