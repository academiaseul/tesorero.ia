import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { LEGACY_LOCALE_COOKIE, LOCALE_COOKIE, LOCALE_IDLE_SECONDS, PORTAL_HEADER } from "../lib/i18n";
import { proxy } from "../proxy";

const ORIGIN = "https://tesorero.test";

function request(path: string, cookies: Record<string, string> = {}, headers: Record<string, string> = {}) {
  const cookie = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join("; ");
  return new NextRequest(`${ORIGIN}${path}`, { headers: cookie ? { ...headers, cookie } : headers });
}

/** Set-Cookie lines of a response, keyed by cookie name. */
function setCookies(res: Response): Record<string, string> {
  const lines = res.headers.getSetCookie();
  return Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf("=")), l]));
}

const deleted = (line: string | undefined, name: string) => {
  expect(line).toMatch(new RegExp(`^${name}=;`));
  expect(line).toContain("Path=/");
  expect(line).toContain("Expires=Thu, 01 Jan 1970");
};

/** Request headers the proxy forwards to the page (Next's middleware override protocol). */
function forwarded(res: Response) {
  const list = res.headers.get("x-middleware-override-headers");
  expect(list, "proxy must rewrite the forwarded request headers").not.toBeNull();
  const names = list!.split(",");
  return (name: string) => (names.includes(name) ? res.headers.get(`x-middleware-request-${name}`) : null);
}

describe("proxy · language", () => {
  it("sets no language cookie on a first visit (getLocale then falls back to Spanish)", () => {
    const res = proxy(request("/"));
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.getSetCookie()).toEqual([]);
  });

  it("?lang=en stores English with an idle expiry and redirects to the clean URL", () => {
    const res = proxy(request("/cotizador?lang=en&rem=12"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/cotizador?rem=12`);
    const line = setCookies(res)[LOCALE_COOKIE];
    expect(line).toMatch(new RegExp(`^${LOCALE_COOKIE}=en;`));
    expect(line).toContain("Path=/");
    expect(line).toContain(`Max-Age=${LOCALE_IDLE_SECONDS}`);
    expect(LOCALE_IDLE_SECONDS).toBe(3600);
  });

  it("keeps English alive while the visitor browses: every request restarts the idle timer", () => {
    for (const path of ["/blog", "/planes", "/contador"]) {
      const line = setCookies(proxy(request(path, { [LOCALE_COOKIE]: "en", tz_token: "t" })))[LOCALE_COOKIE];
      expect(line, path).toMatch(new RegExp(`^${LOCALE_COOKIE}=en;.*Max-Age=${LOCALE_IDLE_SECONDS}`));
    }
  });

  it("?lang=es clears the English choice instead of storing Spanish", () => {
    const res = proxy(request("/planes?lang=es", { [LOCALE_COOKIE]: "en" }));
    expect(res.headers.get("location")).toBe(`${ORIGIN}/planes`);
    const cookies = setCookies(res);
    expect(Object.keys(cookies)).toEqual([LOCALE_COOKIE]);
    deleted(cookies[LOCALE_COOKIE], LOCALE_COOKIE);
  });

  it("ignores an unknown or differently cased ?lang value but still cleans the URL", () => {
    for (const value of ["fr", "EN", ""]) {
      const res = proxy(request(`/?lang=${value}`));
      expect(res.headers.get("location"), value).toBe(`${ORIGIN}/`);
      expect(setCookies(res)[LOCALE_COOKIE], value).toBeUndefined();
    }
  });

  it("does not refresh a cookie that holds the default or an unknown value", () => {
    for (const value of ["es", "fr"]) {
      expect(setCookies(proxy(request("/", { [LOCALE_COOKIE]: value })))[LOCALE_COOKIE], value).toBeUndefined();
    }
  });

  it("deletes the old year-long cookie on every kind of response", () => {
    for (const path of ["/", "/blog", "/?lang=en", "/contador"]) {
      deleted(setCookies(proxy(request(path, { [LEGACY_LOCALE_COOKIE]: "en" })))[LEGACY_LOCALE_COOKIE], LEGACY_LOCALE_COOKIE);
    }
  });
});

describe("proxy · portals", () => {
  it("sends visitors without a session to /ingresar", () => {
    const res = proxy(request("/contador/cola?x=1"));
    expect(res.headers.get("location")).toBe(`${ORIGIN}/ingresar`);
  });

  it("marks portal requests as Spanish-only", () => {
    expect(forwarded(proxy(request("/app", { tz_token: "t" })))(PORTAL_HEADER)).toBe("1");
  });

  it("strips a spoofed portal marker from public requests before the page sees it", () => {
    const res = proxy(request("/", {}, { [PORTAL_HEADER]: "1" }));
    // The header list is rewritten (so the original request headers are not passed through) and omits the marker.
    expect(forwarded(res)(PORTAL_HEADER)).toBeNull();
  });
});
