/**
 * FyR "Plan Contabilidad Simplificada" quote engine. Pure and deterministic.
 * Rules and prices: docs/COTIZADOR.md (source: FyR's own cotizador). Amounts are integers in
 * hundredths of UF (150 = 1,50 UF) so sums never pick up floating-point error.
 * The engine is language-neutral; all visible text lives in SERVICE_TEXT / QUOTE_TEXT.
 */
import type { Dict, Locale } from "./i18n";

export type Unit = "monthly" | "yearly" | "event";

export type ServiceId = "plan" | "rem" | "prev" | "dt" | OtherId;
export type OtherId = "f22" | "bal" | "ctr" | "anx" | "fin" | "ini" | "ver" | "dom" | "giro";

export type Service<I extends ServiceId = ServiceId> = { id: I; price: number; unit: Unit };

export const PLAN = { id: "plan", price: 150, unit: "monthly" } as const satisfies Service<"plan">;

export const MONTHLY = [
  { id: "rem", price: 40, unit: "monthly" },
  { id: "prev", price: 30, unit: "monthly" },
  { id: "dt", price: 10, unit: "monthly" },
] as const satisfies readonly Service<"rem" | "prev" | "dt">[];

export const OTHER = [
  { id: "f22", price: 600, unit: "yearly" },
  { id: "bal", price: 600, unit: "yearly" },
  { id: "ctr", price: 50, unit: "event" },
  { id: "anx", price: 50, unit: "event" },
  { id: "fin", price: 200, unit: "event" },
  { id: "ini", price: 200, unit: "event" },
  { id: "ver", price: 200, unit: "event" },
  { id: "dom", price: 200, unit: "event" },
  { id: "giro", price: 200, unit: "event" },
] as const satisfies readonly Service<OtherId>[];

export const MIN_WORKERS_DT = 5;
export const QTY_MAX = 9999;
export const MIN_CONTRACT_MONTHS = 6;
export const MAX_ANNUAL_SALES_UF = 1300;

export type QuoteState = {
  plan: boolean;
  rem: boolean;
  prev: boolean;
  dt: boolean;
  workers: number;
  other: Record<OtherId, { on: boolean; qty: number }>;
};

export function initialQuote(): QuoteState {
  return {
    plan: true, rem: false, prev: false, dt: false, workers: 1,
    other: Object.fromEntries(OTHER.map((s) => [s.id, { on: false, qty: 1 }])) as QuoteState["other"],
  };
}

/** Integer in 1…9999; anything empty, non-numeric or below 1 becomes 1. */
export function toQty(value: unknown): number {
  const n = typeof value === "number" ? Math.trunc(value) : parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, QTY_MAX);
}

export const canPrevired = (s: QuoteState) => s.rem;
export const canDT = (s: QuoteState) => s.rem && toQty(s.workers) >= MIN_WORKERS_DT;
/** DT was chosen but is suspended because there are fewer than 5 workers (kept, not charged). */
export const dtSuspended = (s: QuoteState) => s.rem && s.dt && !canDT(s);

/** Apply a checkbox change, enforcing the dependency rules. */
export function toggle(s: QuoteState, id: ServiceId, on: boolean): QuoteState {
  // Turning these on needs their conditions; turning them off is always allowed (e.g. a suspended DT).
  if (id === "prev" && on && !canPrevired(s)) return s;
  if (id === "dt" && on && !canDT(s)) return s;
  if (id === "plan" || id === "prev" || id === "dt") return { ...s, [id]: on };
  if (id === "rem") return on ? { ...s, rem: true } : { ...s, rem: false, prev: false, dt: false };
  return { ...s, other: { ...s.other, [id]: { ...s.other[id], on } } };
}

export function setWorkers(s: QuoteState, value: unknown): QuoteState {
  return { ...s, workers: toQty(value) };
}

export function setOtherQty(s: QuoteState, id: OtherId, value: unknown): QuoteState {
  return { ...s, other: { ...s.other, [id]: { ...s.other[id], qty: toQty(value) } } };
}

export type QuoteLine = { id: ServiceId; unit: Unit; qty: number; perWorker: boolean; amount: number };

export type Quote = {
  monthly: QuoteLine[];
  other: QuoteLine[];
  totalMonthly: number;
  totalOther: number;
  minContract: boolean;
  empty: boolean;
};

