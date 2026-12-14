import type { Locale } from "@/lib/i18n";

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Post dates: "11-12-2026" in Spanish (dd-mm-aaaa), "11 Dec 2026" in English. Input is YYYY-MM-DD. */
export function formatPostDate(iso: string, locale: Locale): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return locale === "en" ? `${Number(d)} ${MONTHS_EN[Number(m) - 1]} ${y}` : `${d}-${m}-${y}`;
}

/** Open Graph locale codes. */
export const OG_LOCALE: Record<Locale, string> = { es: "es_CL", en: "en_US" };
