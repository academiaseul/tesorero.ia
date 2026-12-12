"use client";

import { useEffect, useRef } from "react";
import { landKind } from "./dot-globe-land";

/**
 * Decorative dotted globe in the same mint/white speck language as the hero's ParticleField:
 * continents in mint specks over a faint ocean, Chile highlighted. Santiago glows and pulses; arcs travel from it out to the world ("Hecho en Chile,
 * pensado para el mundo"). Interactive: it leans toward the pointer, can be dragged to spin
 * (with inertia), and specks near the cursor scatter and spring back.
 * Pure canvas, no dependencies; coarse hand-simplified outlines (dot-globe-land.ts). Respects prefers-reduced-motion (one still
 * frame, no interaction) and pauses offscreen. Decorative only: aria-hidden.
 */

const DEG = Math.PI / 180;
const HOME = { lat: -33.45, lon: -70.66 }; // Santiago
// Illustrative destinations only (no claim of operations there).
const DESTINATIONS = [
  { lat: -12.05, lon: -77.04 },
  { lat: 4.71, lon: -74.07 },
  { lat: 19.43, lon: -99.13 },
  { lat: 25.76, lon: -80.19 },
  { lat: -23.55, lon: -46.63 },
  { lat: -34.6, lon: -58.38 },
  { lat: 40.42, lon: -3.7 },
  { lat: 37.77, lon: -122.42 },
];

type Dot = {
  cl: number; sl: number; co: number; so: number; size: number; alpha: number; tw: number; hue: 0 | 1 | 2;
  kind: 0 | 1 | 2; dx: number; dy: number; vx: number; vy: number;
};
type V3 = [number, number, number];

const COLORS = ["88,228,170", "166,242,210", "255,255,255"]; // mint, pale mint, white

function unit(lat: number, lon: number): V3 {
  return [Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.sin(lon * DEG)];
}

/** Great-circle path from a to b, lifted above the surface in the middle. */
function arcPath(a: V3, b: V3, steps = 56): V3[] {
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  const s = Math.sin(omega) || 1;
  const lift = 0.06 + omega * 0.16;
  const out: V3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const k1 = Math.sin((1 - t) * omega) / s, k2 = Math.sin(t * omega) / s;
    const r = 1 + Math.sin(Math.PI * t) * lift;
    out.push([(a[0] * k1 + b[0] * k2) * r, (a[1] * k1 + b[1] * k2) * r, (a[2] * k1 + b[2] * k2) * r]);
  }
  return out;
}