export function calculate(s: QuoteState): Quote {
  const monthly: QuoteLine[] = [];
  const w = toQty(s.workers);
  const [rem, prev, dt] = MONTHLY;
  if (s.plan) monthly.push({ id: PLAN.id, unit: PLAN.unit, qty: 1, perWorker: false, amount: PLAN.price });
  if (s.rem) monthly.push({ id: rem.id, unit: rem.unit, qty: w, perWorker: true, amount: rem.price * w });
  if (s.rem && s.prev) monthly.push({ id: prev.id, unit: prev.unit, qty: w, perWorker: true, amount: prev.price * w });
  if (s.rem && s.dt && w >= MIN_WORKERS_DT) monthly.push({ id: dt.id, unit: dt.unit, qty: w, perWorker: true, amount: dt.price * w });

  const other: QuoteLine[] = OTHER.filter((o) => s.other[o.id]?.on).map((o) => {
    const q = toQty(s.other[o.id].qty);
    return { id: o.id, unit: o.unit, qty: q, perWorker: false, amount: o.price * q };
  });

  return {
    monthly,
    other,
    totalMonthly: monthly.reduce((a, l) => a + l.amount, 0),
    totalOther: other.reduce((a, l) => a + l.amount, 0),
    minContract: s.plan,
    empty: monthly.length === 0 && other.length === 0,
  };
}

/** One display rule everywhere: per-worker lines always show the count; others only when above 1. */
export const showQty = (l: QuoteLine) => l.perWorker || l.qty > 1;

/* ------------------------------------------------------------ share link */

/**
 * Query string for a shareable quote, e.g. `rem=12&prev=1&dt=1&fin=3`. Services and quantities only:
 * client data never goes into a URL. The default quote (plan only) encodes to "".
 */
export function encodeQuote(s: QuoteState): string {
  const p = new URLSearchParams();
  if (!s.plan) p.set("plan", "0");
  if (s.rem) {
    p.set("rem", String(toQty(s.workers)));
    if (s.prev) p.set("prev", "1");
    if (s.dt) p.set("dt", "1");
  }
  for (const o of OTHER) {
    const item = s.other[o.id];
    if (item?.on) p.set(o.id, String(toQty(item.qty)));
  }
  return p.toString();
}

type ParamSource = URLSearchParams | Record<string, string | string[] | undefined>;

/** Inverse of encodeQuote. Unknown keys are ignored; bad values fall back to defaults; rules still apply. */
export function decodeQuote(params: ParamSource): QuoteState {
  const get = (k: string): string | null => {
    if (params instanceof URLSearchParams) return params.get(k);
    const v = params[k];
    return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
  };
  let s = initialQuote();
  if (get("plan") === "0") s = toggle(s, "plan", false);
  const rem = get("rem");
  if (rem !== null) {
    s = setWorkers(toggle(s, "rem", true), rem);
    if (get("prev") === "1") s = toggle(s, "prev", true);
    // Kept even below 5 workers (shown as suspended, not charged), exactly like the in-page choice.
    if (get("dt") === "1") s = { ...s, dt: true };
  }
  for (const o of OTHER) {
    const v = get(o.id);
    if (v !== null) s = setOtherQty(toggle(s, o.id, true), o.id, v);
  }
  return s;
}

/**
 * Hundredths of UF → always 2 decimals (CLAUDE.md): es "1,50 UF", "1.234,05 UF"; en "1.50 UF", "1,234.05 UF".
 */
export function ufc(cents: number, locale: Locale = "es"): string {
  const c = Math.round(cents);
  const int = Math.floor(c / 100);
  const dec = String(c % 100).padStart(2, "0");
  const [thousands, decimal] = locale === "en" ? [",", "."] : [".", ","];
  return `${String(int).replace(/\B(?=(\d{3})+(?!\d))/g, thousands)}${decimal}${dec} UF`;
}

/* ------------------------------------------------------------------ text */

