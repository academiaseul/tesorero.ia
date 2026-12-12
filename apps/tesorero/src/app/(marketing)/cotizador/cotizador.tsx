"use client";

import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowRight, Check, Lock, Mail, MessageCircle, Minus, Phone, Plus, Printer } from "lucide-react";
import { cn, isValidRut } from "@tesorero/ui";
import {
  EMPTY_CLIENT, MIN_CONTRACT_MONTHS, MIN_WORKERS_DT, MONTHLY, OTHER, PLAN, QTY_MAX, calculate, canDT, canPrevired,
  initialQuote, quoteMessage, setOtherQty, setWorkers, toQty, toggle, ufc,
  type ClientData, type OtherId, type Quote, type QuoteState,
} from "@/lib/quote";
import { FYR_CONTACT, mailtoUrl, whatsappUrl } from "@/lib/fyr";

/** Today as dd-mm-aaaa, read on the client only (the server renders an empty string). */
function useToday(): string {
  return useSyncExternalStore(
    () => () => {},
    () => {
      const d = new Date();
      return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
    },
    () => "",
  );
}

const CLIENT_FIELDS: { key: keyof ClientData; label: string; type?: string; autoComplete?: string; inputMode?: "tel" | "email" }[] = [
  { key: "rut", label: "RUT empresa" },
  { key: "razon", label: "Razón social", autoComplete: "organization" },
  { key: "giro", label: "Giro" },
  { key: "contacto", label: "Nombre de contacto", autoComplete: "name" },
  { key: "celular", label: "Celular", type: "tel", autoComplete: "tel", inputMode: "tel" },
  { key: "email", label: "Email", type: "email", autoComplete: "email", inputMode: "email" },
  { key: "direccion", label: "Dirección", autoComplete: "street-address" },
  { key: "comuna", label: "Comuna", autoComplete: "address-level3" },
  { key: "ciudad", label: "Ciudad", autoComplete: "address-level2" },
];

