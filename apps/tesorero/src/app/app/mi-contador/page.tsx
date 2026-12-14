import { CalendarClock, Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { Card, CardHeader, PageHeader } from "@tesorero/ui";
import { api } from "@/lib/api";
import type { TenantDetail } from "@/lib/types";

export const metadata = { title: "Mi contador" };

export default async function MiContador() {
  const t = await api<TenantDetail>("/tenant");
  const a = t.accountant;
  return (
    <>
      <PageHeader eyebrow="Respaldo profesional" title="Mi contador" description="Un profesional de FyR Consultores y Auditores acompaña tu contabilidad." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <span aria-hidden className="grid h-14 w-14 place-items-center rounded-full bg-forest-900 text-lg font-semibold text-mint-500">
              {a?.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("") ?? "FyR"}
            </span>
            <div>
              <p className="text-lg font-semibold">{a?.full_name ?? "Equipo FyR"}</p>
              <p className="text-sm text-ink-muted">Contador{a?.is_lead ? "a líder" : ""} · FyR Consultores y Auditores</p>
            </div>
          </div>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-forest-600" aria-hidden />{a?.email ?? "—"}</li>
            <li className="flex items-center gap-3"><CalendarClock className="h-4 w-4 text-forest-600" aria-hidden />Respuesta en 24 horas hábiles</li>
            <li className="flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-forest-600" aria-hidden />Revisa y aprueba cada F29 antes de declarar</li>
          </ul>
        </Card>
        <Card>
          <CardHeader title="Escríbele a tu contador" description="Las consultas que el asistente deriva llegan aquí con su contexto." />
          <div className="m-5 flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-10 text-center">
            <MessageSquare className="h-6 w-6 text-forest-600" aria-hidden />
            <p className="mt-2 font-medium">Mensajería disponible en el Sprint 1</p>
            <p className="mt-1 max-w-sm text-sm text-ink-muted">En este prototipo, las derivaciones del asistente quedan registradas en la auditoría para tu contador.</p>
          </div>
        </Card>
      </div>
    </>
  );
}
