import { Card, PageHeader } from "@tesorero/ui";
import { api } from "@/lib/api";
import type { AuditEntry } from "@/lib/types";

export const metadata = { title: "Auditoría" };

const ACTION: Record<string, string> = {
  "auth.demo_login": "Ingreso a la demo", "tenant.registered": "Empresa registrada", "f29.prepared": "F29 preparado",
  "f29.recalculated": "F29 recalculado", "f29.submit": "F29 enviado a revisión", "f29.approve": "F29 aprobado",
  "f29.return": "F29 devuelto", "f29.mark_filed": "Declaración registrada", "movement.created": "Movimiento creado",
  "movement.deleted": "Movimiento eliminado", "document.uploaded": "Documento subido", "document.procesado": "Documento procesado",
  "document.rechazado": "Documento rechazado", "integration.synced": "Sincronización", "assistant.handoff": "Consulta derivada al contador",
  "assignment.created": "Contador asignado",
};

function when(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("es-CL", { dateStyle: "short", timeStyle: "medium", timeZone: "America/Santiago" });
}

export default async function Auditoria() {
  const rows = await api<AuditEntry[]>("/admin/audit?limit=200", { tenantId: null });
  return (
    <>
      <PageHeader eyebrow="Trazabilidad" title="Auditoría" description="Registro inalterable: quién hizo qué, cuándo y sobre qué datos. La base de datos no permite editarlo ni borrarlo." />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">Eventos de auditoría</caption>
            <thead className="border-b border-line bg-canvas text-left text-xs uppercase tracking-wide text-ink-subtle">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Fecha</th>
                <th scope="col" className="px-5 py-3 font-medium">Acción</th>
                <th scope="col" className="px-5 py-3 font-medium">Actor</th>
                <th scope="col" className="px-5 py-3 font-medium">Empresa</th>
                <th scope="col" className="px-5 py-3 font-medium">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="tabular whitespace-nowrap px-5 py-3 text-ink-muted">{when(r.created_at)}</td>
                  <td className="px-5 py-3 font-medium">{ACTION[r.action] ?? r.action}</td>
                  <td className="px-5 py-3">{r.actor}</td>
                  <td className="px-5 py-3 text-ink-muted">{r.tenant ?? "—"}</td>
                  <td className="max-w-xs px-5 py-3 font-mono text-xs text-ink-subtle">
                    {Object.entries(r.data).filter(([, v]) => v !== null && v !== "").map(([k, v]) => `${k}: ${String(v).slice(0, 24)}`).join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
