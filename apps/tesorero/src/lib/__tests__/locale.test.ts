import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_LOCALE, LEGACY_LOCALE_COOKIE, LOCALE_COOKIE, PORTAL_HEADER, toLocale } from "../i18n";

// getLocale() reads the request through next/headers; feed it a fake request instead.
const request = { cookies: new Map<string, string>(), headers: new Map<string, string>() };
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (request.cookies.has(name) ? { name, value: request.cookies.get(name) } : undefined) }),
  headers: async () => ({ get: (name: string) => request.headers.get(name) ?? null }),
}));
const { getLocale } = await import("../locale");

beforeEach(() => {
  request.cookies.clear();
  request.headers.clear();
});

describe("toLocale", () => {
  it("falls back to Spanish for anything that is not exactly a supported locale", () => {
    expect(DEFAULT_LOCALE).toBe("es");
    for (const value of [undefined, null, "", "EN", "en-US", "fr", 1]) expect(toLocale(value)).toBe("es");
    expect(toLocale("en")).toBe("en");
    expect(toLocale("es")).toBe("es");
  });
});

describe("getLocale", () => {
  it("is Spanish for a visitor with no cookie", async () => {
    expect(await getLocale()).toBe("es");
  });

  it("is Spanish for a returning visitor who only has the old year-long cookie", async () => {
    request.cookies.set(LEGACY_LOCALE_COOKIE, "en");
    expect(await getLocale()).toBe("es");
  });

  it("is English only when English was chosen during this visit", async () => {
    request.cookies.set(LOCALE_COOKIE, "en");
    expect(await getLocale()).toBe("en");
  });

  it("keeps the Spanish-only portals in Spanish even after choosing English", async () => {
    request.cookies.set(LOCALE_COOKIE, "en");
    request.headers.set(PORTAL_HEADER, "1");
    expect(await getLocale()).toBe("es");
  });
});
