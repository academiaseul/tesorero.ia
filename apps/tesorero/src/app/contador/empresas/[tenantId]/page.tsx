import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Download, FileText, X } from "lucide-react";
import {
  Button, Callout, Card, CardHeader, EmptyState, Field, Input, Stat, Textarea, bytes, clp, date,
  periodLabel, previousPeriod,
} from "@tesorero/ui";
import { f29Transition, reviewDocument } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { F29View } from "@/components/f29-view";
import { PeriodPicker } from "@/components/period-picker";
import { ApiError, api } from "@/lib/api";
import { currentPeriod, getMe } from "@/lib/me";
import { formatMobile } from "@/lib/phone";
import type { Doc, F29, Movement, Summary, TenantDetail } from "@/lib/types";

export const metadata = { title: "Revisión de cliente" };

export default async function Empresa({ params, searchParams }: {
  params: Promise<{ tenantId: string }>; searchParams: Promise<{ periodo?: string }>;
}) {
  const { tenantId } = await params;
  const sp = await searchParams;
  const me = await getMe();
  const latest = previousPeriod(currentPeriod(me));
  const period = /^\d{4}-\d{2}$/.test(sp.periodo ?? "") && sp.periodo! <= latest ? sp.periodo! : latest;

  let tenant: TenantDetail;
  try {
    tenant = await api<TenantDetail>("/tenant", { tenantId });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  const [f29, movements, summary, docs] = await Promise.all([
    api<F29>(`/f29/${period}`, { tenantId }),
    api<Movement[]>(`/movements?period=${period}`, { tenantId }),
    api<Summary>(`/summary?period=${period}&months=1`, { tenantId }),
    api<Doc[]>("/documents", { tenantId }),
  ]);
  const pending = docs.filter((d) => d.status === "recibido");
  // Company data the client gave at sign-up, for the SII paperwork.
  const address = [tenant.address, tenant.comuna, tenant.city].filter(Boolean).join(", ");

  return (
    <>
      <Link href="/contador" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-muted hover:text-forest-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Cartera
      </Link>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{tenant.legal_name}</h1>
          <p className="mt-1 text-sm text-ink-muted">{tenant.rut} · {tenant.giro} · PPM {(tenant.ppm_rate_bp / 100).toString().replace(".", ",")} %</p>
          <p className="mt-0.5 text-sm text-ink-muted">
            {address ? `Dirección: ${address}` : "Sin dirección registrada"}
            {tenant.phone ? ` · Celular: ${formatMobile(tenant.phone)}` : ""}
          </p>
        </div>
        <PeriodPicker current={latest} selected={period} base={`/contador/empresas/${tenantId}`} n={4} />
      </div>

      <section aria-label="Resumen del período" className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label={`Ingresos ${periodLabel(period).toLowerCase()}`} value={clp(summary.income)} hint="Sin IVA" />
        <Stat label="Gastos" value={clp(summary.expense)} hint="Sin IVA" />
        <Stat label="Documentos por procesar" value={pending.length} tone={pending.length ? "warning" : "positive"} hint={pending.length ? "Revísalos antes de aprobar" : "Todo procesado"} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <F29View f29={f29} movements={movements} />

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold">Decisión profesional</h2>
            <p className="mt-1 text-xs text-ink-subtle">Huella de datos: <code className="font-mono">{f29.input_hash.slice(0, 12)}…</code> · reglas {f29.rule_version}</p>

            {f29.status === "en_revision" ? (
              <div className="mt-4 space-y-5">
                <ActionForm action={f29Transition}>
                                      <>
                      <Hidden tenantId={tenantId} period={period} action="approve" />
                      <Field label="Nota de aprobación (opcional)" htmlFor="approve-comment">
                        <Input id="approve-comment" name="comment" placeholder="Cifras cuadradas con respaldo" />
                      </Field>
                      <SubmitButton className="mt-3 w-full" disabled={f29.is_stale}>
                        <Check className="h-4 w-4" aria-hidden /> Aprobar F29
                      </SubmitButton>
                    </>
                </ActionForm>
                <div className="border-t border-line pt-5">
                  <ActionForm action={f29Transition}>
                                          <>
                        <Hidden tenantId={tenantId} period={period} action="return" />
                        <Field label="Devolver al cliente" htmlFor="return-comment" hint="Explica qué debe revisar o completar.">
                          <Textarea id="return-comment" name="comment" rows={3} required />
                        </Field>
                        <SubmitButton variant="danger" className="mt-3 w-full">
                          <X className="h-4 w-4" aria-hidden /> Devolver con observación
                        </SubmitButton>
                      </>
                  </ActionForm>
                </div>
              </div>
            ) : f29.status === "aprobado" ? (
              <div className="mt-4 space-y-3">
                <Callout tone="mint">Aprobado el {f29.approved_at ? date(f29.approved_at) : ""}. Declara en el SII y registra aquí el folio.</Callout>
                <ActionForm action={f29Transition}>
                                      <>
                      <Hidden tenantId={tenantId} period={period} action="mark_filed" />
                      <Field label="Folio de la declaración" htmlFor="folio" hint="Tesorero.ai no declara: solo registra la declaración que hiciste.">
                        <Input id="folio" name="folio" required placeholder="Ej. DEMO-123456" />
                      </Field>
                      <SubmitButton variant="dark" className="mt-3 w-full">Registrar declaración</SubmitButton>
                    </>
                </ActionForm>
              </div>
            ) : f29.status === "declarado" ? (
              <Callout tone="mint">Declarado con folio <strong>{f29.filed_folio}</strong>.</Callout>
            ) : (
              <div className="mt-4">
                <Callout tone="info">El cliente aún no envía este cierre.{f29.reviewer_comment ? ` Tu última observación: “${f29.reviewer_comment}”` : ""}</Callout>
                <ActionForm action={f29Transition} className="mt-3">
                                      <>
                      <Hidden tenantId={tenantId} period={period} action="submit" />
                      <SubmitButton variant="secondary" className="w-full">Pasar a revisión</SubmitButton>
                    </>
                </ActionForm>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Documentos por procesar" />
            {pending.length === 0 ? (
              <EmptyState title="Sin documentos pendientes" />
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {pending.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                    <FileText className="h-4 w-4 shrink-0 text-forest-600" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{d.filename}</p>
                      <p className="text-xs text-ink-subtle">{d.category_label} · {bytes(d.size_bytes)}</p>
                    </div>
                    <a href={`/bff/documents/${d.id}/download?t=${tenantId}`} aria-label={`Descargar ${d.filename}`} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-forest-50"><Download className="h-4 w-4" aria-hidden /></a>
                    <form action={reviewDocument.bind(null, tenantId, d.id, "procesado")}>
                      <button type="submit" aria-label={`Marcar ${d.filename} como procesado`} className="grid h-8 w-8 place-items-center rounded-lg text-mint-700 hover:bg-mint-100"><Check className="h-4 w-4" aria-hidden /></button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function Hidden({ tenantId, period, action }: { tenantId: string; period: string; action: string }) {
  return (
    <>
      <input type="hidden" name="tenant_id" value={tenantId} />
      <input type="hidden" name="period" value={period} />
      <input type="hidden" name="action" value={action} />
    </>
  );
}
