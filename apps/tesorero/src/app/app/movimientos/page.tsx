import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, cn, clp, date, periodLabel } from "@tesorero/ui";
import { deleteMovement } from "@/app/actions";
import { PeriodPicker } from "@/components/period-picker";
import { api } from "@/lib/api";
import { currentPeriod, getMe } from "@/lib/me";
import type { Catalog, Movement } from "@/lib/types";
import { NewMovement, SyncButton } from "./client";

export const metadata = { title: "Movimientos" };

export default async function Movimientos({ searchParams }: { searchParams: Promise<{ periodo?: string; tipo?: string }> }) {
  const sp = await searchParams;
  const me = await getMe();
  const current = currentPeriod(me);
  const period = /^\d{4}-\d{2}$/.test(sp.periodo ?? "") ? sp.periodo! : current;
  const kind = sp.tipo === "income" || sp.tipo === "expense" ? sp.tipo : undefined;
  const [rows, catalog] = await Promise.all([
    api<Movement[]>(`/movements?period=${period}${kind ? `&kind=${kind}` : ""}`),
    api<Catalog>("/catalog"),
  ]);
  const income = rows.filter((r) => r.kind === "income").reduce((a, r) => a + r.total_amount, 0);
  const expense = rows.filter((r) => r.kind === "expense").reduce((a, r) => a + r.total_amount, 0);

  return (
    <>
      <PageHeader eyebrow="Ingresos y gastos" title="Movimientos"
        description="Tus documentos sincronizados y los movimientos que registras a mano."
        action={<div className="flex flex-wrap gap-2"><SyncButton period={period} /><NewMovement catalog={catalog} today={me.today} /></div>} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PeriodPicker current={current} selected={period} base="/app/movimientos" extra={kind ? `&tipo=${kind}` : ""} />
        <div className="flex gap-1 text-sm" role="group" aria-label="Filtrar por tipo">
          {[[undefined, "Todos"], ["income", "Ingresos"], ["expense", "Gastos"]].map(([k, l]) => (
            <Link key={l} href={`/app/movimientos?periodo=${period}${k ? `&tipo=${k}` : ""}`} aria-current={kind === k ? "true" : undefined}
              className={cn("rounded-lg px-3 py-1.5", kind === k ? "bg-forest-50 font-medium text-forest-900" : "text-ink-muted hover:text-forest-900")}>{l}</Link>
          ))}
        </div>
      </div>
      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState title={`Sin movimientos en ${periodLabel(period).toLowerCase()}`}>Sincroniza tus documentos o agrega un movimiento.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <caption className="sr-only">Movimientos de {periodLabel(period)}</caption>
              <thead className="border-b border-line bg-canvas text-left text-xs uppercase tracking-wide text-ink-subtle">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Fecha</th>
                  <th scope="col" className="px-4 py-3 font-medium">Detalle</th>
                  <th scope="col" className="px-4 py-3 font-medium">Categoría</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Neto</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">IVA</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Total</th>
                  <th scope="col" className="w-10 px-2 py-3"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((m) => (
                  <tr key={m.id} className="hover:bg-canvas/60">
                    <td className="tabular whitespace-nowrap px-4 py-3 text-ink-muted">{date(m.issue_date)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{m.counterparty_name}</p>
                      <p className="text-xs text-ink-subtle">
                        {m.doc_type_label}{m.folio ? ` · N° ${m.folio}` : ""}{m.source !== "manual" ? " · Sincronizado" : " · Manual"}
                      </p>
                    </td>
                    <td className="px-4 py-3"><Badge tone={m.kind === "income" ? "mint" : "neutral"}>{m.category_label}</Badge></td>
                    <td className="tabular px-4 py-3 text-right">{clp(m.net_amount + m.exempt_amount)}</td>
                    <td className="tabular px-4 py-3 text-right text-ink-muted">{clp(m.iva_amount)}</td>
                    <td className={cn("tabular px-4 py-3 text-right font-medium", m.kind === "income" ? "text-mint-700" : "")}>
                      {m.kind === "income" ? "+" : "−"}{clp(m.total_amount)}
                    </td>
                    <td className="px-2 py-3">
                      {m.source === "manual" ? (
                        <form action={deleteMovement.bind(null, m.id)}>
                          <button type="submit" className="grid h-8 w-8 place-items-center rounded-lg text-ink-subtle hover:bg-danger-100 hover:text-danger-700" aria-label={`Eliminar movimiento de ${m.counterparty_name}`}>
                            <Trash2 className="h-4 w-4" aria-hidden />
                          </button>
                        </form>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-line bg-canvas text-sm">
                <tr>
                  <td colSpan={5} className="px-4 py-3 text-ink-muted">Totales con IVA</td>
                  <td colSpan={2} className="tabular px-4 py-3 text-right">
                    <span className="text-mint-700">+{clp(income)}</span> · <span>−{clp(expense)}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
