import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_LOCALE, LEGACY_LOCALE_COOKIE, LOCALE_COOKIE, LOCALE_IDLE_SECONDS, LOCALE_PARAM, PORTAL_HEADER,
  isLocale, type Locale,
} from "./lib/i18n";

const PORTALS = ["/app", "/contador", "/admin"];

export function proxy(req: NextRequest) {
  const res = route(req);
  // Keep a chosen language alive while the visitor browses: each request restarts the idle timer.
  const chosen = req.cookies.get(LOCALE_COOKIE)?.value;
  if (!req.nextUrl.searchParams.has(LOCALE_PARAM) && isLocale(chosen) && chosen !== DEFAULT_LOCALE) {
    rememberLocale(res, chosen);
  }
  // The old cookie kept English for a year; delete it so those visitors are back on the Spanish default.
  if (req.cookies.has(LEGACY_LOCALE_COOKIE)) res.cookies.delete({ name: LEGACY_LOCALE_COOKIE, path: "/" });
  return res;
}

function route(req: NextRequest): NextResponse {
  // `?lang=es|en` on any page: remember the choice and continue on the clean URL (shareable links).
  // Spanish is the default, so choosing it just clears the cookie.
  const lang = req.nextUrl.searchParams.get(LOCALE_PARAM);
  if (lang !== null) {
    const url = req.nextUrl.clone();
    url.searchParams.delete(LOCALE_PARAM);
    const res = NextResponse.redirect(url);
    if (lang === DEFAULT_LOCALE) res.cookies.delete({ name: LOCALE_COOKIE, path: "/" });
    else if (isLocale(lang)) rememberLocale(res, lang);
    return res;
  }

  // Coarse gate: portals need a session cookie. Real authorization happens in the API.
  const { pathname } = req.nextUrl;
  const isPortal = PORTALS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (isPortal && !req.cookies.get("tz_token")) {
    const url = req.nextUrl.clone();
    url.pathname = "/ingresar";
    url.search = "";
    return NextResponse.redirect(url);
  }
  // Portals are Spanish-only for now: tell getLocale(), so <html lang>, metadata and the skip link match.
  const headers = new Headers(req.headers);
  if (isPortal) headers.set(PORTAL_HEADER, "1");
  else headers.delete(PORTAL_HEADER);
  return NextResponse.next({ request: { headers } });
}

/**
 * A non-default language lasts LOCALE_IDLE_SECONDS after the visitor's last request, so a new visit
 * opens in Spanish even on phones and browsers that restore their session (which keep session cookies).
 */
function rememberLocale(res: NextResponse, locale: Locale) {
  res.cookies.set(LOCALE_COOKIE, locale, { path: "/", sameSite: "lax", maxAge: LOCALE_IDLE_SECONDS });
}

export const config = {
  // Everything except Next internals, the BFF proxy and static files.
  matcher: ["/((?!_next/|bff/|favicon|icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)"],
};
