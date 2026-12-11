import { Info } from "lucide-react";
import { Callout, Card, F29StatusBadge, Typewriter, clp, date, periodLabel } from "@tesorero/ui";
import type { F29, Movement } from "@/lib/types";

const PRIMARY = ["538", "537", "089", "062", "151"];

/** Plain-language F29 breakdown. With `movements`, every line expands to its sources. */
export function F29View({ f29, movements }: { f29: F29; movements?: Movement[] }) {
  const byId = new Map(movements?.map((m) => [m.id, m]));
  const total = f29.lines.find((l) => l.code === "091");
  const carry = f29.lines.find((l) => l.code === "077");
  const base = f29.lines.find((l) => l.code === "563");
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-subtle"><Typewriter text={`Formulario 29 · ${periodLabel(f29.period)}`} speed={25} /></p>
          <p className="tabular mt-1 text-3xl font-semibold">{clp(f29.total_to_pay)}</p>
          <p className="text-sm text-ink-muted">Total a pagar estimado</p>
        </div>
        <F29StatusBadge status={f29.status} />
      </div>
      {!f29.validated_rules ? (
        <div className="px-5 pt-4">
          <Callout tone="warn">Borrador calculado con reglas pendientes de validación por FyR (versión {f29.rule_version}). No es una declaración.</Callout>
        </div>
      ) : null}
      {f29.is_stale ? (
        <div className="px-5 pt-4"><Callout tone="warn">Los movimientos cambiaron después de enviar este F29. El contador debe devolverlo para recalcular.</Callout></div>
      ) : null}
      <dl className="divide-y divide-line">
        {f29.lines.filter((l) => PRIMARY.includes(l.code)).map((l) => (
          <div key={l.code} className="px-5 py-4">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="font-medium">
                {l.label} <span className="tabular ml-1 text-xs font-normal text-ink-subtle">cód. {l.code}</span>
              </dt>
              <dd className="tabular text-right font-semibold">{clp(l.amount)}</dd>
            </div>
            <p className="mt-1 text-sm text-ink-muted">{l.explanation}</p>
            {movements && l.sources.length ? (
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer text-mint-700 hover:underline">Ver {l.sources.length} documento(s) de respaldo</summary>
                <ul className="mt-2 space-y-1 rounded-lg bg-canvas p-3">
                  {l.sources.map((id) => {
                    const m = byId.get(id);
                    return m ? (
                      <li key={id} className="flex justify-between gap-3 text-xs">
                        <span className="truncate">{date(m.issue_date)} · {m.doc_type_label} N° {m.folio ?? "s/n"} · {m.counterparty_name}</span>
                        <span className="tabular shrink-0">IVA {clp(m.iva_amount)} · Total {clp(m.total_amount)}</span>
                      </li>
                    ) : <li key={id} className="text-xs text-ink-subtle">{id}</li>;
                  })}
                </ul>
              </details>
            ) : null}
          </div>
        ))}
      </dl>
      <div className="grid gap-3 border-t border-line bg-canvas px-5 py-4 text-sm sm:grid-cols-3">
        <p><span className="text-ink-muted">Base PPM:</span> <span className="tabular font-medium">{clp(base?.amount ?? 0)}</span></p>
        <p><span className="text-ink-muted">Remanente al mes siguiente:</span> <span className="tabular font-medium">{clp(carry?.amount ?? 0)}</span></p>
        <p><span className="text-ink-muted">Total (cód. 091):</span> <span className="tabular font-semibold">{clp(total?.amount ?? 0)}</span></p>
      </div>
      <p className="flex items-start gap-2 px-5 py-3 text-xs text-ink-subtle">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        Códigos referenciales. Tesorero.ai no envía declaraciones al SII: la declaración la realiza una persona, después de la aprobación del contador.
      </p>
    </Card>
  );
}
