import type { ReactNode } from "react";
import { cn } from "../cn";

export type BadgeTone = "neutral" | "mint" | "warn" | "danger" | "info" | "dark";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-forest-50 text-ink-muted",
  mint: "bg-mint-100 text-mint-700",
  warn: "bg-warn-100 text-warn-700",
  danger: "bg-danger-100 text-danger-700",
  info: "bg-info-100 text-info-700",
  dark: "bg-forest-900 text-white",
};

export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", TONES[tone], className)}>
      {children}
    </span>
  );
}

export const F29_STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  borrador: { label: "Borrador", tone: "neutral" },
  en_revision: { label: "En revisión", tone: "warn" },
  aprobado: { label: "Aprobado por contador", tone: "mint" },
  declarado: { label: "Declarado", tone: "dark" },
};

export function F29StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return <Badge tone="danger">Sin preparar</Badge>;
  const s = F29_STATUS[status] ?? { label: status, tone: "neutral" as BadgeTone };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
