import "server-only";
import { cookies, headers } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, PORTAL_HEADER, toLocale, type Locale } from "./i18n";

/**
 * The visitor's locale, from the cookie set by the language switch or `?lang=`.
 * The portals are Spanish-only for now, so they always get the default.
 */
export async function getLocale(): Promise<Locale> {
  if ((await headers()).get(PORTAL_HEADER)) return DEFAULT_LOCALE;
  return toLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}
