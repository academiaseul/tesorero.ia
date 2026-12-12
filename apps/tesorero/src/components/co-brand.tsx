import { Logo } from "@tesorero/ui";
import { FYR_CONTACT } from "@/lib/fyr";

/**
 * FyR Consultores y Auditores logo, redrawn as a vector from the artwork FyR shared (navy "F"
 * frame with a teal "R"). Replace with FyR's official vector file if they send one.
 * On dark surfaces the navy parts turn white so the logo stays legible; the teal stays.
 */
export const FYR_MARK = {
  viewBox: "78 63 354 376",
  frame: "M80 65H430L390 128H143V437H80Z",
  r: "M193 175H390V350H350L425 437H338L258 350V437H193V292H330V238H193Z",
  navy: "#2A374B",
  teal: "#2490AA",
} as const;

export function FyrMark({ inverted = false, className = "h-8 w-8" }: { inverted?: boolean; className?: string }) {
  return (
    <svg viewBox={FYR_MARK.viewBox} className={className} aria-hidden="true">
      <path d={FYR_MARK.frame} fill={inverted ? "#FFFFFF" : FYR_MARK.navy} />
      <path d={FYR_MARK.r} fill={FYR_MARK.teal} />
    </svg>
  );
}

/** FyR mark + "Consultores & Auditores", sized by the parent's font size. */
export function FyrLogo({ inverted = false, className = "" }: { inverted?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.35em] ${className}`}>
      <FyrMark inverted={inverted} className="h-[1.75em] w-[1.65em] shrink-0" />
      <span aria-hidden className={`text-[0.78em] font-normal leading-[1.05] tracking-[-0.005em] ${inverted ? "text-white" : "text-[#2A374B]"}`}>
        Consultores<br />&amp; Auditores
      </span>
      <span className="sr-only">{FYR_CONTACT.name}</span>
    </span>
  );
}

/** @deprecated Use FyrLogo. Kept so older imports keep working. */
export const FyrWordmark = FyrLogo;

/** Partnership lockup: tesorero.ai × FyR Consultores & Auditores. */
export function CoBrand({ inverted = false, className = "" }: { inverted?: boolean; className?: string }) {
  return (
    // Wraps onto two lines on very narrow phones instead of widening the page.
    <span className={`inline-flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4 ${className}`}>
      <span className="inline-flex items-center gap-3 sm:gap-4">
        <Logo inverted={inverted} />
        <span aria-hidden className={`text-lg font-light ${inverted ? "text-white/45" : "text-ink-subtle"}`}>×</span>
      </span>
      <FyrLogo inverted={inverted} className="text-xl" />
    </span>
  );
}
