import { cn } from "../cn";

/**
 * Tesorero.ai mark (preliminary geometric concept): a "T" whose cap ends in a diagonal cut,
 * with an emerald panel folding away from it, like a page turning. Brand colours: Intelligence
 * #52E5AA and Emerald #238A65 (Midnight #101D19 behind it on dark surfaces).
 * The geometry is exported so the favicon and Open Graph images stay identical.
 */
export const LOGO_MARK = {
  viewBox: "36 50 392 390",
  t: "M38 52H422L345 140H270V350L178 437V140H38Z",
  panel: "M302 180L426 60V200L302 320Z",
  mint: "#52E5AA",
  emerald: "#238A65",
  midnight: "#101D19",
} as const;

export function LogoMark({ className }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox={LOGO_MARK.viewBox} className={cn("h-8 w-8", className)} aria-hidden="true">
      <path d={LOGO_MARK.t} fill={LOGO_MARK.mint} />
      <path d={LOGO_MARK.panel} fill={LOGO_MARK.emerald} />
    </svg>
  );
}

/** Mark + "tesorero.ai" wordmark. `inverted` for dark surfaces. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span
        className={cn("text-xl font-bold tracking-[-0.03em]", inverted ? "text-white" : "text-[#101D19]")}
        aria-hidden="true"
      >
        tesorero<span className={inverted ? "text-[#52E5AA]" : "text-[#238A65]"}>.ai</span>
      </span>
      <span className="sr-only">Tesorero.ai</span>
    </span>
  );
}
