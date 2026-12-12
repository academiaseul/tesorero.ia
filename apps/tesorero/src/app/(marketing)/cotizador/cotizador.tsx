"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Check, Copy, Lock, Mail, MessageCircle, Minus, Phone, Plus, Printer, Send } from "lucide-react";
import { cn, isValidRut } from "@tesorero/ui";
import type { Locale } from "@/lib/i18n";
import {
  CLIENT_KEYS, EMPTY_CLIENT, MONTHLY, OTHER, PLAN, QTY_MAX, QUOTE_TEXT, SERVICE_TEXT, UNIT_TEXT, calculate, canDT, canPrevired,
  dtSuspended, decodeQuote, encodeQuote, quoteDate, quoteMessage, setOtherQty, setWorkers, showQty, toggle, ufc,
  type ClientData, type OtherId, type Quote, type QuoteLine, type QuoteState, type Unit,
} from "@/lib/quote";
import { CONTACT_INBOX, FYR_CONTACT, MAILTO_MAX, isEmail, mailtoUrl, whatsappUrl } from "@/lib/fyr";
import { MESSAGES, type CotizadorMessages } from "./messages";

/**
 * Today as yyyy-mm-dd (an `<input type="date">` value), read on the client only: the server renders ""
 * so its HTML never disagrees with the visitor's clock or time zone.
 */
function useToday(): string {
  return useSyncExternalStore(
    () => () => {},
    () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    },
    () => "",
  );
}

/** Site origin, client only (the server renders ""), for absolute share links. */
function useOrigin(): string {
  return useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
}

/** Input hints per client field. The order on screen is FyR's (CLIENT_KEYS). */
const CLIENT_INPUT: Record<keyof ClientData, {
  type?: string; autoComplete?: string; inputMode?: "tel" | "email"; maxLength?: number;
}> = {
  rut: {},
  razon: { autoComplete: "organization" },
  giro: {},
  direccion: { autoComplete: "street-address", maxLength: 200 },
  comuna: { autoComplete: "address-level3", maxLength: 80 },
  ciudad: { autoComplete: "address-level2", maxLength: 80 },
  celular: { type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 20 },
  email: { type: "email", autoComplete: "email", inputMode: "email", maxLength: 254 },
  contacto: { autoComplete: "name" },
};

const inputClass = "mt-1 block h-10 w-full min-w-0 rounded-lg border bg-white px-3 text-sm transition focus:border-forest-700";

/**
 * The quote starts from the page URL (a shared link, or a history entry restored by Back/Forward),
 * read through the router so server and client agree; decodeQuote validates it.
 */