export const SERVICE_TEXT: Dict<Record<ServiceId, { name: string; note: string }>> = {
  es: {
    plan: { name: "Plan Contabilidad Simplificada", note: "Tu contabilidad e IVA mensual con FyR." },
    rem: { name: "Remuneraciones", note: "Cálculo mensual de sueldos y liquidaciones de tus trabajadores." },
    prev: { name: "Previred", note: "Declaración y pago mensual de las cotizaciones previsionales (AFP, salud, cesantía)." },
    dt: { name: "Registro electrónico laboral (DT)", note: "Registro de contratos y documentos laborales ante la Dirección del Trabajo. Aplica desde 5 trabajadores." },
    f22: { name: "F22 + DDJJ empresa", note: "Declaración anual de renta (Formulario 22) y declaraciones juradas al SII." },
    bal: { name: "Balance anual", note: "Estados financieros del año: balance y estado de resultados." },
    ctr: { name: "Contrato de trabajo", note: "Redacción de un contrato para un trabajador." },
    anx: { name: "Anexo de contrato", note: "Cambio a un contrato vigente: sueldo, jornada o funciones." },
    fin: { name: "Finiquito", note: "Cálculo y documento de término de una relación laboral." },
    ini: { name: "Inicio de actividades", note: "Trámite ante el SII para empezar a operar y emitir documentos." },
    ver: { name: "Verificación de actividad", note: "Trámite ante el SII que confirma tu domicilio para poder emitir facturas." },
    dom: { name: "Cambio de domicilio tributario", note: "Aviso al SII de tu nueva dirección comercial." },
    giro: { name: "Modificación o ampliación de giro", note: "Cambio o ampliación de las actividades registradas en el SII." },
  },
  en: {
    plan: { name: "Simplified Accounting Plan", note: "Your bookkeeping and monthly VAT with FyR." },
    rem: { name: "Payroll", note: "Monthly salary calculation and payslips for your employees." },
    prev: { name: "Previred", note: "Monthly filing and payment of social security contributions (pension, health, unemployment insurance)." },
    dt: { name: "Electronic labor registry (DT)", note: "Filing of employment contracts and labor documents with the Labor Directorate (DT). Applies from 5 employees." },
    f22: { name: "F22 + company sworn statements", note: "Annual income tax return (Form 22) and sworn statements (DDJJ) to the SII." },
    bal: { name: "Annual balance sheet", note: "Year-end financial statements: balance sheet and income statement." },
    ctr: { name: "Employment contract", note: "Drafting one employee's contract." },
    anx: { name: "Contract amendment", note: "A change to an existing contract: salary, hours or duties." },
    fin: { name: "Severance settlement (finiquito)", note: "Calculation and paperwork to end an employment relationship." },
    ini: { name: "Business registration (inicio de actividades)", note: "SII procedure to start operating and issuing tax documents." },
    ver: { name: "Activity verification", note: "SII procedure that confirms your business address so you can issue invoices." },
    dom: { name: "Tax address change", note: "Notifying the SII of your new business address." },
    giro: { name: "Change or extension of business activity", note: "Changing or adding the business activities registered with the SII." },
  },
};

export const UNIT_TEXT: Dict<Record<Unit, string>> = {
  es: { monthly: "mensual", yearly: "anual", event: "por evento" },
  en: { monthly: "monthly", yearly: "yearly", event: "per event" },
};

export const PLAN_INCLUDES: Dict<readonly string[]> = {
  es: [
    "Asesoría contable y tributaria permanente, con atención de consultas.",
    "Preparación y declaración mensual de IVA (Formulario 29), a cargo de FyR.",
    "Recordatorio y seguimiento de vencimientos y pagos de obligaciones tributarias.",
    "Registro y actualización del Registro de Compras y Ventas.",
    "Registro y control de boletas de honorarios.",
    "Descarga y disponibilidad de certificados y formularios tributarios.",
  ],
  en: [
    "Ongoing accounting and tax advice, with your questions answered.",
    "Monthly VAT (IVA) return (Form 29) prepared and filed by FyR.",
    "Reminders and follow-up of tax deadlines and payments.",
    "Keeping your Purchase and Sales Register (RCV) up to date.",
    "Recording and control of fee receipts (boletas de honorarios).",
    "Tax certificates and forms downloaded and available to you.",
  ],
};

export const PLAN_REQUIREMENTS: Dict<readonly { label: string; hint: string }[]> = {
  es: [
    { label: "Contabilidad simplificada", hint: "Régimen para negocios pequeños que no llevan contabilidad completa. Si no sabes cuál tienes, FyR lo revisa contigo." },
    { label: `Venta anual hasta ${ufc(MAX_ANNUAL_SALES_UF * 100, "es")}`, hint: "Suma de tus ventas de los últimos 12 meses, medida en UF." },
    { label: `Contratación mínima ${MIN_CONTRACT_MONTHS} meses`, hint: "El plan se contrata por al menos seis meses." },
  ],
  en: [
    { label: "Simplified accounting regime", hint: "For small businesses that don't keep full accounting. Not sure which one you have? FyR checks it with you." },
    { label: `Annual sales up to ${ufc(MAX_ANNUAL_SALES_UF * 100, "en")}`, hint: "Your sales over the last 12 months, measured in UF." },
    { label: `${MIN_CONTRACT_MONTHS}-month minimum term`, hint: "The plan is contracted for at least six months." },
  ],
};

