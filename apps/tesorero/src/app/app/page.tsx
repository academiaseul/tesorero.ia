import Link from "next/link";
import { ArrowRight, FileWarning } from "lucide-react";
import {
  Callout, Card, CardHeader, Typewriter, F29StatusBadge, PairedBarChart, Stat, buttonClass, clp, periodLabel, previousPeriod,
} from "@tesorero/ui";
import { api } from "@/lib/api";
import { currentPeriod, getMe } from "@/lib/me";
import type { F29, Summary } from "@/lib/types";

export const metadata = { title: "Resumen" };

export default async function Resumen({ searchParams }: { searchParams: Promise<{ bienvenida?: string }> }) {
  const { bienvenida } = await searchParams;
  const me = await getMe();
  const period = currentPeriod(me);
  const taxPeriod = previousPeriod(period);
  const [summary, f29] = await Promise.all([
    api<Summary>(`/summary?period=${period}&months=6`),
    api<F29>(`/f29/${taxPeriod}`),
  ]);
  const firstName = me.user.full_name.split(" ")[0];

  return (
    <div className="space-y-6">
      {bienvenida ? (
        <Callout tone="mint" title="¡Tu cuenta está lista!">
          Asignamos un contador de FyR a tu empresa. Empieza registrando tus movimientos o subiendo documentos.
        </Callout>
      ) : null}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight"><Typewriter text={`Hola, ${firstName}.`} speed={45} cursor="end" /></h1>
        <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-ink-muted">
          <Typewriter text={`Tu contabilidad simplificada · ${periodLabel(period)}`} delay={600} speed={20} />
        </p>
      </div>

      <section aria-label="Indicadores del mes" className="grid gap-4 sm:grid-cols-3">
        <Stat label="Ingresos" value={clp(summary.income)} hint="Este mes, sin IVA" tone="positive" />
        <Stat label="Gastos" value={clp(summary.expense)} hint="Este mes, sin IVA" />
        <Stat label="Resultado simple" value={clp(summary.result)} hint="Antes de impuestos" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title="Actividad financiera" description="Ingresos y gastos de los últimos 6 meses, sin IVA" />
          <div className="px-5 pb-5 pt-4">
            <PairedBarChart
              aLabel="Ingresos" bLabel="Gastos"
              data={summary.series.map((s) => ({ label: periodLabel(s.period, { short: true }), a: s.income, b: s.expense }))}
            />
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <section className="rounded-[var(--radius-card)] bg-forest-900 p-5 text-white">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold"><Typewriter text="Tu cierre mensual" speed={30} /></h2>
              <F29StatusBadge status={f29.status} />
            </div>
            <p className="mt-1 text-xs text-forest-100/70">F29 de {periodLabel(taxPeriod)}</p>
            <p className="tabular mt-4 text-3xl font-semibold">{clp(f29.total_to_pay)}</p>
            <p className="text-sm text-forest-100/80">Total estimado a pagar</p>
            <p className="mt-4 text-sm text-forest-100/90">
              {f29.status === "borrador"
                ? "Revisa tus documentos y envía tu cierre para que tu contador lo apruebe."
                : f29.status === "en_revision" ? "Tu contador está revisando tu declaración."
                : f29.status === "aprobado" ? "Tu contador aprobó tu F29. Ya puedes declararlo."
                : `Declarado. Folio ${f29.filed_folio}.`}
            </p>
            <Link href="/app/impuestos" className={buttonClass("primary", "md", "mt-5")}>
              Revisar mis impuestos <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </section>
          {summary.pending_documents > 0 ? (
            <Card className="flex items-start gap-3 p-5">
              <FileWarning className="mt-0.5 h-5 w-5 shrink-0 text-warn-700" aria-hidden />
              <div>
                <p className="font-medium">{summary.pending_documents} documento(s) en revisión</p>
                <p className="mt-0.5 text-sm text-ink-muted">Tu contador los procesará antes del cierre.</p>
                <Link href="/app/documentos" className="mt-2 inline-block text-sm font-medium text-mint-700 hover:underline">Ver documentos</Link>
              </div>
            </Card>
          ) : null}
        </div>
      </div>

      {summary.expense_by_category.length ? (
        <Card>
          <CardHeader title="¿En qué se va tu dinero?" description={`Gastos de ${periodLabel(period).toLowerCase()} por categoría`} />
          <ul className="space-y-3 px-5 pb-5 pt-4">
            {summary.expense_by_category.slice(0, 5).map((c) => {
              const pct = summary.expense ? Math.round((c.amount / summary.expense) * 100) : 0;
              return (
                <li key={c.category}>
                  <div className="flex justify-between text-sm"><span>{c.label}</span><span className="tabular font-medium">{clp(c.amount)}</span></div>
                  <div className="mt-1.5 h-2 rounded-full bg-forest-50" aria-hidden>
                    <div className="h-2 rounded-full bg-forest-600" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