export function Cotizador({ locale }: { locale: Locale }) {
  const t = MESSAGES[locale];
  const names = SERVICE_TEXT[locale];
  const units = UNIT_TEXT[locale];
  const params = useSearchParams();
  const [state, setState] = useState<QuoteState>(() => decodeQuote(params));
  // Only an empty box keeps its own text while typing; anything else shows exactly what is quoted.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [client, setClient] = useState<ClientData>(EMPTY_CLIENT);
  const [rutTouched, setRutTouched] = useState(false);
  // The quote date is today until the user picks another; null = not picked (follows today).
  const today = useToday();
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const dateValue = pickedDate ?? today;
  const date = quoteDate(dateValue, locale);
  const origin = useOrigin();
  const quote = useMemo(() => calculate(state), [state]);
  const query = encodeQuote(state);

  // Keep the address bar equal to the current quote, so the page URL itself is the shareable link.
  // The quote on screen wins (a link to /cotizador keeps it). Nothing is written while the two
  // already agree, which is always the case on mount: Next.js patches history in a later effect, and
  // a native replaceState before that would erase the router's state and break Back.
  const urlQuery = encodeQuote(decodeQuote(params));
  useEffect(() => {
    if (urlQuery === query) return;
    const { pathname, hash } = window.location;
    window.history.replaceState(null, "", `${pathname}${query ? `?${query}` : ""}${hash}`);
  }, [query, urlQuery]);

  // Links a visitor shares carry their language (the proxy stores it and drops it from the URL), so
  // the recipient reads the page in the language the message was written in. Links sent to FyR
  // (WhatsApp and the request e-mail) carry none: FyR works in Spanish, the site's default.
  const quoteUrl = (lang: Locale | null) => {
    const params = [lang ? `lang=${lang}` : "", query].filter(Boolean).join("&");
    return origin ? `${origin}/cotizador${params ? `?${params}` : ""}` : "";
  };
  const shareUrl = quoteUrl(locale);
  const fyrUrl = quoteUrl(null);

  const rutError = rutTouched && client.rut.trim() !== "" && !isValidRut(client.rut);
  const who = client.razon.trim() || client.contacto.trim();
  const linkFor = (to: "fyr" | "contact") => (to === "fyr" ? fyrUrl : shareUrl) || undefined;
  const whatsappText = quoteMessage(state, client, date, { locale, link: linkFor("fyr") });
  /** mailto with the full quote; falls back to a compact body when the URL would be too long for mail apps. */
  const mailto = (subject: string, to: "fyr" | "contact", addr?: { to?: string; cc?: string }) => {
    const link = linkFor(to);
    const full = mailtoUrl(subject, quoteMessage(state, client, date, { locale, markdown: false, to, link }), addr);
    return full.length <= MAILTO_MAX ? full
      : mailtoUrl(subject, quoteMessage(state, client, date, { locale, markdown: false, compact: true, to, link }), addr);
  };
  // Quote requests go to the site's contact inbox (FyR's until NEXT_PUBLIC_CONTACT_EMAIL is set), copying FyR otherwise.
  const mailHref = mailto(t.mailSubject(who || t.mailWho), "fyr",
    { to: CONTACT_INBOX.email, cc: CONTACT_INBOX.own ? FYR_CONTACT.email : undefined });
  const contactMailHref = (to: string, cc: boolean) =>
    mailto(t.share.subject(who), "contact", { to, cc: cc ? CONTACT_INBOX.email : undefined });

  const apply = (key: string, value: unknown) =>
    setState((s) => (key === "rem" ? setWorkers(s, value) : setOtherQty(s, key as OtherId, value)));
  const qtyValue = (key: string, value: number) => drafts[key] ?? String(value);
  const typeQty = (key: string, raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, String(QTY_MAX).length);
    setDrafts(({ [key]: _, ...rest }) => (digits === "" ? { ...rest, [key]: "" } : rest));
    apply(key, digits);
  };
  const commitQty = (key: string) => setDrafts(({ [key]: _, ...rest }) => rest);
  const stepQty = (key: string, current: number, delta: number) => {
    commitQty(key);
    apply(key, current + delta);
  };
  const unitLabel = (u: Unit, perWorker = false) => (perWorker ? `${units[u]} · ${t.perWorker}` : units[u]);

  const [rem, prev, dt] = MONTHLY;
  const suspended = dtSuspended(state);

  return (
    <>
      <div data-mobile-total className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 pb-28 pt-10 print:hidden lg:grid-cols-[1fr_380px] lg:pb-20">
        <div className="space-y-6">
          {/* First, like FyR's own cotizador: what FyR needs to prepare the company's information with the SII. */}
          <section aria-labelledby="cli-title" className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
              <h2 id="cli-title" className="font-semibold text-forest-900">{t.clientTitle}</h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">{t.optional}</span>
            </div>
            <div className="px-5 pb-5 pt-4">
              <p className="text-sm text-ink-muted">{t.clientLead}</p>
              <p className="mb-4 mt-3 flex items-start gap-2 rounded-xl bg-canvas px-3 py-2.5 text-xs text-ink-muted">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-700" aria-hidden />
                {t.privacy}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="min-w-0 text-sm">
                  <label htmlFor="cli-fecha" className="font-medium text-forest-900">{t.dateLabel}</label>
                  <input
                    id="cli-fecha" type="date" value={dateValue}
                    // Keeps the year at 4 digits (quoteDate's format), so the message and PDF never lose the date.
                    max="9999-12-31"
                    onChange={(e) => setPickedDate(e.target.value)}
                    // Left empty, the date goes back to today: a quote always carries one.
                    onBlur={(e) => { if (!e.target.value) setPickedDate(null); }}
                    className={cn(inputClass, "border-line [&::-webkit-date-and-time-value]:text-left")}
                  />
                </div>
                {CLIENT_KEYS.map((key, i) => {
                  const f = CLIENT_INPUT[key];
                  const isRut = key === "rut";
                  const invalid = isRut && rutError;
                  return (
                    // The date sits alone on the first row; the client's details start on the next one.
                    <div key={key} className={cn("min-w-0 text-sm", i === 0 && "sm:col-start-1")}>
                      <label htmlFor={`cli-${key}`} className="font-medium text-forest-900">{t.fields[key]}</label>
                      <input
                        id={`cli-${key}`} type={f.type ?? "text"} autoComplete={f.autoComplete} inputMode={f.inputMode}
                        maxLength={f.maxLength ?? 120}
                        value={client[key]}
                        onChange={(e) => {
                          const v = e.target.value;
                          setClient((c) => ({ ...c, [key]: v }));
                          if (isRut) setRutTouched(false);
                        }}
                        onBlur={isRut ? () => setRutTouched(true) : undefined}
                        placeholder={isRut ? "76.123.456-0" : undefined}
                        aria-invalid={invalid ? true : undefined}
                        aria-describedby={invalid ? "rut-error" : undefined}
                        className={cn(inputClass, invalid ? "border-danger-700" : "border-line")}
                      />
                      {invalid ? <p id="rut-error" role="alert" className="mt-1 text-xs text-danger-700">{t.rutError}</p> : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <Group n={1} title={t.groups.plan.title} subtitle={t.groups.plan.subtitle}>
            <ServiceRow
              id="plan" name={names.plan.name} description={names.plan.note}
              price={ufc(PLAN.price, locale)} unit={unitLabel(PLAN.unit)}
              checked={state.plan} onChange={(on) => setState((s) => toggle(s, "plan", on))}
              rule={t.minContractNote}
            />
          </Group>

          <Group n={2} title={t.groups.monthly.title} subtitle={t.groups.monthly.subtitle}>
            <ServiceRow
              id="rem" name={names.rem.name} description={names.rem.note}
              price={ufc(rem.price, locale)} unit={unitLabel(rem.unit, true)}
              checked={state.rem} onChange={(on) => setState((s) => toggle(s, "rem", on))}
              qty={<Stepper id="qty-rem" t={t} label={t.workersLabel} disabled={!state.rem}
                value={qtyValue("rem", state.workers)} parsed={state.workers}
                onType={(v) => typeQty("rem", v)} onCommit={() => commitQty("rem")}
                onStep={(d) => stepQty("rem", state.workers, d)} />}
            />
            <ServiceRow
              id="prev" name={names.prev.name} description={names.prev.note}
              price={ufc(prev.price, locale)} unit={unitLabel(prev.unit, true)}
              checked={state.prev && state.rem} unavailable={!canPrevired(state)}
              onChange={(on) => setState((s) => toggle(s, "prev", on))}
              rule={canPrevired(state) ? null : t.needsRem}
              qty={<Linked t={t} name={names.prev.name} value={state.workers} active={state.rem} />}
            />
            <ServiceRow
              id="dt" name={names.dt.name} description={names.dt.note}
              price={ufc(dt.price, locale)} unit={unitLabel(dt.unit, true)}
              checked={state.dt && state.rem} unavailable={!canDT(state) && !suspended}
              onChange={(on) => setState((s) => toggle(s, "dt", on))}
              rule={!state.rem ? t.needsRem
                : suspended ? t.dtSuspended(state.workers)
                : !canDT(state) ? t.dtLocked(state.workers) : null}
              qty={<Linked t={t} name={names.dt.name} value={state.workers} active={state.rem} />}
            />
          </Group>

          <Group n={3} title={t.groups.other.title} subtitle={t.groups.other.subtitle}>
            {OTHER.map((o) => {
              const item = state.other[o.id];
              return (
                <ServiceRow
                  key={o.id} id={o.id} name={names[o.id].name} description={names[o.id].note}
                  price={ufc(o.price, locale)} unit={unitLabel(o.unit)}
                  checked={item.on} onChange={(on) => setState((s) => toggle(s, o.id, on))}
                  qty={<Stepper id={`qty-${o.id}`} t={t} label={t.qtyLabel(names[o.id].name)} disabled={!item.on}
                    value={qtyValue(o.id, item.qty)} parsed={item.qty}
                    onType={(v) => typeQty(o.id, v)} onCommit={() => commitQty(o.id)}
                    onStep={(d) => stepQty(o.id, item.qty, d)} />}
                />
              );
            })}
          </Group>
        </div>

        <Summary t={t} locale={locale} quote={quote} plan={state.plan} whatsappText={whatsappText} mailHref={mailHref} names={names}
          share={<ShareBox t={t} disabled={quote.empty} shareUrl={shareUrl} contactMailHref={contactMailHref} />} />
      </div>

      <MobileTotal t={t} locale={locale} quote={quote} />
      <PrintQuote t={t} locale={locale} quote={quote} plan={state.plan} client={client} date={date} names={names} shareUrl={shareUrl} />
    </>
  );
}

function Group({ n, title, subtitle, children }: { n: number; title: string; subtitle: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
        <h2 id={id} className="font-semibold text-forest-900">
          <span className="mr-2 font-mono text-xs text-forest-700">{String(n).padStart(2, "0")}</span>{title}
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">{subtitle}</span>
      </div>
      <ul className="divide-y divide-line">{children}</ul>
    </section>
  );
}

/**
 * One service. `unavailable` rows stay focusable (aria-disabled) so keyboard and screen-reader users
 * can reach the explanation of why; the change is simply ignored.
 */
function ServiceRow({ id, name, description, price, unit, checked, unavailable = false, onChange, rule, qty }: {
  id: string; name: string; description: string; price: string; unit: string; checked: boolean; unavailable?: boolean;
  onChange: (on: boolean) => void; rule?: ReactNode; qty?: ReactNode;
}) {
  const describedBy = [`precio-${id}`, `desc-${id}`, rule ? `regla-${id}` : ""].filter(Boolean).join(" ");
  const dim = unavailable && "opacity-60";
  return (
    <li className={cn("grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-2 px-5 py-4 transition-colors sm:grid-cols-[auto_1fr_auto_auto] sm:items-center",
      checked ? "bg-mint-100/40" : "bg-white")}>
      <span className={cn("relative mt-0.5 grid h-5 w-5 place-items-center sm:mt-0", dim)}>
        <input
          id={`chk-${id}`} type="checkbox" checked={checked}
          aria-disabled={unavailable || undefined} aria-describedby={describedBy}
          onChange={(e) => { if (!unavailable) onChange(e.target.checked); }}
          className={cn("peer h-5 w-5 appearance-none rounded-md border-2 border-ink-subtle bg-white transition checked:border-forest-900 checked:bg-forest-900",
            unavailable ? "cursor-not-allowed" : "cursor-pointer")}
        />
        <Check className="pointer-events-none absolute h-3.5 w-3.5 text-mint-400 opacity-0 transition peer-checked:opacity-100" strokeWidth={3} aria-hidden />
      </span>
      <div className="min-w-0">
        <label htmlFor={`chk-${id}`} className={cn("font-medium text-forest-900", unavailable ? "cursor-not-allowed" : "cursor-pointer", dim)}>{name}</label>
        <p id={`desc-${id}`} className="mt-0.5 text-xs text-ink-muted">{description}</p>
        {rule ? <p id={`regla-${id}`} className="mt-1 text-xs font-medium text-forest-800">{rule}</p> : null}
      </div>
      <p id={`precio-${id}`} className={cn("col-start-2 text-sm sm:col-start-3 sm:text-right", dim)}>
        <span className="tabular font-semibold text-forest-900">{price}</span>{" "}
        <span className="text-ink-muted">{unit}</span>
      </p>
      <div className="col-start-2 sm:col-start-4 sm:w-36 sm:justify-self-end">{qty}</div>
    </li>
  );
}

function Stepper({ id, t, label, value, parsed, disabled, onType, onCommit, onStep }: {
  id: string; t: CotizadorMessages; label: string; value: string; parsed: number; disabled: boolean;
  onType: (v: string) => void; onCommit: () => void; onStep: (delta: number) => void;
}) {
  // At a limit the button stays focusable (aria-disabled) so keyboard focus is never dropped.
  const atMin = parsed <= 1;
  const atMax = parsed >= QTY_MAX;
  const btn = "grid h-9 w-9 place-items-center text-forest-800 transition hover:bg-forest-50 focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:[&>svg]:opacity-40";
  return (
    <div className={cn("inline-flex h-9 items-stretch rounded-lg border border-line", disabled ? "bg-canvas" : "bg-white")}>
      <button type="button" className={cn(btn, "rounded-l-[7px]")} disabled={disabled} aria-disabled={atMin || undefined}
        onClick={() => { if (!atMin) onStep(-1); }} aria-label={t.minus(label)}>
        <Minus className="h-3.5 w-3.5" aria-hidden />
      </button>
      <input
        id={id} type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" aria-label={label}
        value={value} disabled={disabled} maxLength={String(QTY_MAX).length}
        onChange={(e) => onType(e.target.value)} onBlur={onCommit}
        className="tabular w-12 border-x border-line bg-transparent text-center text-sm focus:bg-mint-100/40 focus-visible:outline-offset-[-2px] focus-visible:outline-forest-700 disabled:text-ink-muted"
      />
      <button type="button" className={cn(btn, "rounded-r-[7px]")} disabled={disabled} aria-disabled={atMax || undefined}
        onClick={() => { if (!atMax) onStep(1); }} aria-label={t.plus(label)}>
        <Plus className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}

function Linked({ t, name, value, active }: { t: CotizadorMessages; name: string; value: number; active: boolean }) {
  return (
    <span title={t.linkedTitle}
      className={cn("inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-line px-3 text-sm text-ink-muted", !active && "opacity-60")}>
      <Lock className="h-3.5 w-3.5" aria-hidden />
      <span aria-hidden className="tabular">{value}</span>
      <span aria-hidden className="text-xs">{t.workersShort}</span>
      <span className="sr-only">{t.linkedLabel(name, value)}</span>
    </span>
  );
}

type Names = (typeof SERVICE_TEXT)["es"];

function Summary({ t, locale, quote, plan, whatsappText, mailHref, names, share }: {
  t: CotizadorMessages; locale: Locale; quote: Quote; plan: boolean; whatsappText: string; mailHref: string; names: Names;
  share: ReactNode;
}) {
  const status = quote.empty ? t.empty
    : [quote.monthly.length ? `${t.totalMonthly} ${ufc(quote.totalMonthly, locale)}` : "",
      quote.other.length ? `${t.totalOther} ${ufc(quote.totalOther, locale)}` : ""].filter(Boolean).join(". ") + ".";
  const small = "flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/15 text-xs text-white/80 transition";
  const off = "pointer-events-none opacity-40";
  return (
    <aside id="tu-cotizacion" aria-labelledby="sum-title" className="scroll-mt-24 lg:sticky lg:top-6 lg:self-start">
      <div className="overflow-hidden rounded-2xl bg-forest-950 text-white shadow-[var(--shadow-pop)]">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 id="sum-title" className="font-mono text-xs uppercase tracking-[0.2em] text-mint-400">{t.summaryTitle}</h2>
          <span className="rounded-full border border-mint-400/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mint-300">{t.vatExempt}</span>
        </div>

        <div className="space-y-6 px-5 py-5">
          {quote.monthly.length ? (
            <Block t={t} locale={locale} names={names} title={t.monthlyBlock} lines={quote.monthly} totalLabel={t.totalMonthly}
              total={quote.totalMonthly} perMonth note={`${t.ufNote}${quote.minContract ? ` ${t.minContract}` : ""}`} />
          ) : null}
          {quote.other.length ? (
            <Block t={t} locale={locale} names={names} title={t.otherBlock} lines={quote.other} totalLabel={t.totalOther}
              total={quote.totalOther} note={t.onceNote} />
          ) : null}
          {quote.empty ? <p className="text-sm text-white/70">{t.empty}</p> : null}
          <p role="status" className="sr-only">{status}</p>
        </div>

        <div className="space-y-2.5 border-t border-white/10 px-5 py-5">
          {plan ? (
            <>
              <Link href="/registro?plan=esencial"
                className="group flex h-12 items-center justify-between rounded-full bg-mint-500 pl-5 pr-1.5 font-medium text-forest-950 transition hover:bg-mint-400">
                {t.ctaAccount}
                <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-950 text-mint-400 transition group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </Link>
              {quote.monthly.length > 1 || quote.other.length ? <p className="px-2 text-center text-xs text-white/60">{t.ctaAccountNote}</p> : null}
            </>
          ) : null}
          {quote.empty ? <p id="empty-hint" className="text-center text-xs text-white/70">{t.emptyHint}</p> : null}
          {quote.empty ? (
            <a role="link" aria-disabled="true" aria-describedby="empty-hint" className={cn("flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 text-sm font-medium", off)}>
              <MessageCircle className="h-4 w-4" aria-hidden /> {t.whatsapp}
            </a>
          ) : (
            <a href={whatsappUrl(whatsappText)} target="_blank" rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 text-sm font-medium transition hover:border-mint-400 hover:text-mint-300">
              <MessageCircle className="h-4 w-4" aria-hidden /> {t.whatsapp}
            </a>
          )}
          <div className="grid grid-cols-3 gap-2">
            <a href={`tel:${FYR_CONTACT.phone}`} aria-label={t.callLabel(FYR_CONTACT.phoneLabel)}
              className={cn(small, "hover:border-white/40 hover:text-white")}>
              <Phone className="h-3.5 w-3.5" aria-hidden /> {t.call}
            </a>
            {quote.empty ? (
              <a role="link" aria-disabled="true" aria-describedby="empty-hint" className={cn(small, off)}><Mail className="h-3.5 w-3.5" aria-hidden /> {t.mail}</a>
            ) : (
              <a href={mailHref} aria-label={t.mailLabel(CONTACT_INBOX.email)} className={cn(small, "hover:border-white/40 hover:text-white")}>
                <Mail className="h-3.5 w-3.5" aria-hidden /> {t.mail}
              </a>
            )}
            <button type="button" onClick={() => window.print()} disabled={quote.empty} aria-label={t.pdfLabel}
              className={cn(small, "hover:border-white/40 hover:text-white disabled:pointer-events-none disabled:opacity-40")}>
              <Printer className="h-3.5 w-3.5" aria-hidden /> {t.pdf}
            </button>
          </div>
          <p className="pt-1 text-center text-xs text-white/60">
            {t.direct} {FYR_CONTACT.phoneLabel} · {FYR_CONTACT.email}
          </p>
          <p className="text-center text-xs text-white/60">
            <a href={FYR_CONTACT.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-4 hover:text-white">
              {FYR_CONTACT.addressShort}
            </a>
          </p>
        </div>
        {share}
      </div>
    </aside>
  );
}

/**
 * Send the quote to any contact by e-mail (opens the user's mail app; nothing is sent by Tesorero.ai)
 * and copy its link. The link holds services and quantities only.
 */
function ShareBox({ t, disabled, shareUrl, contactMailHref }: {
  t: CotizadorMessages; disabled: boolean; shareUrl: string; contactMailHref: (to: string, cc: boolean) => string;
}) {
  const s = t.share;
  const [to, setTo] = useState("");
  const [cc, setCc] = useState(false);
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // Remember which link was copied, so the message disappears when the quote (and its link) changes.
  const [copied, setCopied] = useState<{ url: string; ok: boolean } | null>(null);
  const valid = isEmail(to);
  const blank = to.trim() === "";
  const error = submitted && blank ? s.empty : (touched || submitted) && !blank && !valid ? s.invalid : "";

  const send = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (disabled) return;
    if (!valid) {
      document.getElementById("share-to")?.focus();
      return;
    }
    window.location.href = contactMailHref(to, cc);
  };
  const copyLink = async () => {
    setCopied(null); // clear first, so a repeat copy is announced again
    let ok: boolean;
    try {
      await navigator.clipboard.writeText(shareUrl);
      ok = true;
    } catch {
      // Older browsers or no clipboard permission: copy from the selected read-only field instead.
      const input = document.getElementById("share-link") as HTMLInputElement | null;
      input?.select();
      ok = Boolean(input && document.execCommand("copy"));
    }
    setCopied({ url: shareUrl, ok });
  };
  const field = "h-10 min-w-0 flex-1 rounded-full border bg-white/[0.06] px-4 text-sm text-white placeholder:text-white/60 focus:border-mint-400 disabled:opacity-40";

  return (
    <section aria-labelledby="share-title" className="space-y-4 border-t border-white/10 px-5 py-5">
      <h3 id="share-title" className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">{s.title}</h3>

      <form onSubmit={send} noValidate className="space-y-2">
        <label htmlFor="share-to" className="block text-sm font-medium">{s.toLabel}</label>
        <div className="flex gap-2">
          <input
            id="share-to" type="email" inputMode="email" autoComplete="off" maxLength={254} placeholder={s.toPlaceholder}
            value={to} disabled={disabled}
            onChange={(e) => { setTo(e.target.value); setTouched(false); setSubmitted(false); }} onBlur={() => setTouched(true)}
            aria-invalid={error ? true : undefined} aria-describedby={error ? "share-to-error share-note" : "share-note"}
            className={cn(field, error ? "border-danger-100" : "border-white/40")}
          />
          <button type="submit" disabled={disabled} aria-describedby="share-note"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-medium text-forest-950 transition hover:bg-mint-300 disabled:pointer-events-none disabled:opacity-40">
            <Send className="h-3.5 w-3.5" aria-hidden /> {s.send}
          </button>
        </div>
        {error ? <p id="share-to-error" role="alert" className="text-xs text-danger-100">{error}</p> : null}
        <label className="flex items-center gap-2 text-xs text-white/80">
          <input type="checkbox" checked={cc} disabled={disabled} onChange={(e) => setCc(e.target.checked)} className="h-4 w-4 accent-mint-500" />
          {s.ccInbox(CONTACT_INBOX.name, CONTACT_INBOX.email)}
        </label>
        <p id="share-note" className="text-xs text-white/60">{s.sendNote}</p>
      </form>

      <div className="space-y-2">
        <label htmlFor="share-link" className="block text-sm font-medium">{s.linkLabel}</label>
        <div className="flex gap-2">
          <input id="share-link" readOnly value={shareUrl} disabled={disabled} onFocus={(e) => e.currentTarget.select()}
            aria-describedby="share-link-note" className={cn(field, "border-white/40 font-mono text-xs")} />
          <button type="button" onClick={copyLink} disabled={disabled || !shareUrl} aria-describedby="share-link-note"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-4 text-sm transition hover:border-white/50 disabled:pointer-events-none disabled:opacity-40">
            <Copy className="h-3.5 w-3.5" aria-hidden /> {s.copy}
          </button>
        </div>
        <p role="status" className="min-h-4 text-xs text-mint-300">{copied && copied.url === shareUrl ? (copied.ok ? s.copied : s.copyFailed) : ""}</p>
        <p id="share-link-note" className="text-xs text-white/60">{s.linkNote}</p>
      </div>
    </section>
  );
}

function qtyText(l: QuoteLine, t: CotizadorMessages) {
  return showQty(l) ? ` × ${l.qty}${l.perWorker ? ` ${t.workersShort}` : ""}` : "";
}

function Block({ t, locale, names, title, lines, totalLabel, total, note, perMonth = false }: {
  t: CotizadorMessages; locale: Locale; names: Names; title: string; lines: QuoteLine[]; totalLabel: string; total: number;
  note: string; perMonth?: boolean;
}) {
  return (
    <section>
      <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">{title}</h3>
      <ul className="mt-2 divide-y divide-white/10">
        {lines.map((l) => (
          <li key={l.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
            <span className="text-white/85">
              {names[l.id].name}<span className="text-white/60">{qtyText(l, t)}</span>
            </span>
            <span className="tabular shrink-0 font-medium">{ufc(l.amount, locale)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t border-white/25 pt-3">
        <span className="font-medium">{totalLabel}</span>
        <span key={total} className="tabular animate-[tz-pop_.35s_ease-out] text-2xl font-semibold text-mint-400">
          {ufc(total, locale)}{perMonth ? <span className="text-sm font-normal text-white/60"> {t.perMonth}</span> : null}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-white/60">{note}</p>
    </section>
  );
}

/** Sticky total on small screens, so the price is visible while choosing services. */
function MobileTotal({ t, locale, quote }: { t: CotizadorMessages; locale: Locale; quote: Quote }) {
  const monthly = quote.monthly.length > 0;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-forest-950/95 px-5 py-3 text-white backdrop-blur print:hidden lg:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        {quote.empty ? (
          <p className="text-sm text-white/80">{t.empty}</p>
        ) : (
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/60">{monthly ? t.mobileMonthly : t.mobileOther}</p>
            <p className="tabular text-lg font-semibold text-mint-400">
              {ufc(monthly ? quote.totalMonthly : quote.totalOther, locale)}
              {monthly && quote.other.length
                ? <span className="block text-xs font-normal text-white/70">+ {ufc(quote.totalOther, locale)} {t.mobileOthers}</span> : null}
            </p>
          </div>
        )}
        <a href="#tu-cotizacion" className="shrink-0 rounded-full bg-mint-500 px-4 py-2 text-sm font-medium text-forest-950">{t.mobileSee}</a>
      </div>
    </div>
  );
}

/** Clean, print-only document for "Guardar como PDF". */
function PrintQuote({ t, locale, quote, plan, client, date, names, shareUrl }: {
  t: CotizadorMessages; locale: Locale; quote: Quote; plan: boolean; client: ClientData; date: string; names: Names;
  shareUrl: string;
}) {
  // Same labels and order (FyR's) as the WhatsApp / e-mail message; only the fields that were filled in.
  const labels = QUOTE_TEXT[locale].fields;
  const rows = CLIENT_KEYS.map((k) => [k, labels[k], client[k].trim()] as const).filter(([, , v]) => v);
  const units = UNIT_TEXT[locale];
  const table = (title: string, lines: QuoteLine[], label: string, total: number, perMonth: boolean) => (
    <section className="mt-6 break-inside-avoid">
      <h2 className="border-b-2 border-black pb-1 text-sm font-bold uppercase tracking-wide">{title}</h2>
      <table className="mt-2 w-full text-sm">
        <tbody>
          {lines.map((l) => (
            <tr key={l.id} className="border-b border-neutral-300">
              <td className="py-1.5">{names[l.id].name}{qtyText(l, t)}{perMonth ? "" : ` (${units[l.unit]})`}</td>
              <td className="py-1.5 text-right tabular">{ufc(l.amount, locale)}</td>
            </tr>
          ))}
          <tr><td className="pt-2 font-bold">{label}</td><td className="pt-2 text-right font-bold tabular">{ufc(total, locale)}{perMonth ? ` ${t.perMonth}` : ""}</td></tr>
        </tbody>
      </table>
    </section>
  );
  return (
    <div className="hidden text-black print:block">
      <header className="flex items-start justify-between border-b border-black pb-3">
        <div>
          <p className="text-lg font-bold">{plan ? t.printTitlePlan : t.printTitleGeneric}</p>
          <p className="text-sm">Tesorero.ai × {FYR_CONTACT.legalName}</p>
        </div>
        {date ? <p className="text-sm">{t.printDate} {date}</p> : null}
      </header>
      {rows.length ? (
        <section className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          {rows.map(([k, label, v]) => <p key={k} className="break-words"><span className="font-semibold">{label}:</span> {v}</p>)}
        </section>
      ) : null}
      {quote.monthly.length ? table(t.monthlyBlock, quote.monthly, t.totalMonthly, quote.totalMonthly, true) : null}
      {quote.other.length ? table(t.printOtherTitle, quote.other, t.totalOther, quote.totalOther, false) : null}
      {quote.empty ? <p className="mt-6 text-sm">{t.empty}</p> : null}
      <p className="mt-6 text-xs">
        {t.printFooter}{quote.minContract ? t.printMin : ""}{quote.other.length ? t.printOnce : ""}
      </p>
      <p className="mt-4 text-xs">{t.printContact} {FYR_CONTACT.phoneLabel} · {FYR_CONTACT.email} · {FYR_CONTACT.webLabel}</p>
      <p className="mt-1 text-xs">{FYR_CONTACT.address}</p>
      {shareUrl && !quote.empty ? <p className="mt-1 break-all text-xs">{t.printLink} {shareUrl}</p> : null}
    </div>
  );
}
