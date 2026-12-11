import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../cn";
import { Typewriter } from "./typewriter";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)]", className)}
      {...props}
    />
  );
}

export function CardHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-5">
      <div>
        <h2 className="text-base font-semibold text-forest-900">
          {typeof title === "string" ? <Typewriter text={title} speed={30} maxDuration={600} /> : title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm text-ink-muted">
            {typeof description === "string" ? <Typewriter text={description} delay={300} speed={12} maxDuration={900} /> : description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Stat({ label, value, hint, tone = "default" }: {
  label: string; value: ReactNode; hint?: ReactNode; tone?: "default" | "positive" | "warning";
}) {
  return (
    <Card className="p-5">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="tabular mt-2 text-2xl font-semibold tracking-tight text-forest-900">{value}</p>
      {hint ? (
        <p className={cn("mt-2 text-xs", tone === "positive" ? "text-mint-700" : tone === "warning" ? "text-warn-700" : "text-ink-subtle")}>
          {hint}
        </p>
      ) : null}
    </Card>
  );
}
