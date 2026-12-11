import { cn } from "../cn";

/**
 * Original Tesorero.ai mark: a geometric "T" built from a cap bar and an offset stem,
 * with a mint step that reads as a rising ledger line.
 */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  const ink = inverted ? "#ffffff" : "#102820";
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden="true">
      <rect x="3" y="4" width="26" height="7" rx="1.5" fill={ink} />
      <path d="M12.5 11h7v15.5a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5z" fill={ink} />
      <path d="M19.5 15h5.5a1.5 1.5 0 0 1 1.5 1.5V19h-7z" fill="#58E4AA" />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark inverted={inverted} />
      <span className={cn("text-xl font-semibold tracking-tight", inverted ? "text-white" : "text-forest-900")}>
        tesorero<span className="text-mint-500">.ai</span>
      </span>
      <span className="sr-only">Tesorero.ai</span>
    </span>
  );
}
