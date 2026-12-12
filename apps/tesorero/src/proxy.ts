import { NextRequest, NextResponse } from "next/server";
import { LOCALE_COOKIE, LOCALE_PARAM, PORTAL_HEADER, isLocale } from "@/lib/i18n";

const PORTALS = ["/app", "/contador", "/admin"];
const ONE_YEAR = 60 * 60 * 24 * 365;

export function proxy(req: NextRequest) {
  // `?lang=es|en` on any page: remember the choice and continue on the clean URL (shareable links).
  const lang = req.nextUrl.searchParams.get(LOCALE_PARAM);
  if (lang !== null) {
    const url = req.nextUrl.clone();
    url.searchParams.delete(LOCALE_PARAM);
    const res = NextResponse.redirect(url);
    if (isLocale(lang)) {
      res.cookies.set(LOCALE_COOKIE, lang, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
    }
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

export const config = {
  // Everything except Next internals, the BFF proxy and static files.
  matcher: ["/((?!_next/|bff/|favicon|icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)"],
};
