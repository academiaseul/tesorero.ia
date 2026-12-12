import { Logo } from "@tesorero/ui";
import { FYR_CONTACT } from "@/lib/fyr";

/**
 * FyR's official logo, once FyR supplies the file: put it in /public/brand/ and set it here.
 * Until then FyR is shown as a plain typographic name (not a recreation of their logo).
 */
const FYR_LOGO: { src: string; width: number; height: number } | null = null;

/** "FyR Consultores y Auditores" set in type, sized by the parent's font size. */
export function FyrWordmark({ inverted = false, className = "" }: { inverted?: boolean; className?: string }) {
  if (FYR_LOGO) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small static brand file, no optimisation needed
      <img src={FYR_LOGO.src} width={FYR_LOGO.width} height={FYR_LOGO.height} alt={FYR_CONTACT.name}
        className={`h-[1.6em] w-auto ${className}`} />
    );
  }
  return (
    <span className={`inline-flex items-center gap-[0.45em] ${className}`}>
      <span aria-hidden className={`text-[1.3em] font-bold leading-none tracking-[-0.02em] ${inverted ? "text-white" : "text-forest-900"}`}>
        FyR
      </span>
      <span aria-hidden className={`border-l pl-[0.5em] text-[0.5em] font-semibold uppercase leading-[1.2] tracking-[0.16em] ${
        inverted ? "border-white/30 text-white/70" : "border-forest-900/25 text-ink-muted"}`}>
        Consultores<br />y Auditores
      </span>
      <span className="sr-only">{FYR_CONTACT.name}</span>
    </span>
  );
}

/** Partnership lockup: tesorero.ai × FyR Consultores y Auditores. */
export function CoBrand({ inverted = false, className = "" }: { inverted?: boolean; className?: string }) {
  return (
    // Wraps onto two lines on very narrow phones instead of widening the page.
    <span className={`inline-flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4 ${className}`}>
      <span className="inline-flex items-center gap-3 sm:gap-4">
        <Logo inverted={inverted} />
        <span aria-hidden className={`text-lg font-light ${inverted ? "text-white/45" : "text-ink-subtle"}`}>×</span>
      </span>
      <FyrWordmark inverted={inverted} className="text-xl" />
    </span>
  );
}