export function Cotizador() {
  const [state, setState] = useState<QuoteState>(initialQuote);
  // Raw text of each quantity box, so a field can be cleared while typing; the quote always uses toQty().
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [client, setClient] = useState<ClientData>(EMPTY_CLIENT);
  const today = useToday();
  const quote = useMemo(() => calculate(state), [state]);

  const rutInvalid = client.rut.trim() !== "" && !isValidRut(client.rut);
  const message = quoteMessage(state, client, today);
  const subject = `Solicitud de cotización Plan Contabilidad Simplificada – ${client.razon.trim() || client.contacto.trim() || "Cliente"}`;
  const hasAny = quote.monthly.length > 0 || quote.other.length > 0;

  const draftOf = (key: string, value: number) => drafts[key] ?? String(value);
  const typeQty = (key: string, raw: string) => {
    setDrafts((d) => ({ ...d, [key]: raw }));
    setState((s) => (key === "rem" ? setWorkers(s, raw) : setOtherQty(s, key as OtherId, raw)));
  };
  const commitQty = (key: string) => setDrafts(({ [key]: _, ...rest }) => rest);
  const stepQty = (key: string, current: number, delta: number) => {
    commitQty(key);
    setState((s) => (key === "rem" ? setWorkers(s, current + delta) : setOtherQty(s, key as OtherId, current + delta)));
  };

  return (
    <>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-28 pt-10 print:hidden lg:grid-cols-[1fr_380px] lg:pb-20">
        <div className="space-y-6">
          {/* 1. Plan */}
          <Group n={1} title="Plan" subtitle="Base mensual">
            <ServiceRow
              id="plan" name={PLAN.name} price={ufc(PLAN.price)} unit="mensual"
              checked={state.plan} onChange={(on) => setState((s) => toggle(s, "plan", on))}
              notes={<>Contratación mínima {MIN_CONTRACT_MONTHS} meses.</>}
            />
          </Group>

          {/* 2. Monthly, per worker */}
          <Group n={2} title="Servicios mensuales adicionales" subtitle="Todos por trabajador al mes">
            <ServiceRow
              id="rem" name={MONTHLY[0].name} price={ufc(MONTHLY[0].price)} unit="mensual · por trabajador"
              checked={state.rem} onChange={(on) => setState((s) => toggle(s, "rem", on))}
              qty={<Stepper id="qty-rem" label="Cantidad de trabajadores" disabled={!state.rem}
                value={draftOf("rem", state.workers)} parsed={state.workers}
                onType={(v) => typeQty("rem", v)} onCommit={() => commitQty("rem")}
                onStep={(d) => stepQty("rem", state.workers, d)} suffix="trab." />}
            />
            <ServiceRow
              id="prev" name={MONTHLY[1].name} price={ufc(MONTHLY[1].price)} unit="mensual · por trabajador"
              checked={state.prev && canPrevired(state)} disabled={!canPrevired(state)}
              onChange={(on) => setState((s) => toggle(s, "prev", on))}
              notes={canPrevired(state) ? null : "Requiere seleccionar Remuneraciones."}
              qty={<Linked value={state.workers} />}
            />
            <ServiceRow
              id="dt" name={MONTHLY[2].name} price={ufc(MONTHLY[2].price)} unit="mensual · por trabajador"
              checked={state.dt && canDT(state)} disabled={!canDT(state)}
              onChange={(on) => setState((s) => toggle(s, "dt", on))}
              notes={<>
                {MONTHLY[2].note}{" "}
                {!state.rem ? "Requiere seleccionar Remuneraciones."
                  : state.workers < MIN_WORKERS_DT ? `Se habilita con ${MIN_WORKERS_DT} o más trabajadores.` : null}
              </>}
              qty={<Linked value={state.workers} />}
            />
          </Group>

          {/* 3. Annual / per event */}
          <Group n={3} title="Otros servicios" subtitle="Anuales o por evento · se cobran una vez">
            {OTHER.map((o) => {
              const item = state.other[o.id];
              return (
                <ServiceRow
                  key={o.id} id={o.id} name={o.name} price={ufc(o.price)} unit={o.unit}
                  checked={item.on} onChange={(on) => setState((s) => toggle(s, o.id, on))}
                  qty={<Stepper id={`qty-${o.id}`} label={`Cantidad de ${o.name}`} disabled={!item.on}
                    value={draftOf(o.id, item.qty)} parsed={item.qty}
                    onType={(v) => typeQty(o.id, v)} onCommit={() => commitQty(o.id)}
                    onStep={(d) => stepQty(o.id, item.qty, d)} />}
                />
              );
            })}
          </Group>

          {/* Client data (optional) */}
          <details className="group rounded-2xl border border-line bg-white open:shadow-[var(--shadow-card)]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-semibold text-forest-900">Datos para tu cotización <span className="font-normal text-ink-subtle">(opcional)</span></span>
                <span className="mt-0.5 block text-sm text-ink-muted">Se agregan a tu PDF y a tu mensaje para FyR.</span>
              </span>
              <Plus className="h-5 w-5 shrink-0 text-forest-700 transition-transform group-open:rotate-45" aria-hidden />
            </summary>
            <div className="border-t border-line px-5 pb-5 pt-4">
              <p className="mb-4 flex items-start gap-2 rounded-xl bg-canvas px-3 py-2.5 text-xs text-ink-muted">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-700" aria-hidden />
                Estos datos no se guardan en Tesorero.ai: solo quedan en tu navegador para armar el PDF o el mensaje que tú envías.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {CLIENT_FIELDS.map((f) => (
                  <label key={f.key} className="block text-sm">
                    <span className="font-medium text-forest-900">{f.label}</span>
                    <input
                      type={f.type ?? "text"} autoComplete={f.autoComplete} inputMode={f.inputMode} maxLength={120}
                      value={client[f.key]} onChange={(e) => setClient((c) => ({ ...c, [f.key]: e.target.value }))}
                      aria-invalid={f.key === "rut" && rutInvalid ? true : undefined}
                      aria-describedby={f.key === "rut" && rutInvalid ? "rut-error" : undefined}
                      className={cn("mt-1 block h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none transition focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15",
                        f.key === "rut" && rutInvalid ? "border-danger-700" : "border-line")}
                    />
                    {f.key === "rut" && rutInvalid ? <span id="rut-error" className="mt-1 block text-xs text-danger-700">Revisa el RUT: el dígito verificador no coincide.</span> : null}
                  </label>
                ))}
              </div>
            </div>
          </details>
        </div>

        <Summary quote={quote} state={state} message={message} subject={subject} hasAny={hasAny} />
      </div>

      <MobileTotal quote={quote} />
      <PrintQuote quote={quote} client={client} today={today} />
    </>
  );
}

