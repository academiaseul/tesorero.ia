"use client";

import { useState, useTransition } from "react";
import { Plus, RefreshCw, X } from "lucide-react";
import { Button, Callout, Field, Input, Select, clp } from "@tesorero/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { createMovement, syncProvider, type ActionState } from "@/app/actions";
import type { Catalog } from "@/lib/types";

export function SyncButton({ period }: { period: string }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>();
  return (
    <div className="flex items-center gap-2">
      <Button variant="secondary" disabled={pending} onClick={() => start(async () => setResult(await syncProvider(period)))}>
        <RefreshCw className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden /> Sincronizar
      </Button>
      <span aria-live="polite" className="text-xs text-ink-muted">{result?.ok ?? result?.error}</span>
    </div>
  );
}

export function NewMovement({ catalog, today }: { catalog: Catalog; today: string }) {
  const [open, setOpen] = useState(false);
  const [docType, setDocType] = useState("factura_compra");
  const [net, setNet] = useState("");
  const dt = catalog.doc_types.find((d) => d.value === docType);
  const amount = Number(net.replace(/\D/g, "")) || 0;
  const iva = dt?.iva ? Math.floor((amount * 1900 + 5000) / 10000) : 0;

  if (!open) return <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" aria-hidden /> Agregar movimiento</Button>;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="nm-title" className="fixed inset-0 z-50 grid place-items-center bg-forest-950/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-[var(--shadow-pop)]">
        <div className="flex items-center justify-between">
          <h2 id="nm-title" className="text-lg font-semibold">Nuevo movimiento</h2>
          <button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-forest-50" aria-label="Cerrar"><X className="h-4 w-4" /></button>
        </div>
        <ActionForm action={createMovement} className="mt-4 space-y-4">
                      <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Tipo de documento" htmlFor="doc_type">
                  <Select id="doc_type" name="doc_type" value={docType} onChange={(e) => setDocType(e.target.value)}>
                    {catalog.doc_types.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </Select>
                </Field>
                <Field label="Fecha" htmlFor="issue_date">
                  <Input id="issue_date" name="issue_date" type="date" defaultValue={today} max={today} required />
                </Field>
              </div>
              <Field label={dt?.kind === "income" ? "Cliente" : "Proveedor"} htmlFor="counterparty_name">
                <Input id="counterparty_name" name="counterparty_name" required minLength={2} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="RUT (opcional)" htmlFor="counterparty_rut"><Input id="counterparty_rut" name="counterparty_rut" placeholder="76.xxx.xxx-x" /></Field>
                <Field label="N° de documento" htmlFor="folio"><Input id="folio" name="folio" /></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Categoría" htmlFor="category">
                  <Select id="category" name="category" defaultValue={dt?.kind === "income" ? "ventas" : "insumos"}>
                    {catalog.categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </Select>
                </Field>
                <Field label={dt?.iva ? "Monto neto (sin IVA)" : "Monto total"} htmlFor="net_amount"
                  hint={dt?.iva ? `IVA calculado: ${clp(iva)} · Total ${clp(amount + iva)}` : "Este documento no lleva IVA"}>
                  <Input id="net_amount" name="net_amount" inputMode="numeric" required value={net}
                    onChange={(e) => setNet(e.target.value.replace(/\D/g, ""))} />
                </Field>
              </div>
              <Callout tone="info">El IVA lo calcula el sistema a partir del neto: no se ingresa a mano.</Callout>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
                <SubmitButton pendingLabel="Guardando…">Guardar</SubmitButton>
              </div>
            </>
        </ActionForm>
      </div>
    </div>
  );
}
