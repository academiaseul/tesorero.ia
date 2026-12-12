/**
 * FyR "Plan Contabilidad Simplificada" quote engine. Pure and deterministic.
 * Rules and prices: docs/COTIZADOR.md (source: FyR's own cotizador). Amounts are integers in
 * hundredths of UF (150 = 1,5 UF) so sums never pick up floating-point error.
 */

export type Unit = "mensual" | "anual" | "por evento";

export type Service = { id: string; name: string; price: number; unit: Unit; note?: string };

export const PLAN = { id: "plan", name: "Plan Contabilidad Simplificada", price: 150, unit: "mensual" } as const satisfies Service;

export const MONTHLY = [
  { id: "rem", name: "Remuneraciones", price: 40, unit: "mensual" },
  { id: "prev", name: "Previred", price: 30, unit: "mensual" },
  { id: "dt", name: "Registro electrónico laboral (DT)", price: 10, unit: "mensual", note: "Aplica para empresas con 5 trabajadores o más." },
] as const satisfies readonly Service[];

export const OTHER = [
  { id: "f22", name: "F22 + DDJJ empresa", price: 600, unit: "anual" },
  { id: "bal", name: "Balance anual", price: 600, unit: "anual" },
  { id: "ctr", name: "Contrato de trabajo", price: 50, unit: "por evento" },
  { id: "anx", name: "Anexo de contrato", price: 50, unit: "por evento" },
  { id: "fin", name: "Finiquito", price: 200, unit: "por evento" },
  { id: "ini", name: "Inicio de actividades", price: 200, unit: "por evento" },
  { id: "ver", name: "Verificación de actividad", price: 200, unit: "por evento" },
  { id: "dom", name: "Cambio de domicilio tributario", price: 200, unit: "por evento" },
  { id: "giro", name: "Modificación o ampliación de giro", price: 200, unit: "por evento" },
] as const satisfies readonly Service[];

export type OtherId = (typeof OTHER)[number]["id"];

export const MIN_WORKERS_DT = 5;
export const QTY_MAX = 9999;
export const MIN_CONTRACT_MONTHS = 6;

export const PLAN_INCLUDES = [
  "Asesoría contable y tributaria permanente, con atención de consultas.",
  "Preparación y declaración mensual de IVA (Formulario 29).",
  "Recordatorio y seguimiento de vencimientos y pagos de obligaciones tributarias.",
  "Registro y actualización del Registro de Compras y Ventas.",
  "Registro y control de boletas de honorarios.",
  "Descarga y disponibilidad de certificados y formularios tributarios.",
] as const;

export const PLAN_REQUIREMENTS = [
  "Contabilidad simplificada",
  "Venta anual hasta UF 1.300",
  `Contratación mínima ${MIN_CONTRACT_MONTHS} meses`,
] as const;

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
export const canDT = (s: QuoteState) => s.rem && s.workers >= MIN_WORKERS_DT;

