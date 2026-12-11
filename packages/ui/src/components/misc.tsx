import type { ReactNode } from "react";
import { cn } from "../cn";
import { Typewriter } from "./typewriter";

export function DemoBanner({ className }: { className?: string }) {
  return (
    <div role="note" className={cn("bg-forest-950 px-4 py-1.5 text-center text-xs text-mint-300", className)}>
      Prototipo · <strong className="font-semibold text-mint-400">Datos ficticios</strong> · Nunca ingreses claves del SII ni datos bancarios reales
    </div>
  );
}

export function EmptyState({ title, children, icon }: { title: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {icon ? <div className="mb-3 text-forest-600">{icon}</div> : null}
      <p className="font-medium text-forest-900">{title}</p>
      {children ? <div className="mt-1 max-w-sm text-sm text-ink-muted">{children}</div> : null}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, action }: {
  eyebrow?: string; title: string; description?: ReactNode; action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-mint-700">
            <Typewriter text={eyebrow} speed={30} maxDuration={700} />
          </p>
        ) : null}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-forest-900 sm:text-3xl">
          <Typewriter text={title} delay={250} speed={35} maxDuration={800} />
        </h1>
        {description ? (
          <p className="mt-1.5 text-sm text-ink-muted">
            {typeof description === "string"
              ? <Typewriter text={description} delay={600} speed={12} maxDuration={1100} />
              : description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Callout({ tone = "info", title, children }: { tone?: "info" | "warn" | "mint"; title?: string; children: ReactNode }) {
  const tones = {
    info: "border-info-100 bg-info-100/50 text-info-700",
    warn: "border-warn-100 bg-warn-100/60 text-warn-700",
    mint: "border-mint-100 bg-mint-100/60 text-mint-700",
  };
  return (
    <div className={cn("rounded-xl border px-4 py-3 text-sm", tones[tone])} role="status">
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={title ? "mt-0.5" : undefined}>{children}</div>
    </div>
  );
}
