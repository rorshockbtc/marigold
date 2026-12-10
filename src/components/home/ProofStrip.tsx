"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { useHomeVisuals, usePrefersReducedMotion } from "./useHomeVisuals";

function CountUp({
  value,
  format,
  paused,
}: {
  value: number;
  format: (n: number) => string;
  paused: boolean;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);
  const instant = paused || reduced;

  useEffect(() => {
    if (!inView) return;
    if (instant) {
      setShown(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(v),
    });
    return () => controls.stop();
  }, [inView, instant, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {format(instant || !inView ? value : shown)}
    </span>
  );
}

export function ProofStrip({ paused }: { paused: boolean }) {
  const data = useHomeVisuals();
  const t = data?.totals;

  const items = [
    {
      value: t?.counties ?? 3231,
      format: (n: number) => Math.round(n).toLocaleString(),
      label: "U.S. counties joined across 8 federal datasets",
    },
    {
      value: t?.bridges ?? 624167,
      format: (n: number) => Math.round(n).toLocaleString(),
      label: "bridges inspected and mapped by county",
    },
    {
      value: (t?.poorBridgeDailyTraffic ?? 163818109) / 1_000_000,
      format: (n: number) => `${n.toFixed(1)}M`,
      label: "daily crossings over bridges rated poor",
    },
    {
      value: t?.federalTotalT ?? 4.07,
      format: (n: number) => `$${n.toFixed(2)}T`,
      label: "in federal obligations followed to the county",
    },
    {
      value: 0,
      format: () => "0 bytes",
      label: "of your private files ever uploaded",
    },
  ];

  return (
    <section aria-label="Marigold by the numbers" className="border-b border-[#E5DEC9] bg-[#FAF8F5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-14 sm:py-16">
        <dl className="grid grid-cols-2 lg:grid-cols-5 gap-y-10 divide-x-0 lg:divide-x divide-[#E5DEC9]">
          {items.map((item, i) => (
            <div key={item.label} className={`px-0 lg:px-6 ${i === 0 ? "lg:pl-0" : ""} ${i === items.length - 1 ? "lg:pr-0" : ""} space-y-2`}>
              <dt className="sr-only">{item.label}</dt>
              <dd className="font-serif font-normal text-[2.1rem] sm:text-[2.6rem] tracking-[-0.02em] text-[#111827]">
                {i === items.length - 1 ? (
                  <span className="text-[#2D5A3D] tabular-nums">0 bytes</span>
                ) : (
                  <CountUp value={item.value} format={item.format} paused={paused} />
                )}
              </dd>
              <p className="text-sm text-[#4B5563] leading-snug max-w-[200px]" aria-hidden="true">
                {item.label}
              </p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
