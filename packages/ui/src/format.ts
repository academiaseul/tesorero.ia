const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
  "septiembre", "octubre", "noviembre", "diciembre"];
const MONTHS_SHORT = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct",
  "Nov", "Dic"];

/**
 * CLP with Chilean thousands separator: $1.234.567 (negatives as -$1.234).
 * English pages say CLP explicitly so the amount is not read as US dollars: CLP 1,234,567.
 */
export function clp(value: number, locale: "es" | "en" = "es"): string {
  const sep = locale === "en" ? "," : ".";
  const abs = Math.abs(Math.round(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const sign = value < 0 ? "-" : "";
  return locale === "en" ? `${sign}CLP ${abs}` : `${sign}$${abs}`;
}

/** UF with 2 decimals: es "1,50 UF", en "1.50 UF". */
export function uf(value: number, locale: "es" | "en" = "es"): string {
  const fixed = value.toFixed(2);
  return `${locale === "en" ? fixed : fixed.replace(".", ",")} UF`;
}

export function date(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}-${m}-${y}`;
}

export function periodLabel(period: string, opts: { short?: boolean } = {}): string {
  const m = Number(period.slice(5, 7)) - 1;
  const name = opts.short ? MONTHS_SHORT[m] : MONTHS[m];
  return opts.short ? name : `${name[0].toUpperCase()}${name.slice(1)} ${period.slice(0, 4)}`;
}

export function previousPeriod(period: string): string {
  const y = Number(period.slice(0, 4));
  const m = Number(period.slice(5, 7));
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

export function bytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

/** Client-side RUT check (the API validates again). */
export function isValidRut(input: string): boolean {
  const clean = input.replace(/[^0-9kK]/g, "").toUpperCase();
  if (clean.length < 2) return false;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  let sum = 0;
  let factor = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const rest = 11 - (sum % 11);
  const expected = rest === 11 ? "0" : rest === 10 ? "K" : String(rest);
  return expected === dv;
}
