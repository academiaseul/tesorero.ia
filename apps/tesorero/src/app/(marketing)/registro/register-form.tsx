"use client";

import { useActionState, useState, type FormEvent } from "react";
import { Button, Callout, Field, Input, cn, isValidRut, uf } from "@tesorero/ui";
import type { Locale } from "@/lib/i18n";
import { PLANS, PLAN_TEXT, type PlanId } from "@/lib/plans";
import { register } from "../../actions";
import { MESSAGES } from "./messages";

export function RegisterForm({ initialPlan, locale }: { initialPlan: PlanId; locale: Locale }) {
  const t = MESSAGES[locale].form;
  const [state, action, pending] = useActionState(register, undefined);
  const [plan, setPlan] = useState<PlanId>(initialPlan);
  const [rut, setRut] = useState("");
  // The check-digit error shows only once the field loses focus, and hides again while typing.
  const [rutTouched, setRutTouched] = useState(false);
  const rutInvalid = rut.length > 3 && !isValidRut(rut);
  const rutError = rutTouched && rutInvalid ? t.rutError : null;

  // Enter inside the RUT field submits without a blur: still never send an invalid RUT.
  function guardRut(e: FormEvent<HTMLFormElement>) {
    if (!rutInvalid) return;
    e.preventDefault();
    setRutTouched(true);
  }

  return (
    <form action={action} onSubmit={guardRut} className="mt-8 space-y-5" noValidate>
      <fieldset>
        <legend className="text-sm font-medium">{t.planLegend}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {PLANS.map((p) => (
            <label key={p.id} className={cn("cursor-pointer rounded-xl border p-3 text-sm transition",
              plan === p.id ? "border-forest-900 bg-forest-50 ring-1 ring-forest-900" : "border-line bg-white hover:border-forest-600")}>
              <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
              <span className="block font-semibold">{PLAN_TEXT[locale][p.id].name}</span>
              <span className="tabular block text-ink-muted">{uf(p.uf, locale)}{t.perMonth}</span>
              <span className="mt-0.5 block text-xs text-ink-muted">{PLAN_TEXT[locale][p.id].priceNote}</span>
              {p.id === "esencial" ? <span className="mt-1 block text-xs text-ink-muted">{t.minTerm}</span> : null}
            </label>
          ))}
        </div>
        {t.ufNote ? <p className="mt-2 text-xs text-ink-subtle">{t.ufNote}</p> : null}
      </fieldset>
      <Field label={t.legalName} htmlFor="legal_name">
        <Input id="legal_name" name="legal_name" required placeholder={t.legalNamePlaceholder} autoComplete="organization" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.rut} htmlFor="rut" error={rutError} hint={t.rutHint}>
          <Input id="rut" name="rut" required value={rut}
            onChange={(e) => { setRut(e.target.value); setRutTouched(false); }}
            onBlur={() => setRutTouched(true)}
            placeholder="76.123.456-0" aria-invalid={!!rutError} />
        </Field>
        <Field label={t.giro} htmlFor="giro">
          <Input id="giro" name="giro" required placeholder={t.giroPlaceholder} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.fullName} htmlFor="full_name">
          <Input id="full_name" name="full_name" required autoComplete="name" />
        </Field>
        <Field label={t.email} htmlFor="email">
          <Input id="email" name="email" type="email" required autoComplete="email" placeholder={t.emailPlaceholder} />
        </Field>
      </div>
      <label className="flex items-start gap-3 rounded-xl border border-line bg-white p-3 text-sm">
        <input type="checkbox" name="accept_synthetic" required className="mt-0.5 h-4 w-4 accent-forest-900" />
        <span>{t.acceptBefore}<strong>{t.acceptStrong}</strong>{t.acceptAfter}</span>
      </label>
      {/* Server errors come from the API and are in Spanish for now. */}
      {state?.error ? <Callout tone="warn">{state.error}</Callout> : null}
      <Button type="submit" size="lg" className="w-full" disabled={pending || !!rutError}>
        {pending ? t.submitting : t.submit}
      </Button>
    </form>
  );
}
