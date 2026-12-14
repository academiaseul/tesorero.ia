import "server-only";
import { cookies, headers } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, PORTAL_HEADER, toLocale, type Locale } from "./i18n";

/**
 * The visitor's locale: Spanish unless they chose English during this visit (the cookie set by
 * the language switch or `?lang=en`, which expires after an hour idle). The portals are Spanish-only for now.
 */
export async function getLocale(): Promise<Locale> {
  if ((await headers()).get(PORTAL_HEADER)) return DEFAULT_LOCALE;
  return toLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}