type QuoteText = {
  titlePlan: string; titleGeneric: string; date: string; client: string; workers: string;
  services: string; monthly: string; other: string; none: string; totals: string;
  totalMonthly: string; totalOther: string; perMonth: string; onceNote: string; workersShort: string;
  ufNote: string; minContract: string; closing: string; closingContact: string; link: string; seeLink: string; attachPdf: string;
  fields: Record<keyof ClientData, string>;
};

export const QUOTE_TEXT: Dict<QuoteText> = {
  es: {
    titlePlan: "Cotización Plan Contabilidad Simplificada · FyR Consultores y Auditores",
    titleGeneric: "Cotización de servicios · FyR Consultores y Auditores",
    date: "Fecha:", client: "Datos del cliente", workers: "Cantidad de trabajadores",
    services: "Servicios cotizados", monthly: "Mensuales:", other: "Anuales o por evento:",
    none: "Aún no hay servicios seleccionados.", totals: "Totales (exentos de IVA)",
    totalMonthly: "Total mensual", totalOther: "Total otros servicios", perMonth: "/ mes",
    onceNote: "se cobran una vez, al prestarse", workersShort: "trab.",
    ufNote: "Valores en UF a la fecha de facturación.", minContract: `Contratación mínima: ${MIN_CONTRACT_MONTHS} meses.`,
    closing: "Hola, revisé esta cotización en Tesorero.ai y me interesa contratar o tengo dudas para comenzar. ¿Cuándo podríamos coordinar?",
    closingContact: "Te comparto esta cotización de FyR Consultores y Auditores, preparada en Tesorero.ai.",
    link: "Ver o ajustar esta cotización:",
    seeLink: "El detalle completo está en el enlace de abajo.",
    attachPdf: "Adjunta el PDF de la cotización para ver el detalle completo.",
    fields: {
      rut: "RUT", razon: "Razón social", giro: "Giro", direccion: "Dirección", comuna: "Comuna", ciudad: "Ciudad",
      celular: "Celular", email: "Email", contacto: "Contacto",
    },
  },
  en: {
    titlePlan: "Quote · Simplified Accounting Plan · FyR Consultores y Auditores",
    titleGeneric: "Services quote · FyR Consultores y Auditores",
    date: "Date:", client: "Client details", workers: "Number of employees",
    services: "Quoted services", monthly: "Monthly:", other: "Yearly or per event:",
    none: "No services selected yet.", totals: "Totals (VAT-exempt)",
    totalMonthly: "Monthly total", totalOther: "Other services total", perMonth: "/ month",
    onceNote: "charged once, when delivered", workersShort: "empl.",
    ufNote: "Amounts in UF at the billing date.", minContract: `Minimum term: ${MIN_CONTRACT_MONTHS} months.`,
    closing: "Hi, I reviewed this quote on Tesorero.ai and I'd like to sign up or have a few questions first. When could we talk?",
    closingContact: "Here is a quote from FyR Consultores y Auditores, prepared on Tesorero.ai.",
    link: "View or adjust this quote:",
    seeLink: "See the full breakdown at the link below.",
    attachPdf: "Please attach the quote PDF for the full breakdown.",
    fields: {
      rut: "RUT (tax ID)", razon: "Company name", giro: "Business activity", direccion: "Address", comuna: "Comuna",
      ciudad: "City", celular: "Mobile", email: "Email", contacto: "Contact",
    },
  },
};

export type ClientData = {
  rut: string; razon: string; giro: string; direccion: string; comuna: string;
  ciudad: string; celular: string; email: string; contacto: string;
};

export const EMPTY_CLIENT: ClientData = {
  rut: "", razon: "", giro: "", direccion: "", comuna: "", ciudad: "", celular: "", email: "", contacto: "",
};

/**
 * FyR's order (its own cotizador) for the client's details, which FyR uses to prepare the company's
 * information with the SII. The form, the messages and the PDF all follow it.
 */
export const CLIENT_KEYS = [
  "rut", "razon", "giro", "direccion", "comuna", "ciudad", "celular", "email", "contacto",
] as const satisfies readonly (keyof ClientData)[];

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * The quote date, from an `<input type="date">` value (yyyy-mm-dd): es "11-12-2026" (dd-mm-aaaa);
 * en "11 Dec 2026", with the month in words so it can't be read month-first. Not a real date → "".
 */
