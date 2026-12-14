import { Download, FileText } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, bytes, date, periodLabel } from "@tesorero/ui";
import { api } from "@/lib/api";
import { currentPeriod, getMe } from "@/lib/me";
import type { Doc } from "@/lib/types";
import { Uploader } from "./uploader";

export const metadata = { title: "Documentos" };

const STATUS: Record<string, { label: string; tone: "warn" | "mint" | "danger" }> = {
  recibido: { label: "En revisión", tone: "warn" },
  procesado: { label: "Procesado", tone: "mint" },
  rechazado: { label: "Rechazado", tone: "danger" },
};

export default async function Documentos() {
  const me = await getMe();
  const docs = await api<Doc[]>("/documents");
  return (
    <>
      <PageHeader eyebrow="Gestión documental" title="Documentos"
        description="Sube facturas, boletas o cartolas. Tu contador las revisa y registra." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Uploader period={currentPeriod(me)} />
        <Card className="overflow-hidden">
          {docs.length === 0 ? (
            <EmptyState title="Aún no subes documentos" icon={<FileText className="h-6 w-6" />}>Lo que subas aparecerá aquí con su estado.</EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center gap-3 px-5 py-4">
                  <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-forest-50 text-forest-700"><FileText className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{d.filename}</p>
                    <p className="text-xs text-ink-subtle">{d.category_label} · {periodLabel(d.period)} · {bytes(d.size_bytes)} · {date(d.created_at)}</p>
                  </div>
                  <Badge tone={STATUS[d.status]?.tone ?? "warn"}>{STATUS[d.status]?.label ?? d.status}</Badge>
                  <a href={`/bff/documents/${d.id}/download`} className="grid h-9 w-9 place-items-center rounded-lg text-ink-muted hover:bg-forest-50 hover:text-forest-900" aria-label={`Descargar ${d.filename}`}>
                    <Download className="h-4 w-4" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
