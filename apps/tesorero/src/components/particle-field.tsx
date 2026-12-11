"use client";

import { useEffect, useRef } from "react";

/**
 * Decorative particle "ledger stream": thousands of mint and white specks flowing in a
 * soft diagonal band, like figures settling into order. Pure canvas, no dependencies.
 * Respects prefers-reduced-motion (renders one still frame) and pauses offscreen.
 */
type P = { u: number; off: number; size: number; alpha: number; tw: number; hue: 0 | 1 | 2 };

export function ParticleField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
    let particles: P[] = [];

    const gauss = () => {
      let u = 0, v = 0;
      while (u === 0) u = Math.random();
      while (v === 0) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };

    function build() {
      const n = Math.round(Math.min(16000, (w * h) / 55));
      particles = Array.from({ length: n }, () => {
        const r = Math.random();
        return {
          u: Math.random() * 1.15 - 0.05,
          off: gauss() * (0.35 + Math.random() * 0.65),
          size: Math.random() < 0.94 ? 0.5 + Math.random() * 0.9 : 1.4 + Math.random() * 1.4,
          alpha: 0.3 + Math.random() * 0.7,
          tw: Math.random() * Math.PI * 2,
          hue: r < 0.72 ? 0 : r < 0.92 ? 1 : 2,
        };
      });
    }

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas!.clientWidth;
      h = canvas!.clientHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    // mint, pale mint, white
    const COLORS = ["88,228,170", "166,242,210", "255,255,255"];

    function frame(t: number) {
      const time = t / 1000;
      ctx!.clearRect(0, 0, w, h);
      const bandWidth = Math.max(90, h * 0.2);
      for (const p of particles) {
        // Band runs from lower-left to upper-right with two slow waves riding on it.
        const x = p.u * w;
        const base = h * (0.92 - p.u * 0.78);
        const wave = Math.sin(p.u * 5.2 + time * 0.25) * h * 0.06 + Math.sin(p.u * 11 - time * 0.4) * h * 0.02;
        const spread = bandWidth * (0.55 + 0.45 * Math.sin(p.u * 3.1 + time * 0.15));
        const y = base + wave + p.off * spread;
        const drift = (time * 6 * (0.3 + p.alpha)) % 20;
        const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + p.tw);
        ctx!.fillStyle = `rgba(${COLORS[p.hue]},${(p.alpha * tw * (p.hue === 2 ? 0.7 : 1)).toFixed(3)})`;
        ctx!.fillRect(x + drift, y - drift * 0.5, p.size, p.size);
      }
    }

    function loop(t: number) {
      if (visible) frame(t);
      raf = requestAnimationFrame(loop);
    }

    resize();
    if (reduce) frame(0);
    else raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) frame(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