export function quoteDate(iso: string, locale: Locale = "es"): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return "";
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  // setUTCFullYear, not Date.UTC: Date.UTC reads years 0–99 as 1900–1999.
  const check = new Date(0);
  check.setUTCFullYear(y, mo - 1, d);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return "";
  return locale === "en" ? `${d} ${MONTHS_EN[mo - 1]} ${m[1]}` : `${m[3]}-${m[2]}-${m[1]}`;
}

export const quoteTitle = (s: QuoteState, locale: Locale) => (s.plan ? QUOTE_TEXT[locale].titlePlan : QUOTE_TEXT[locale].titleGeneric);

/** Strip characters WhatsApp treats as formatting so typed values can't restyle the message. */
const clean = (v: string, markdown: boolean) => {
  const t = v.replace(/\s+/g, " ").trim();
  return markdown ? t.replace(/[*_~`]/g, "") : t;
};

/**
 * Plain-text quote for WhatsApp (`markdown`, with *bold* markers) or e-mail (plain).
 * `compact` keeps only header, client and totals (for mailto length limits).
 * `to`: "fyr" (default) closes with a request to FyR; "contact" closes as a quote shared with someone else.
 * `link`: shareable URL of this quote, added at the end. `date` is shown as given (see quoteDate) and
 * left out when empty. Only client fields the user filled in are included, in FyR's order (CLIENT_KEYS).
 */
export function quoteMessage(
  s: QuoteState, client: ClientData, date: string,
  opts: { locale?: Locale; markdown?: boolean; compact?: boolean; to?: "fyr" | "contact"; link?: string } = {},
): string {
  const locale = opts.locale ?? "es";
  const md = opts.markdown ?? true;
  const T = QUOTE_TEXT[locale];
  const names = SERVICE_TEXT[locale];
  const b = (t: string) => (md ? `*${t}*` : t);
  const q = calculate(s);
  const c = Object.fromEntries(Object.entries(client).map(([k, v]) => [k, clean(v, md)])) as ClientData;
  const day = date.trim();
  const lines: string[] = [b(quoteTitle(s, locale)), ...(day ? [`${b(T.date)} ${day}`] : []), ""];

  const filled = CLIENT_KEYS.map((k) => [T.fields[k], c[k]] as const).filter(([, v]) => v);
  if (filled.length || s.rem) {
    lines.push(b(T.client));
    filled.forEach(([k, v]) => lines.push(`• ${k}: ${v}`));
    if (s.rem) lines.push(`• ${T.workers}: ${toQty(s.workers)}`);
    lines.push("");
  }

  if (!opts.compact) {
    lines.push(b(T.services));
    if (q.monthly.length) {
      lines.push(T.monthly);
      q.monthly.forEach((l) => lines.push(
        `• ${names[l.id].name}${showQty(l) ? ` (× ${l.qty}${l.perWorker ? ` ${T.workersShort}` : ""})` : ""}: ${ufc(l.amount, locale)} ${T.perMonth}`));
    }
    if (q.other.length) {
      lines.push(T.other);
      q.other.forEach((l) => lines.push(
        `• ${names[l.id].name}${showQty(l) ? ` (× ${l.qty})` : ""}: ${ufc(l.amount, locale)} (${UNIT_TEXT[locale][l.unit]})`));
    }
    if (q.empty) lines.push(`• ${T.none}`);
    lines.push("");
  }

  lines.push(b(T.totals));
  if (q.monthly.length) lines.push(`• ${T.totalMonthly}: ${ufc(q.totalMonthly, locale)} ${T.perMonth}`);
  if (q.other.length) lines.push(`• ${T.totalOther}: ${ufc(q.totalOther, locale)}, ${T.onceNote}`);
  if (q.empty) lines.push(`• ${T.none}`);
  lines.push(`${T.ufNote}${q.minContract ? ` ${T.minContract}` : ""}`);
  // A mailto: link cannot attach files: point to the link, or ask the sender to attach the PDF.
  if (opts.compact) lines.push(opts.link ? T.seeLink : T.attachPdf);
  lines.push("");
  lines.push(opts.to === "contact" ? T.closingContact : T.closing);
  if (opts.link) lines.push(`${T.link} ${opts.link}`);
  return lines.join("\n");
}
