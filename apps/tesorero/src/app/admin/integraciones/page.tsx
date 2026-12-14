import { PlugZap } from "lucide-react";
import { Badge, Callout, Card, PageHeader } from "@tesorero/ui";
import { api } from "@/lib/api";

export const metadata = { title: "Integraciones" };
type Status = { provider: string; status: string; mode: string; detail: string };
const NAME: Record<string, string> = { "emisso-mock": "Emisso (simulado)", sii: "SII", bancos: "Bancos", previred: "Previred" };

export default async function Integraciones() {
  const rows = await api<Status[]>("/admin/integrations", { tenantId: null });
  return (
    <>
      <PageHeader eyebrow="Conectores" title="Integraciones" description="Todas las integraciones son de solo lectura. Ninguna puede declarar, firmar ni pagar." />
      <div className="mb-4"><Callout tone="warn">Solo existen adaptadores simulados. Las integraciones reales se habilitan después de verificar el acceso a sus API y aprobarlas.</Callout></div>
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map((r) => (
          <Card key={r.provider} className="p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold"><PlugZap className="h-4 w-4 text-forest-600" aria-hidden />{NAME[r.provider] ?? r.provider}</span>
              <Badge tone={r.status === "ok" ? "mint" : "neutral"}>{r.status === "ok" ? "Operativo (mock)" : "No conectado"}</Badge>
            </div>
            <p className="mt-2 text-sm text-ink-muted">{r.detail}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
