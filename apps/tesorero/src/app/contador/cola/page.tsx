import Link from "next/link";
import { Inbox } from "lucide-react";
import { Card, EmptyState, PageHeader, buttonClass, clp, date, periodLabel } from "@tesorero/ui";
import { api } from "@/lib/api";
import type { Tenant } from "@/lib/types";

export const metadata = { title: "Cola de revisión" };

type Row = { tenant: Tenant; period: string; total_to_pay: number; updated_at: string };

export default async function Cola() {
  const rows = await api<Row[]>("/contador/cola", { tenantId: null });
  return (
    <>
      <PageHeader eyebrow="Aprobaciones" title="Cola de revisión" description="F29 enviados por tus clientes, del más antiguo al más reciente." />
      <Card>
        {rows.length === 0 ? (
          <EmptyState title="No tienes F29 por revisar" icon={<Inbox className="h-6 w-6" />}>Cuando un cliente envíe su cierre aparecerá aquí.</EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={`${r.tenant.id}-${r.period}`} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{r.tenant.legal_name}</p>
                  <p className="text-xs text-ink-subtle">F29 {periodLabel(r.period)} · enviado el {date(r.updated_at)}</p>
                </div>
                <p className="tabular font-semibold">{clp(r.total_to_pay)}</p>
                <Link href={`/contador/empresas/${r.tenant.id}?periodo=${r.period}`} className={buttonClass("dark", "sm")}>Revisar</Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