function Group({ n, title, subtitle, children }: { n: number; title: string; subtitle: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
        <h2 id={id} className="font-semibold text-forest-900">
          <span className="mr-2 font-mono text-xs text-mint-700">{String(n).padStart(2, "0")}</span>{title}
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">{subtitle}</span>
      </div>
      <ul className="divide-y divide-line">{children}</ul>
    </section>
  );
}

function ServiceRow({ id, name, price, unit, checked, disabled = false, onChange, notes, qty }: {
  id: string; name: string; price: string; unit: string; checked: boolean; disabled?: boolean;
  onChange: (on: boolean) => void; notes?: ReactNode; qty?: ReactNode;
}) {
  const noteId = `nota-${id}`;
  return (
    <li className={cn("grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 px-5 py-4 transition-colors sm:grid-cols-[auto_1fr_auto_auto]",
      checked ? "bg-mint-100/40" : "bg-white", disabled && "opacity-60")}>
      <span className="relative grid h-5 w-5 place-items-center">
        <input
          id={`chk-${id}`} type="checkbox" checked={checked} disabled={disabled}
          onChange={(e) => onChange(e.target.checked)} aria-describedby={notes ? noteId : undefined}
          className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-ink-subtle/50 bg-white transition checked:border-forest-900 checked:bg-forest-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700 disabled:cursor-not-allowed"
        />
        <Check className="pointer-events-none absolute h-3.5 w-3.5 text-mint-400 opacity-0 transition peer-checked:opacity-100" strokeWidth={3} aria-hidden />
      </span>
      <div className="min-w-0">
        <label htmlFor={`chk-${id}`} className={cn("font-medium text-forest-900", disabled ? "cursor-not-allowed" : "cursor-pointer")}>{name}</label>
        {notes ? <p id={noteId} className="mt-0.5 text-xs text-ink-muted">{notes}</p> : null}
      </div>
      <p className="col-start-2 text-sm sm:col-start-3 sm:text-right">
        <span className="tabular font-semibold text-forest-900">{price}</span>{" "}
        <span className="text-ink-subtle">{unit}</span>
      </p>
      <div className="col-start-2 sm:col-start-4 sm:w-36 sm:justify-self-end">{qty}</div>
    </li>
  );
}

function Stepper({ id, label, value, parsed, disabled, onType, onCommit, onStep, suffix }: {
  id: string; label: string; value: string; parsed: number; disabled: boolean;
  onType: (v: string) => void; onCommit: () => void; onStep: (delta: number) => void; suffix?: string;
}) {
  const btn = "grid h-9 w-9 place-items-center text-forest-800 transition hover:bg-forest-50 disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className={cn("inline-flex h-9 items-stretch overflow-hidden rounded-lg border border-line bg-white", disabled && "bg-canvas")}>
      <button type="button" className={btn} onClick={() => onStep(-1)} disabled={disabled || parsed <= 1} aria-label={`Restar uno: ${label}`}>
        <Minus className="h-3.5 w-3.5" aria-hidden />
      </button>
      <input
        id={id} type="number" inputMode="numeric" min={1} max={QTY_MAX} step={1} aria-label={label}
        value={value} disabled={disabled}
        onChange={(e) => onType(e.target.value)} onBlur={onCommit}
        className="tabular w-12 border-x border-line bg-transparent text-center text-sm outline-none [appearance:textfield] focus:bg-mint-100/40 disabled:text-ink-subtle [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button type="button" className={btn} onClick={() => onStep(1)} disabled={disabled || parsed >= QTY_MAX} aria-label={`Sumar uno: ${label}`}>
        <Plus className="h-3.5 w-3.5" aria-hidden />
      </button>
      {suffix ? <span className="sr-only">{suffix}</span> : null}
    </div>
  );
}

function Linked({ value }: { value: number }) {
  return (
    <span title="Igual a la cantidad de trabajadores de Remuneraciones"
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-line px-3 text-sm text-ink-muted">
      <Lock className="h-3.5 w-3.5" aria-hidden />
      <output aria-label="Trabajadores (igual a Remuneraciones, no modificable)" className="tabular">{value}</output>
      <span className="text-xs">trab.</span>
    </span>
  );
}

