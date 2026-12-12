"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Button, Callout, Field, Input, cn, isValidRut, uf } from "@tesorero/ui";
import type { Locale } from "@/lib/i18n";
import { formatMobile, isValidMobileInput } from "@/lib/phone";
import { PLANS, PLAN_TEXT, type PlanId } from "@/lib/plans";
import { register } from "../../actions";
import { MESSAGES } from "./messages";

export function RegisterForm({ initialPlan, locale }: { initialPlan: PlanId; locale: Locale }) {
  const t = MESSAGES[locale].form;
  const [state, action, pending] = useActionState(register, undefined);
  const [plan, setPlan] = useState<PlanId>(initialPlan);
  const [rut, setRut] = useState("");
  // Format errors show only once the field loses focus, and hide again while typing.
  const [rutTouched, setRutTouched] = useState(false);
  const rutInvalid = rut.length > 3 && !isValidRut(rut);
  const rutError = rutTouched && rutInvalid ? t.rutError : null;
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const phoneInvalid = !isValidMobileInput(phone);
  const phoneError = phoneTouched && phoneInvalid ? t.phoneError : null;

  // Reformat a valid number as +56 9 1234 5678 so the visitor sees it was understood;
  // anything else stays as typed (trimmed).
  function blurPhone() {
    setPhoneTouched(true);
    setPhone(formatMobile(phone));
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Enter inside the RUT or phone field submits without a blur: still never send an invalid value.
    if (rutInvalid || phoneInvalid) {
      setRutTouched(true);
      setPhoneTouched(true);
      return;
    }
    // Dispatched here rather than by <form action>, which resets every uncontrolled field once the
    // action returns and would wipe what the visitor typed whenever the API rejects the sign-up.
    // The action attribute stays for submissions made before hydration.
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form action={action} onSubmit={submit} className="mt-8 space-y-6" noValidate>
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
        {t.ufNote ? <p className="mt-2 text-xs text-ink-muted">{t.ufNote}</p> : null}
      </fieldset>

      {/* Same order FyR uses for its client records: RUT, razon social, giro, address, phone. */}
      <fieldset aria-describedby="company-hint">
        <legend className="text-sm font-semibold">{t.companyLegend}</legend>
        <p id="company-hint" className="mt-1 text-xs text-ink-muted">{t.companyHint}</p>
        <div className="mt-4 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.rut} htmlFor="rut">
              <Input id="rut" name="rut" required value={rut}
                onChange={(e) => { setRut(e.target.value); setRutTouched(false); }}
                onBlur={() => setRutTouched(true)}
                placeholder="76.123.456-0" aria-invalid={!!rutError}
                aria-describedby={rutError ? "rut-error" : "rut-hint"} />
              <FieldNote id="rut" error={rutError} hint={t.rutHint} />
            </Field>
            <Field label={t.legalName} htmlFor="legal_name">
              <Input id="legal_name" name="legal_name" required placeholder={t.legalNamePlaceholder} autoComplete="organization" />
            </Field>
          </div>
          <Field label={t.giro} htmlFor="giro">
            <Input id="giro" name="giro" required placeholder={t.giroPlaceholder} />
          </Field>
          <Field label={t.address} htmlFor="address">
            <Input id="address" name="address" required maxLength={200} placeholder={t.addressPlaceholder} autoComplete="off" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.comuna} htmlFor="comuna">
              <Input id="comuna" name="comuna" required maxLength={80} placeholder={t.comunaPlaceholder} autoComplete="off" />
            </Field>
            <Field label={t.city} htmlFor="city">
              <Input id="city" name="city" required maxLength={80} placeholder={t.cityPlaceholder} autoComplete="off" />
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.phone} htmlFor="phone">
              <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="off" value={phone}
                onChange={(e) => { setPhone(e.target.value); setPhoneTouched(false); }}
                onBlur={blurPhone} placeholder="+56 9 0000 0000" aria-invalid={!!phoneError}
                aria-describedby={phoneError ? "phone-error" : "phone-hint"} />
              <FieldNote id="phone" error={phoneError} hint={t.phoneHint} />
            </Field>
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">{t.contactLegend}</legend>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label={t.email} htmlFor="email">
            <Input id="email" name="email" type="email" required autoComplete="email" placeholder={t.emailPlaceholder} />
          </Field>
          <Field label={t.fullName} htmlFor="full_name">
            <Input id="full_name" name="full_name" required autoComplete="name" />
          </Field>
        </div>
      </fieldset>

      <label className="flex items-start gap-3 rounded-xl border border-line bg-white p-3 text-sm">
        <input type="checkbox" name="accept_synthetic" required className="mt-0.5 h-4 w-4 accent-forest-900" />
        <span>{t.acceptBefore}<strong>{t.acceptStrong}</strong>{t.acceptAfter}</span>
      </label>
      {/* register() checks the new fields in the visitor's language; errors from the API itself are in Spanish for now. */}
      {state?.error ? <Callout tone="warn">{state.error}</Callout> : null}
      <Button type="submit" size="lg" className="w-full" disabled={pending || !!rutError || !!phoneError}>
        {pending ? t.submitting : t.submit}
      </Button>
    </form>
  );
}

/**
 * Hint or error under an input, with the ids its aria-describedby points to (`<id>-hint` /
 * `<id>-error`): Field renders plain text without ids. ink-muted keeps the 12px text above
 * WCAG AA contrast on the canvas background (ink-subtle is 3.8:1).
 */
function FieldNote({ id, error, hint }: { id: string; error: string | null; hint: string }) {
  return error
    ? <p id={`${id}-error`} className="text-xs text-danger-700" role="alert">{error}</p>
    : <p id={`${id}-hint`} className="text-xs text-ink-muted">{hint}</p>;
}
