"use client";

import React, { useEffect, useRef } from 'react';

interface MarigoldAtlasCanvasProps {
  paused: boolean;
}

/**
 * Living Botanical Cartographic Canvas for Marigold (❁).
 * Renders archival topographic contour lines paired with a delicate,
 * breathing golden-angle Marigold petal rosette on the right horizon.
 * Automatically pauses offscreen and collapses cleanly when `paused` is true.
 */
export const MarigoldAtlasCanvas: React.FC<MarigoldAtlasCanvasProps> = ({ paused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const inViewRef = useRef(true);
  const pointerRef = useRef({ x: 0.72, y: 0.48 });

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    let rafId = 0;

    const drawFrame = (w: number, h: number) => {
      ctx.clearRect(0, 0, w, h);

      // 1. Archival topographic elevation contours across the warm alabaster stage
      const contourCount = 12;
      for (let i = 0; i < contourCount; i++) {
        const baseY = (h / (contourCount + 1)) * (i + 1);
        ctx.beginPath();
        const isAmber = i === 3 || i === 7 || i === 10;
        const isSage = i === 5;
        ctx.strokeStyle = isAmber
          ? 'rgba(180, 83, 9, 0.17)'
          : isSage
          ? 'rgba(45, 90, 61, 0.13)'
          : 'rgba(17, 24, 39, 0.055)';
        ctx.lineWidth = isAmber ? 1.35 : 1;

        for (let x = 0; x <= w; x += 16) {
          const nx = x / Math.max(w, 1);
          const ny = baseY / Math.max(h, 1);
          const dist = Math.hypot(nx - pointerRef.current.x, ny - pointerRef.current.y);
          const pull = Math.exp(-dist * 4.2) * 20;
          const y =
            baseY +
            Math.sin(nx * 4.8 + phase * 0.65 + i * 0.62) * 16 +
            Math.cos(nx * 2.6 - phase * 0.4 + i * 0.35) * 10 -
            pull;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 2. Botanical Marigold Phyllotaxis Rosette on right horizon (copperplate engraving aesthetic)
      const cx = w > 768 ? w * 0.84 : w * 0.88;
      const cy = h * 0.42;
      const baseRadius = Math.min(w, h) * (w > 768 ? 0.34 : 0.28);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(phase * 0.05);

      // Subtle herbarium leaf arcs at base of rosette (linking Marigold to Pipes leaf motif)
      ctx.strokeStyle = 'rgba(45, 90, 61, 0.16)';
      ctx.lineWidth = 1.2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(
          side * baseRadius * 0.56,
          baseRadius * 0.72,
          baseRadius * 0.42,
          baseRadius * 0.14,
          side * 0.45,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // Outer 16 marigold petals (fine amber botanical lines)
      for (let p = 0; p < 16; p++) {
        const angle = (p / 16) * Math.PI * 2;
        const breathe = 1 + Math.sin(phase * 1.1 + p * 0.8) * 0.025;
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(
          baseRadius * 0.52 * breathe,
          0,
          baseRadius * 0.36 * breathe,
          baseRadius * 0.13,
          0,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = p % 2 === 0 ? 'rgba(180, 83, 9, 0.16)' : 'rgba(217, 119, 6, 0.11)';
        ctx.lineWidth = p % 2 === 0 ? 1.25 : 0.9;
        ctx.stroke();
        ctx.restore();
      }

      // Inner 8 focal petals + central data hub rings
      for (let p = 0; p < 8; p++) {
        const angle = (p / 8) * Math.PI * 2 + Math.PI / 8;
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(baseRadius * 0.25, 0, baseRadius * 0.18, baseRadius * 0.075, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.22)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      }

      // Central hub compass ring
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 0.11, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.restore();
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(rect.width, rect.height);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pausedRef.current) return;
      const rect = parent.getBoundingClientRect();
      pointerRef.current = {
        x: (e.clientX - rect.left) / Math.max(rect.width, 1),
        y: (e.clientY - rect.top) / Math.max(rect.height, 1),
      };
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(parent);

    const tick = () => {
      if (!pausedRef.current && inViewRef.current) {
        phase += 0.0075;
        const rect = parent.getBoundingClientRect();
        drawFrame(rect.width, rect.height);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize);
    parent.addEventListener('pointermove', onPointerMove);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      parent.removeEventListener('pointermove', onPointerMove);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
