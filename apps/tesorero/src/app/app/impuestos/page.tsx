import { CheckCircle2, Circle, Send } from "lucide-react";
import { Button, Callout, Card, PageHeader, cn, date, periodLabel, previousPeriod, Typewriter } from "@tesorero/ui";
import { f29Transition } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { F29View } from "@/components/f29-view";
import { PeriodPicker } from "@/components/period-picker";
import { api } from "@/lib/api";
import { currentPeriod, getMe } from "@/lib/me";
import type { F29, Me } from "@/lib/types";

export const metadata = { title: "Impuestos" };

const STEPS = [
  { key: "borrador", label: "Preparas tu cierre", text: "Revisa que estén todos tus documentos." },
  { key: "en_revision", label: "Tu contador revisa", text: "Valida cada cifra con su respaldo." },
  { key: "aprobado", label: "Aprobado", text: "Listo para declarar en el SII." },
  { key: "declarado", label: "Declarado", text: "Registramos el folio de tu declaración." },
];

export default async function Impuestos({ searchParams }: { searchParams: Promise<{ periodo?: string }> }) {
  const sp = await searchParams;
  const me: Me = await getMe();
  const latest = previousPeriod(currentPeriod(me));
  const period = /^\d{4}-\d{2}$/.test(sp.periodo ?? "") && sp.periodo! <= latest ? sp.periodo! : latest;
  const f29 = await api<F29>(`/f29/${period}`);
  const idx = STEPS.findIndex((s) => s.key === f29.status);
  const isOwner = me.tenants.some((t) => t.role === "client_owner");

  return (
    <>
      <PageHeader eyebrow="Impuestos mensuales" title={`F29 de ${periodLabel(period).toLowerCase()}`}
        description="Te explicamos cada línea en simple. Tu contador de FyR la valida antes de declarar." />
      <div className="mb-6"><PeriodPicker current={latest} selected={period} base="/app/impuestos" /></div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <F29View f29={f29} />
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold"><Typewriter text="Estado de tu cierre" speed={30} /></h2>
            <ol className="mt-4 space-y-4">
              {STEPS.map((s, i) => (
                <li key={s.key} className="flex gap-3">
                  {i <= idx ? <CheckCircle2 className="h-5 w-5 shrink-0 text-mint-700" aria-hidden /> : <Circle className="h-5 w-5 shrink-0 text-line" aria-hidden />}
                  <div>
                    <p className={cn("text-sm font-medium", i > idx && "text-ink-subtle")}>{s.label}{i === idx ? <span className="sr-only"> (estado actual)</span> : null}</p>
                    <p className="text-xs text-ink-subtle">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
          {f29.reviewer_comment && f29.status === "borrador" ? (
            <Callout tone="warn" title="Tu contador te dejó una observación">{f29.reviewer_comment}</Callout>
          ) : null}
          {f29.status === "borrador" && isOwner ? (
            <Card className="p-5">
              <h2 className="font-semibold"><Typewriter text="¿Está todo?" speed={30} /></h2>
              <p className="mt-1 text-sm text-ink-muted">Cuando envíes tu cierre, el período queda bloqueado mientras tu contador lo revisa.</p>
              <ActionForm action={f29Transition} className="mt-4">
                                  <>
                    <input type="hidden" name="period" value={period} />
                    <input type="hidden" name="action" value="submit" />
                    <SubmitButton className="w-full"><Send className="h-4 w-4" aria-hidden /> Enviar a mi contador</SubmitButton>
                  </>
              </ActionForm>
            </Card>
          ) : null}
          {f29.status === "aprobado" ? (
            <Callout tone="mint" title="Aprobado por tu contador">
              Aprobado el {f29.approved_at ? date(f29.approved_at) : ""}. Tu contador te indicará cómo y cuándo declararlo en el SII.
            </Callout>
          ) : null}
          {f29.status === "declarado" ? (
            <Callout tone="mint" title="Declarado">Folio registrado: <strong>{f29.filed_folio}</strong>.</Callout>
          ) : null}
        </div>
      </div>
    </>
  );
}
