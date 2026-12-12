/**
 * Locales for the public site. Spanish (Chile) is the default and the source language;
 * English is a translation. Safe to import from server and client components.
 *
 * Pattern: each page keeps its copy in a co-located `messages.ts`:
 *   export const MESSAGES = { es: {...}, en: {...} } satisfies Dict<Shape>;
 *   const t = MESSAGES[locale];
 */
export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "es";

/**
 * Cookie that stores the visitor's choice of English. `?lang=en` on any URL sets it and `?lang=es`
 * clears it (see proxy.ts). It expires after LOCALE_IDLE_SECONDS without a request, so a new visit
 * opens in Spanish.
 */
export const LOCALE_COOKIE = "tz_locale";
/** How long a chosen language survives without activity: one hour. */
export const LOCALE_IDLE_SECONDS = 60 * 60;
/** Earlier cookie that remembered the choice for a year. The proxy deletes it, so those visitors get Spanish again. */
export const LEGACY_LOCALE_COOKIE = "tz_lang";
export const LOCALE_PARAM = "lang";
/** Request header the proxy sets on the Spanish-only portals (/app, /contador, /admin). */
export const PORTAL_HEADER = "x-tz-portal";

export const HTML_LANG: Record<Locale, string> = { es: "es-CL", en: "en" };
export const LOCALE_LABEL: Record<Locale, string> = { es: "Español", en: "English" };

export type Dict<T> = Record<Locale, T>;

export function isLocale(value: unknown): value is Locale {
  return value === "es" || value === "en";
}

export function toLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