function Summary({ quote, state, message, subject, hasAny }: {
  quote: Quote; state: QuoteState; message: string; subject: string; hasAny: boolean;
}) {
  const status = !hasAny ? "Aún no hay servicios seleccionados."
    : [quote.monthly.length ? `Total mensual ${ufc(quote.totalMonthly)}` : "", quote.other.length ? `Total otros servicios ${ufc(quote.totalOther)}` : ""]
      .filter(Boolean).join(". ") + ".";
  return (
    <aside id="tu-cotizacion" aria-labelledby="sum-title" className="scroll-mt-24 lg:sticky lg:top-6 lg:self-start">
      <div className="overflow-hidden rounded-2xl bg-forest-950 text-white shadow-[var(--shadow-pop)]">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 id="sum-title" className="font-mono text-xs uppercase tracking-[0.2em] text-mint-400">Tu cotización</h2>
          <span className="rounded-full border border-mint-400/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mint-300">Exento de IVA</span>
        </div>

        <div className="space-y-6 px-5 py-5">
          {quote.monthly.length ? (
            <Block title="Pago mensual" lines={quote.monthly} totalLabel="Total mensual" total={quote.totalMonthly} perMonth
              note={`Se utilizará la UF a la fecha de facturación.${quote.minContract ? ` Contratación mínima: ${MIN_CONTRACT_MONTHS} meses.` : ""}`} />
          ) : null}
          {quote.other.length ? (
            <Block title="Otros servicios" lines={quote.other} totalLabel="Total otros servicios" total={quote.totalOther}
              note="Se cobran una vez, cuando se presta cada servicio; no son parte de la cuota mensual." />
          ) : null}
          {!hasAny ? <p className="text-sm text-white/60">Aún no hay servicios seleccionados.</p> : null}
          <p role="status" className="sr-only">{status}</p>
        </div>

        <div className="space-y-2.5 border-t border-white/10 px-5 py-5">
          {state.plan ? (
            <Link href="/registro?plan=esencial"
              className="group flex h-12 items-center justify-between rounded-full bg-mint-500 pl-5 pr-1.5 font-medium text-forest-950 transition hover:bg-mint-400">
              Crear mi cuenta con este plan
              <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-950 text-mint-400 transition group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>
          ) : null}
          <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 text-sm font-medium transition hover:border-mint-400 hover:text-mint-300">
            <MessageCircle className="h-4 w-4" aria-hidden /> Enviar cotización a FyR por WhatsApp
          </a>
          <div className="grid grid-cols-3 gap-2">
            <a href={`tel:${FYR_CONTACT.phone}`} aria-label={`Llamar a FyR al ${FYR_CONTACT.phoneLabel}`}
              className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/15 text-xs text-white/80 transition hover:border-white/40 hover:text-white">
              <Phone className="h-3.5 w-3.5" aria-hidden /> Llamar
            </a>
            <a href={mailtoUrl(subject, message.replace(/\*/g, ""))} aria-label={`Enviar correo a ${FYR_CONTACT.email}`}
              className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/15 text-xs text-white/80 transition hover:border-white/40 hover:text-white">
              <Mail className="h-3.5 w-3.5" aria-hidden /> Correo
            </a>
            <button type="button" onClick={() => window.print()}
              className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/15 text-xs text-white/80 transition hover:border-white/40 hover:text-white">
              <Printer className="h-3.5 w-3.5" aria-hidden /> PDF
            </button>
          </div>
          <p className="pt-1 text-center text-xs text-white/45">
            Atención directa FyR: {FYR_CONTACT.phoneLabel} · {FYR_CONTACT.email}
          </p>
        </div>
      </div>
    </aside>
  );
}