export function DotGlobe({ className, label = "SANTIAGO · CHILE" }: { className?: string; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
    let dots: Dot[] = [];

    const home = unit(HOME.lat, HOME.lon);
    const arcs = DESTINATIONS.map((d) => ({ path: arcPath(home, unit(d.lat, d.lon)), end: unit(d.lat, d.lon) }));

    // Evenly spread specks (Fibonacci sphere, ~2° apart), classified once as ocean, land or Chile.
    function build() {
      const n = 10000;
      const golden = Math.PI * (3 - Math.sqrt(5));
      dots = Array.from({ length: n }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / n;
        const lat = Math.asin(y);
        const lon = (i * golden) % (Math.PI * 2);
        const lonDeg = lon / DEG > 180 ? lon / DEG - 360 : lon / DEG;
        const r = Math.random();
        const kind = landKind(lonDeg, lat / DEG);
        return {
          cl: Math.cos(lat), sl: Math.sin(lat), co: Math.cos(lon), so: Math.sin(lon),
          size: kind === 2 ? 1.7 : kind === 1 ? (Math.random() < 0.88 ? 1.1 + Math.random() * 0.6 : 1.9 + Math.random() * 0.6) : 0.9,
          alpha: 0.5 + Math.random() * 0.5,
          tw: Math.random() * Math.PI * 2,
          hue: r < 0.72 ? 0 : r < 0.92 ? 1 : 2,
          kind, dx: 0, dy: 0, vx: 0, vy: 0,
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
    }

    // Spin so Santiago faces the viewer (longitude + spin = 90°), tilted to show the south.
    const baseSpin = (90 - HOME.lon) * DEG;
    const baseTilt = HOME.lat * 0.55 * DEG;
    const view = { spin: 0, tilt: 0, vSpin: 0, dragging: false, lastX: 0, lastY: 0 };
    const mouse = { x: -9999, y: -9999, inside: false, px: 0, py: 0, tx: 0, ty: 0 };

    function frame(t: number) {
      const time = t / 1000;
      ctx!.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      const R = Math.min(w, h) * 0.4;

      mouse.px += (mouse.tx - mouse.px) * 0.05;
      mouse.py += (mouse.ty - mouse.py) * 0.05;
      if (!view.dragging) {
        view.spin += view.vSpin;
        view.vSpin *= 0.95;
        // Ease back toward home when idle, with a slow breathing sway.
        const sway = reduce ? 0 : Math.sin(time * 0.12) * 0.35;
        view.spin += (sway - view.spin) * 0.012;
      }
      const spin = baseSpin + view.spin + mouse.px * 0.25;
      const tilt = Math.max(-1.1, Math.min(0.6, baseTilt + view.tilt + mouse.py * 0.18));
      const cs = Math.cos(spin), ss = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt);

      const project = (v: V3) => {
        // Rotate around Y by spin, then around X by tilt; viewer looks down -z.
        const x = v[0] * cs - v[2] * ss;
        const z0 = v[0] * ss + v[2] * cs;
        const y = v[1] * ct - z0 * st;
        const z = v[1] * st + z0 * ct;
        return { x: cx + x * R, y: cy - y * R, z };
      };

      // Atmosphere and rim.
      const atm = ctx!.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.35);
      atm.addColorStop(0, "rgba(88,228,170,0.07)");
      atm.addColorStop(0.75, "rgba(88,228,170,0.035)");
      atm.addColorStop(1, "rgba(88,228,170,0)");
      ctx!.fillStyle = atm;
      ctx!.fillRect(cx - R * 1.4, cy - R * 1.4, R * 2.8, R * 2.8);
      ctx!.beginPath();
      ctx!.arc(cx, cy, R, 0, Math.PI * 2);
      ctx!.strokeStyle = "rgba(166,242,210,0.10)";
      ctx!.lineWidth = 1;
      ctx!.stroke();

      const RR = Math.max(60, R * 0.28), RR2 = RR * RR;
      for (const d of dots) {
        // Rotated longitude via angle addition (cheap: no trig per speck).
        const cosL = d.co * cs - d.so * ss;
        const sinL = d.so * cs + d.co * ss;
        const x = d.cl * cosL, z0 = d.cl * sinL;
        const y = d.sl * ct - z0 * st;
        const z = d.sl * st + z0 * ct;
        const bx = cx + x * R, by = cy - y * R;

        if (mouse.inside && z > 0) {
          const ex = bx + d.dx - mouse.x, ey = by + d.dy - mouse.y;
          const d2 = ex * ex + ey * ey;
          if (d2 < RR2 && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const f = (1 - dist / RR) ** 2 * 1.8;
            d.vx += (ex / dist) * f;
            d.vy += (ey / dist) * f;
          }
        }
        d.vx = (d.vx - d.dx * 0.04) * 0.86;
        d.vy = (d.vy - d.dy * 0.04) * 0.86;
        d.dx += d.vx;
        d.dy += d.vy;

        // Ocean: a faint grid that only shows the sphere's front. Land: bright in front, a glassy
        // echo behind. Chile: always the brightest.
        if (d.kind === 0 && z <= 0) continue;
        const tw = reduce ? 1 : 0.6 + 0.4 * Math.sin(time * 1.4 + d.tw);
        const boost = z > 0 ? Math.min(0.5, (Math.abs(d.dx) + Math.abs(d.dy)) / 50) : 0;
        let a: number, color: string;
        if (d.kind === 0) {
          a = 0.05 + 0.13 * z + boost;
          color = COLORS[1];
        } else if (d.kind === 2) {
          a = z > 0 ? 0.75 + 0.25 * tw : 0.08 * (1 + z);
          color = "214,255,236";
        } else {
          const depth = z > 0 ? 0.3 + 0.7 * z : 0.07 * (1 + z);
          a = d.alpha * tw * depth * (d.hue === 2 ? 0.8 : 1) + boost;
          color = COLORS[d.hue];
        }
        if (a < 0.02) continue;
        ctx!.fillStyle = `rgba(${color},${Math.min(1, a).toFixed(3)})`;
        const s = z > 0 ? d.size : d.size * 0.8;
        ctx!.fillRect(bx + d.dx, by + d.dy, s, s);
      }

      // Arcs: a comet travels from Santiago to each destination, staggered.
      arcs.forEach((arc, i) => {
        const pts = arc.path.map(project);
        const cycle = 3.6;
        const p = reduce ? 1 : (((time + i * 0.9) % cycle) / cycle) * 1.5; // 0..1.5 (rest at the end)
        const headIdx = Math.min(pts.length - 1, Math.floor(Math.min(1, p) * (pts.length - 1)));
        const tailIdx = Math.max(0, Math.floor((Math.min(1, p) - 0.45) * (pts.length - 1)));
        ctx!.lineWidth = 1.2;
        for (let k = tailIdx; k < headIdx; k++) {
          const a0 = pts[k], a1 = pts[k + 1];
          if (a0.z < 0.05 || a1.z < 0.05) continue;
          const along = (k - tailIdx) / Math.max(1, headIdx - tailIdx);
          const fade = reduce ? 0.35 : along * (p > 1 ? Math.max(0, 1 - (p - 1) * 2.2) : 1);
          ctx!.strokeStyle = `rgba(88,228,170,${(0.75 * fade * Math.min(1, 0.4 + a0.z)).toFixed(3)})`;
          ctx!.beginPath();
          ctx!.moveTo(a0.x, a0.y);
          ctx!.lineTo(a1.x, a1.y);
          ctx!.stroke();
        }
        const head = pts[headIdx];
        if (head.z > 0 && p <= 1 && !reduce) {
          ctx!.fillStyle = "rgba(255,255,255,0.95)";
          ctx!.beginPath();
          ctx!.arc(head.x, head.y, 1.8, 0, Math.PI * 2);
          ctx!.fill();
        }
        const end = project(arc.end);
        if (end.z > 0) {
          const arrived = p > 1 ? Math.max(0, 1 - (p - 1) * 2) : 0;
          ctx!.fillStyle = `rgba(166,242,210,${(0.35 + 0.6 * arrived).toFixed(3)})`;
          ctx!.beginPath();
          ctx!.arc(end.x, end.y, 1.6 + arrived * 1.6, 0, Math.PI * 2);
          ctx!.fill();
        }
      });

      // Santiago: core, pulsing rings and a label.
      const s = project(home);
      if (s.z > 0) {
        for (let k = 0; k < 2; k++) {
          const ph = reduce ? 0.4 : ((time * 0.6 + k * 0.5) % 1);
          ctx!.strokeStyle = `rgba(88,228,170,${(0.6 * (1 - ph)).toFixed(3)})`;
          ctx!.lineWidth = 1.2;
          ctx!.beginPath();
          ctx!.arc(s.x, s.y, 4 + ph * 22, 0, Math.PI * 2);
          ctx!.stroke();
        }
        const g = ctx!.createRadialGradient(s.x, s.y, 0, s.x, s.y, 14);
        g.addColorStop(0, "rgba(88,228,170,0.9)");
        g.addColorStop(1, "rgba(88,228,170,0)");
        ctx!.fillStyle = g;
        ctx!.fillRect(s.x - 14, s.y - 14, 28, 28);
        ctx!.fillStyle = "#ffffff";
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, 2.6, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx!.fillStyle = "rgba(166,242,210,0.9)";
        ctx!.textBaseline = "middle";
        const lx = s.x + 14, ly = s.y + 18;
        ctx!.strokeStyle = "rgba(166,242,210,0.45)";
        ctx!.beginPath();
        ctx!.moveTo(s.x + 3, s.y + 3);
        ctx!.lineTo(lx - 3, ly);
        ctx!.stroke();
        ctx!.fillText(label, lx, ly);
      }
    }

    function loop(t: number) {
      if (visible) frame(t);
      raf = requestAnimationFrame(loop);
    }

    build();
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

    function local(e: PointerEvent) {
      const r = canvas!.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, r };
    }
    function onMove(e: PointerEvent) {
      const { x, y, r } = local(e);
      mouse.inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      mouse.x = x;
      mouse.y = y;
      if (mouse.inside) {
        mouse.tx = (x / r.width - 0.5) * 2;
        mouse.ty = (y / r.height - 0.5) * 2;
      } else {
        mouse.tx = mouse.ty = 0;
      }
      if (view.dragging) {
        const dx = e.clientX - view.lastX, dy = e.clientY - view.lastY;
        view.lastX = e.clientX;
        view.lastY = e.clientY;
        view.spin += dx * 0.006;
        view.vSpin = dx * 0.006;
        view.tilt = Math.max(-0.8, Math.min(0.8, view.tilt - dy * 0.004));
      }
    }
    function onDown(e: PointerEvent) {
      view.dragging = true;
      view.lastX = e.clientX;
      view.lastY = e.clientY;
      canvas!.setPointerCapture?.(e.pointerId);
    }
    function onUp() {
      view.dragging = false;
    }
    function onLeave() {
      mouse.inside = false;
      mouse.tx = mouse.ty = 0;
    }
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [label]);

  return <canvas ref={ref} aria-hidden="true" className={className} style={{ touchAction: "pan-y" }} />;
}
