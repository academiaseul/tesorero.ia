import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, F29StatusBadge, PageHeader, Stat, clp, periodLabel } from "@tesorero/ui";
import { Light } from "@/components/light";
import { api } from "@/lib/api";
import type { CarteraRow } from "@/lib/types";

export const metadata = { title: "Cartera" };

export default async function Cartera() {
  const { period, tenants } = await api<{ period: string; tenants: CarteraRow[] }>("/contador/cartera", { tenantId: null });
  const inReview = tenants.filter((t) => t.f29_status === "en_revision").length;
  const pendingDocs = tenants.reduce((a, t) => a + t.pending_documents, 0);
  const done = tenants.filter((t) => t.light === "verde").length;
  return (
    <>
      <PageHeader eyebrow={`Cierre de ${periodLabel(period).toLowerCase()}`} title="Tu cartera"
        description="Estado tributario de cada cliente asignado. Prioriza lo amarillo y lo rojo." />
      <section aria-label="Indicadores de cartera" className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="F29 esperando tu revisión" value={inReview} hint={inReview ? "Revísalos en la cola" : "Nada pendiente"} tone={inReview ? "warning" : "positive"} />
        <Stat label="Documentos por procesar" value={pendingDocs} hint="Subidos por tus clientes" />
        <Stat label="Clientes al día" value={`${done} de ${tenants.length}`} hint="F29 aprobado o declarado" tone="positive" />
      </section>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">Clientes asignados</caption>
            <thead className="border-b border-line bg-canvas text-left text-xs uppercase tracking-wide text-ink-subtle">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Cliente</th>
                <th scope="col" className="px-5 py-3 font-medium">Semáforo</th>
                <th scope="col" className="px-5 py-3 font-medium">F29 {periodLabel(period, { short: true })}</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Total F29</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Docs.</th>
                <th scope="col" className="w-8"><span className="sr-only">Abrir</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tenants.map((t) => (
                <tr key={t.id} className="group relative hover:bg-canvas/60">
                  <td className="px-5 py-3.5">
                    <Link href={`/contador/empresas/${t.id}`} className="font-medium after:absolute after:inset-0 group-hover:underline">{t.legal_name}</Link>
                    <p className="text-xs text-ink-subtle">{t.rut} · {t.giro}</p>
                  </td>
                  <td className="px-5 py-3.5"><Light value={t.light} /></td>
                  <td className="px-5 py-3.5"><F29StatusBadge status={t.f29_status} /></td>
                  <td className="tabular px-5 py-3.5 text-right">{t.f29_total != null ? clp(t.f29_total) : "—"}</td>
                  <td className="tabular px-5 py-3.5 text-right">{t.pending_documents}</td>
                  <td className="pr-4 text-ink-subtle"><ChevronRight className="h-4 w-4" aria-hidden /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