function Block({ title, lines, totalLabel, total, note, perMonth = false }: {
  title: string; lines: Quote["monthly"]; totalLabel: string; total: number; note: string; perMonth?: boolean;
}) {
  return (
    <section>
      <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">{title}</h3>
      <ul className="mt-2 divide-y divide-white/10">
        {lines.map((l) => (
          <li key={l.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
            <span className="text-white/85">
              {l.name}{l.qty && (perMonth || l.qty > 1) ? <span className="text-white/45"> × {l.qty}</span> : null}
            </span>
            <span className="tabular shrink-0 font-medium">{ufc(l.amount)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t border-white/25 pt-3">
        <span className="font-medium">{totalLabel}</span>
        <span key={total} className="tabular animate-[tz-pop_.35s_ease-out] text-2xl font-semibold text-mint-400">
          {ufc(total)}{perMonth ? <span className="text-sm font-normal text-white/50"> / mes</span> : null}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-white/50">{note}</p>
    </section>
  );
}

/** Sticky total on small screens, so the price is visible while choosing services. */
function MobileTotal({ quote }: { quote: Quote }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-forest-950/95 px-5 py-3 text-white backdrop-blur print:hidden lg:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">Total mensual · exento de IVA</p>
          <p className="tabular text-lg font-semibold text-mint-400">{ufc(quote.totalMonthly)}
            {quote.other.length ? <span className="ml-2 text-xs font-normal text-white/55">+ {ufc(quote.totalOther)} otros</span> : null}
          </p>
        </div>
        <a href="#tu-cotizacion" className="rounded-full bg-mint-500 px-4 py-2 text-sm font-medium text-forest-950">Ver cotización</a>
      </div>
    </div>
  );
}

/** Clean, print-only document for "Guardar como PDF". */
function PrintQuote({ quote, client, today }: { quote: Quote; client: ClientData; today: string }) {
  const rows: [string, string][] = ([
    ["Razón social", client.razon], ["RUT", client.rut], ["Giro", client.giro], ["Contacto", client.contacto],
    ["Celular", client.celular], ["Email", client.email], ["Dirección", client.direccion],
    ["Comuna / Ciudad", [client.comuna, client.ciudad].filter((v) => v.trim()).join(", ")],
  ] as [string, string][]).filter(([, v]) => v.trim());
  const table = (title: string, lines: Quote["monthly"], label: string, total: number, perMonth: boolean) => (
    <section className="mt-6 break-inside-avoid">
      <h2 className="border-b-2 border-black pb-1 text-sm font-bold uppercase tracking-wide">{title}</h2>
      <table className="mt-2 w-full text-sm">
        <tbody>
          {lines.map((l) => (
            <tr key={l.id} className="border-b border-neutral-300">
              <td className="py-1.5">{l.name}{l.qty ? ` × ${l.qty}` : ""}{perMonth ? "" : ` (${l.unit})`}</td>
              <td className="py-1.5 text-right tabular">{ufc(l.amount)}</td>
            </tr>
          ))}
          <tr><td className="pt-2 font-bold">{label}</td><td className="pt-2 text-right font-bold tabular">{ufc(total)}{perMonth ? " / mes" : ""}</td></tr>
        </tbody>
      </table>
    </section>
  );
  return (
    <div className="hidden text-black print:block">
      <header className="flex items-start justify-between border-b border-black pb-3">
        <div>
          <p className="text-lg font-bold">Cotización · Plan Contabilidad Simplificada</p>
          <p className="text-sm">Tesorero.ai × {FYR_CONTACT.legalName}</p>
        </div>
        <p className="text-sm">Fecha: {today}</p>
      </header>
      {rows.length ? (
        <section className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          {rows.map(([k, v]) => <p key={k}><span className="font-semibold">{k}:</span> {v}</p>)}
        </section>
      ) : null}
      {quote.monthly.length ? table("Pago mensual", quote.monthly, "Total mensual", quote.totalMonthly, true) : null}
      {quote.other.length ? table("Otros servicios (anuales o por evento)", quote.other, "Total otros servicios", quote.totalOther, false) : null}
      <p className="mt-6 text-xs">
        Valores en UF, exentos de IVA. Se utilizará el valor de la UF a la fecha de facturación.
        {quote.minContract ? ` Contratación mínima del plan: ${MIN_CONTRACT_MONTHS} meses.` : ""} Los servicios anuales o por evento se cobran una vez, al prestarse.
      </p>
      <p className="mt-4 text-xs">Contacto FyR: {FYR_CONTACT.phoneLabel} · {FYR_CONTACT.email} · {FYR_CONTACT.webLabel}</p>
    </div>
  );
}
