"use client";

import { useActionState, useState } from "react";
import { Button, Callout, Field, Input, cn, isValidRut, uf } from "@tesorero/ui";
import { PLANS, type PlanId } from "@/lib/plans";
import { register } from "../../actions";

export function RegisterForm({ initialPlan }: { initialPlan: PlanId }) {
  const [state, action, pending] = useActionState(register, undefined);
  const [plan, setPlan] = useState<PlanId>(initialPlan);
  const [rut, setRut] = useState("");
  const rutError = rut.length > 3 && !isValidRut(rut) ? "El dígito verificador no coincide" : null;

  return (
    <form action={action} className="mt-8 space-y-5" noValidate>
      <fieldset>
        <legend className="text-sm font-medium">Plan</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {PLANS.map((p) => (
            <label key={p.id} className={cn("cursor-pointer rounded-xl border p-3 text-sm transition",
              plan === p.id ? "border-forest-900 bg-forest-50 ring-1 ring-forest-900" : "border-line bg-white hover:border-forest-600")}>
              <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
              <span className="block font-semibold">{p.name}</span>
              <span className="tabular block text-ink-muted">{uf(p.uf)}/mes</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Razón social" htmlFor="legal_name">
        <Input id="legal_name" name="legal_name" required placeholder="Mi Empresa Demo SpA" autoComplete="organization" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="RUT de la empresa" htmlFor="rut" error={rutError} hint="Usa un RUT ficticio (ej. 76.xxx.xxx-x)">
          <Input id="rut" name="rut" required value={rut} onChange={(e) => setRut(e.target.value)} placeholder="76.123.456-0" aria-invalid={!!rutError} />
        </Field>
        <Field label="Giro" htmlFor="giro">
          <Input id="giro" name="giro" required placeholder="Servicios de consultoría" />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tu nombre" htmlFor="full_name">
          <Input id="full_name" name="full_name" required autoComplete="name" />
        </Field>
        <Field label="Correo" htmlFor="email">
          <Input id="email" name="email" type="email" required autoComplete="email" placeholder="tu@empresa.demo" />
        </Field>
      </div>
      <label className="flex items-start gap-3 rounded-xl border border-line bg-white p-3 text-sm">
        <input type="checkbox" name="accept_synthetic" required className="mt-0.5 h-4 w-4 accent-forest-900" />
        <span>Entiendo que este es un prototipo y que solo debo ingresar <strong>datos ficticios</strong>.</span>
      </label>
      {state?.error ? <Callout tone="warn">{state.error}</Callout> : null}
      <Button type="submit" size="lg" className="w-full" disabled={pending || !!rutError}>
        {pending ? "Creando tu cuenta…" : "Crear cuenta"}
      </Button>
    </form>
  );
}
