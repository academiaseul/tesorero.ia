"use client";

import { useEffect, useRef } from "react";

/**
 * Decorative particle "ledger stream": thousands of mint and white specks flowing in a
 * soft diagonal band, like figures settling into order. Pure canvas, no dependencies.
 * Interactive: the band leans toward the pointer (parallax), specks scatter away from
 * the cursor and spring back, and a click sends a ripple through the field.
 * Respects prefers-reduced-motion (one still frame, no interaction) and pauses offscreen.
 */
type P = {
  u: number; off: number; size: number; alpha: number; tw: number; hue: 0 | 1 | 2;
  dx: number; dy: number; vx: number; vy: number;
};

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
          dx: 0, dy: 0, vx: 0, vy: 0,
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

    // Pointer state, in canvas coordinates. `px/py` is the eased parallax in [-1, 1].
    const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999, inside: false, px: 0, py: 0, tx: 0, ty: 0 };
    const ripples: { x: number; y: number; t0: number }[] = [];

    function frame(t: number) {
      const time = t / 1000;
      ctx!.clearRect(0, 0, w, h);
      const bandWidth = Math.max(90, h * 0.2);

      // Ease pointer + parallax so movement feels weighty, not twitchy.
      mouse.px += (mouse.tx - mouse.px) * 0.05;
      mouse.py += (mouse.ty - mouse.py) * 0.05;
      if (mouse.inside) {
        mouse.sx = mouse.sx < -1000 ? mouse.x : mouse.sx + (mouse.x - mouse.sx) * 0.25;
        mouse.sy = mouse.sy < -1000 ? mouse.y : mouse.sy + (mouse.y - mouse.sy) * 0.25;
      }
      const R = Math.max(110, Math.min(w, h) * 0.18);
      const R2 = R * R;
      while (ripples.length && time - ripples[0].t0 > 1.6) ripples.shift();

      // Soft glow under the cursor.
      if (mouse.inside) {
        const g = ctx!.createRadialGradient(mouse.sx, mouse.sy, 0, mouse.sx, mouse.sy, R * 1.6);
        g.addColorStop(0, "rgba(88,228,170,0.10)");
        g.addColorStop(1, "rgba(88,228,170,0)");
        ctx!.fillStyle = g;
        ctx!.fillRect(mouse.sx - R * 1.6, mouse.sy - R * 1.6, R * 3.2, R * 3.2);
      }

      for (const p of particles) {
        // Band runs from lower-left to upper-right with two slow waves riding on it.
        const x = p.u * w;
        const base = h * (0.92 - p.u * 0.78);
        const wave = Math.sin(p.u * 5.2 + time * 0.25) * h * 0.06 + Math.sin(p.u * 11 - time * 0.4) * h * 0.02;
        const spread = bandWidth * (0.55 + 0.45 * Math.sin(p.u * 3.1 + time * 0.15));
        const y = base + wave + p.off * spread;
        const drift = (time * 6 * (0.3 + p.alpha)) % 20;
        // Bigger specks feel closer, so they move more with the pointer.
        const depth = 0.4 + p.size * 0.35;
        const bx = x + drift + mouse.px * 26 * depth;
        const by = y - drift * 0.5 + mouse.py * 18 * depth;

        // Scatter away from the cursor, with a slight swirl.
        if (mouse.inside) {
          const ex = bx + p.dx - mouse.sx, ey = by + p.dy - mouse.sy;
          const d2 = ex * ex + ey * ey;
          if (d2 < R2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = (1 - d / R) ** 2 * 2.2;
            p.vx += (ex / d) * f - (ey / d) * f * 0.35;
            p.vy += (ey / d) * f + (ex / d) * f * 0.35;
          }
        }
        // Click ripples: an expanding ring that kicks specks outward as it passes.
        for (const r of ripples) {
          const age = time - r.t0;
          const ex = bx - r.x, ey = by - r.y;
          const d = Math.sqrt(ex * ex + ey * ey) || 1;
          const ring = age * 520;
          const band = Math.abs(d - ring);
          if (band < 40) {
            const f = (1 - band / 40) * (1 - age / 1.6) * 3.5;
            p.vx += (ex / d) * f;
            p.vy += (ey / d) * f;
          }
        }
        // Spring back home.
        p.vx = (p.vx - p.dx * 0.03) * 0.88;
        p.vy = (p.vy - p.dy * 0.03) * 0.88;
        p.dx += p.vx;
        p.dy += p.vy;

        const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + p.tw);
        // Displaced specks glow a little brighter.
        const boost = Math.min(0.5, (Math.abs(p.dx) + Math.abs(p.dy)) / 60);
        ctx!.fillStyle = `rgba(${COLORS[p.hue]},${Math.min(1, p.alpha * tw * (p.hue === 2 ? 0.7 : 1) + boost).toFixed(3)})`;
        ctx!.fillRect(bx + p.dx, by + p.dy, p.size, p.size);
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

    // The canvas sits behind the hero content, so listen on the window and map into it.
    function onMove(e: PointerEvent) {
      const r = canvas!.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      mouse.inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      mouse.x = x;
      mouse.y = y;
      if (mouse.inside) {
        mouse.tx = (x / r.width - 0.5) * 2;
        mouse.ty = (y / r.height - 0.5) * 2;
      } else {
        mouse.tx = mouse.ty = 0;
      }
    }
    function onLeave() {
      mouse.inside = false;
      mouse.sx = mouse.sy = -9999;
      mouse.tx = mouse.ty = 0;
    }
    function onDown(e: PointerEvent) {
      const r = canvas!.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      ripples.push({ x, y, t0: performance.now() / 1000 });
      if (ripples.length > 4) ripples.shift();
    }
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
