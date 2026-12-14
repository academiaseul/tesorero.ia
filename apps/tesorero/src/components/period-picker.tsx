import Link from "next/link";
import { cn, periodLabel, previousPeriod } from "@tesorero/ui";

export function lastPeriods(current: string, n: number) {
  const out = [current];
  while (out.length < n) out.push(previousPeriod(out[out.length - 1]));
  return out;
}

export function PeriodPicker({ current, selected, base, n = 6, extra = "" }: {
  current: string; selected: string; base: string; n?: number; extra?: string;
}) {
  return (
    <nav aria-label="Período" className="flex gap-1 overflow-x-auto">
      {lastPeriods(current, n).map((p) => (
        <Link key={p} href={`${base}?periodo=${p}${extra}`} aria-current={p === selected ? "true" : undefined}
          className={cn("whitespace-nowrap rounded-lg border px-3 py-1.5 text-sm",
            p === selected ? "border-forest-900 bg-forest-900 text-white" : "border-line bg-white text-ink-muted hover:text-forest-900")}>
          {periodLabel(p, { short: true })} {p.slice(2, 4)}
        </Link>
      ))}
    </nav>
  );
}
