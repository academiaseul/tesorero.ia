"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/**
 * Hero call-to-action pill.
 * - Magnetic: the pill leans toward the pointer, the round icon leans further.
 * - Hover: mint floods out from the icon to fill the pill; the arrow slides out and back in.
 * - Press: a small squeeze. Keyboard focus gets the same fill as hover.
 * Reduced motion: no magnetic pull and no slide, only the colour change.
 */
export function MagneticPill({ href, label, icon = "right" }: { href: string; label: string; icon?: "right" | "up-right" }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const dot = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const d = dot.current;
    if (!el || !d) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return; // touch: no magnet

    let raf = 0;
    const PULL = 36; // px around the pill where the magnet already works
    const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };

    const render = () => {
      cur.x += (target.x - cur.x) * 0.18;
      cur.y += (target.y - cur.y) * 0.18;
      el.style.transform = `translate3d(${cur.x * 0.22}px, ${cur.y * 0.3}px, 0)`;
      d.style.transform = `translate3d(${cur.x * 0.2}px, ${cur.y * 0.25}px, 0)`;
      if (Math.abs(target.x - cur.x) > 0.1 || Math.abs(target.y - cur.y) > 0.1) raf = requestAnimationFrame(render);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(render); };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const inside = e.clientX > r.left - PULL && e.clientX < r.right + PULL &&
        e.clientY > r.top - PULL && e.clientY < r.bottom + PULL;
      target.x = inside ? e.clientX - (r.left + r.width / 2) : 0;
      target.y = inside ? e.clientY - (r.top + r.height / 2) : 0;
      kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const Icon = icon === "up-right" ? ArrowUpRight : ArrowRight;
  const out = icon === "up-right"
    ? "group-hover:translate-x-5 group-hover:-translate-y-5 group-focus-visible:translate-x-5 group-focus-visible:-translate-y-5"
    : "group-hover:translate-x-6 group-focus-visible:translate-x-6";
  const enter = icon === "up-right"
    ? "-translate-x-5 translate-y-5 group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0"
    : "-translate-x-6 group-hover:translate-x-0 group-focus-visible:translate-x-0";

  return (
    <Link
      ref={ref}
      href={href}
      className="group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full border border-white/70 py-2 pl-6 pr-2 text-base text-white outline-none transition-[border-color,color,scale] duration-300 will-change-transform hover:border-mint-400 hover:text-forest-950 focus-visible:border-mint-400 focus-visible:text-forest-950 focus-visible:ring-2 focus-visible:ring-mint-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050b09] active:scale-[0.97]"
    >
      {/* Mint flood: a circle that sits behind the icon and grows to fill the pill. */}
      <span
        aria-hidden
        className="pointer-events-none absolute right-2 top-1/2 h-10 w-10 -translate-y-1/2 scale-0 rounded-full bg-mint-500 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[20] group-focus-visible:scale-[20]"
      />
      <span className="relative z-10">{label}</span>
      <span
        ref={dot}
        className="relative z-10 grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-mint-500 text-forest-950 transition-colors duration-300 group-hover:bg-forest-950 group-hover:text-mint-400 group-focus-visible:bg-forest-950 group-focus-visible:text-mint-400"
      >
        <Icon aria-hidden className={`col-start-1 row-start-1 h-4 w-4 transition-transform duration-300 motion-reduce:transition-none ${out}`} />
        <Icon aria-hidden className={`col-start-1 row-start-1 h-4 w-4 transition-transform duration-300 motion-reduce:transition-none ${enter}`} />
      </span>
    </Link>
  );
}