/** Apply a checkbox change, enforcing the dependency rules. */
export function toggle(s: QuoteState, id: "plan" | "rem" | "prev" | "dt" | OtherId, on: boolean): QuoteState {
  if (id === "prev" && !canPrevired(s)) return s;
  if (id === "dt" && !canDT(s)) return s;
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

export type QuoteLine = { id: string; name: string; unit: Unit; qty: number | null; amount: number };

export type Quote = {
  monthly: QuoteLine[];
  other: QuoteLine[];
  totalMonthly: number;
  totalOther: number;
  minContract: boolean;
};

export function calculate(s: QuoteState): Quote {
  const monthly: QuoteLine[] = [];
  const w = toQty(s.workers);
  const [rem, prev, dt] = MONTHLY;
  if (s.plan) monthly.push({ id: PLAN.id, name: PLAN.name, unit: PLAN.unit, qty: null, amount: PLAN.price });
  if (s.rem) monthly.push({ id: rem.id, name: rem.name, unit: rem.unit, qty: w, amount: rem.price * w });
  if (s.rem && s.prev) monthly.push({ id: prev.id, name: prev.name, unit: prev.unit, qty: w, amount: prev.price * w });
  if (s.rem && s.dt && w >= MIN_WORKERS_DT) monthly.push({ id: dt.id, name: dt.name, unit: dt.unit, qty: w, amount: dt.price * w });

  const other: QuoteLine[] = OTHER.filter((o) => s.other[o.id]?.on).map((o) => {
    const q = toQty(s.other[o.id].qty);
    return { id: o.id, name: o.name, unit: o.unit, qty: q, amount: o.price * q };
  });

  return {
    monthly,
    other,
    totalMonthly: monthly.reduce((a, l) => a + l.amount, 0),
    totalOther: other.reduce((a, l) => a + l.amount, 0),
    minContract: s.plan,
  };
}

/** Hundredths of UF → "1,5 UF", "11,1 UF", "1.234,05 UF" (es-CL: dot thousands, comma decimals, no trailing zero). */
export function ufc(cents: number): string {
  const c = Math.round(cents);
  const int = Math.floor(c / 100);
  const dec = c % 100;
  let out = String(int).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (dec) out += "," + String(dec).padStart(2, "0").replace(/0$/, "");
  return `${out} UF`;
}

export type ClientData = {
  rut: string; razon: string; giro: string; direccion: string; comuna: string;
  ciudad: string; celular: string; email: string; contacto: string;
};

export const EMPTY_CLIENT: ClientData = {
  rut: "", razon: "", giro: "", direccion: "", comuna: "", ciudad: "", celular: "", email: "", contacto: "",
};

/**
 * Plain-text quote for WhatsApp (with *bold* markers) or e-mail (markers stripped).
 * `date` is dd-mm-aaaa. Only fields the user filled in are included.
 */
export function quoteMessage(s: QuoteState, client: ClientData, date: string, opts: { markdown?: boolean } = {}): string {
  const md = opts.markdown ?? true;
  const b = (t: string) => (md ? `*${t}*` : t);
  const q = calculate(s);
  const c = Object.fromEntries(Object.entries(client).map(([k, v]) => [k, v.replace(/\s+/g, " ").trim()])) as ClientData;
  const lines: string[] = [b("Cotización Plan Contabilidad Simplificada · FyR Consultores y Auditores"), `${b("Fecha:")} ${date}`, ""];

  const data: [string, string][] = [
    ["Contacto", c.contacto], ["Razón social", c.razon], ["RUT", c.rut], ["Giro", c.giro],
    ["Celular", c.celular], ["Email", c.email], ["Dirección", c.direccion],
    ["Ubicación", [c.comuna, c.ciudad].filter(Boolean).join(", ")],
  ];
  const filled = data.filter(([, v]) => v);
  if (filled.length || s.rem) {
    lines.push(b("Datos del cliente"));
    filled.forEach(([k, v]) => lines.push(`• ${k}: ${v}`));
    if (s.rem) lines.push(`• Cantidad de trabajadores: ${toQty(s.workers)}`);
    lines.push("");
  }

  lines.push(b("Servicios cotizados"));
  if (q.monthly.length) {
    lines.push("Mensuales:");
    q.monthly.forEach((l) => lines.push(`• ${l.name}${l.qty ? ` (× ${l.qty} trab.)` : ""}: ${ufc(l.amount)} / mes`));
  }
  if (q.other.length) {
    lines.push("Anuales o por evento:");
    q.other.forEach((l) => lines.push(`• ${l.name}${l.qty && l.qty > 1 ? ` (× ${l.qty})` : ""}: ${ufc(l.amount)} (${l.unit})`));
  }
  if (!q.monthly.length && !q.other.length) lines.push("• Aún no hay servicios seleccionados.");
  lines.push("");

  lines.push(b("Totales (exentos de IVA)"));
  if (q.monthly.length) lines.push(`• Total mensual: ${ufc(q.totalMonthly)} / mes`);
  if (q.other.length) lines.push(`• Total otros servicios: ${ufc(q.totalOther)}, se cobran una vez al prestarse`);
  lines.push(`Valores en UF a la fecha de facturación.${q.minContract ? ` Contratación mínima: ${MIN_CONTRACT_MONTHS} meses.` : ""}`);
  lines.push("");
  lines.push("Hola, revisé esta cotización en Tesorero.ai y me interesa contratar o tengo dudas para comenzar. ¿Cuándo podríamos coordinar?");
  return lines.join("\n");
}
