import { describe, expect, it } from "vitest";
import {
  EMPTY_CLIENT, QTY_MAX, calculate, decodeQuote, dtSuspended, encodeQuote, initialQuote, quoteMessage, setOtherQty,
  setWorkers, toggle, type QuoteState,
} from "../quote";
import { FYR_CONTACT, isEmail, mailtoUrl, resolveContactInbox } from "../fyr";

const fyrExample = (): QuoteState => {
  let s = setWorkers(toggle(initialQuote(), "rem", true), 12);
  s = toggle(toggle(s, "prev", true), "dt", true);
  return setOtherQty(toggle(s, "fin", true), "fin", 3);
};

describe("encodeQuote / decodeQuote (shareable link)", () => {
  it("encodes the default quote as an empty string", () => {
    expect(encodeQuote(initialQuote())).toBe("");
    expect(decodeQuote(new URLSearchParams(""))).toEqual(initialQuote());
  });

  it("encodes services and quantities in a short, readable query", () => {
    expect(encodeQuote(fyrExample())).toBe("rem=12&prev=1&dt=1&fin=3");
  });

  it("round-trips any reachable state", () => {
    const states: QuoteState[] = [
      fyrExample(),
      toggle(toggle(initialQuote(), "plan", false), "f22", true),
      setWorkers(fyrExample(), 3), // DT suspended
      setOtherQty(toggle(initialQuote(), "giro", true), "giro", QTY_MAX),
    ];
    for (const s of states) {
      const back = decodeQuote(new URLSearchParams(encodeQuote(s)));
      expect(calculate(back)).toEqual(calculate(s));
      expect(encodeQuote(back)).toBe(encodeQuote(s));
    }
    expect(dtSuspended(decodeQuote(new URLSearchParams("rem=3&dt=1")))).toBe(true);
  });

  it("accepts Next.js searchParams objects", () => {
    const s = decodeQuote({ rem: "5", prev: "1", bal: ["2", "9"], lang: "en", utm_source: "mail" });
    expect(calculate(s).totalMonthly).toBe(150 + 40 * 5 + 30 * 5);
    expect(s.other.bal).toEqual({ on: true, qty: 2 });
  });

  it("applies the same rules and clamps as the page", () => {
    const s = decodeQuote(new URLSearchParams("prev=1&dt=1&rem=abc&fin=0&ctr=99999&plan=no"));
    expect(s.plan).toBe(true); // only "0" removes the plan
    expect(s.workers).toBe(1);
    expect(s.other.fin.qty).toBe(1);
    expect(s.other.ctr.qty).toBe(QTY_MAX);
    // Previred and DT without Remuneraciones are ignored
    const noRem = decodeQuote(new URLSearchParams("prev=1&dt=1"));
    expect([noRem.rem, noRem.prev, noRem.dt]).toEqual([false, false, false]);
  });

  it("never carries client data", () => {
    expect(encodeQuote(fyrExample())).not.toMatch(/rut|razon|email|celular|contacto/);
  });
});

describe("quoteMessage with link and recipient", () => {
  it("adds the link at the end, for FyR and for a contact", () => {
    const link = "https://tesorero-web.vercel.app/cotizador?rem=12&prev=1&dt=1&fin=3";
    const toFyr = quoteMessage(fyrExample(), EMPTY_CLIENT, "11-12-2026", { markdown: false, link });
    expect(toFyr).toContain("me interesa contratar");
    expect(toFyr.endsWith(`Ver o ajustar esta cotización: ${link}`)).toBe(true);
    const toContact = quoteMessage(fyrExample(), EMPTY_CLIENT, "11-12-2026", { markdown: false, link, to: "contact" });
    expect(toContact).toContain("Te comparto esta cotización de FyR Consultores y Auditores");
    expect(toContact).not.toContain("me interesa contratar");
    const en = quoteMessage(fyrExample(), EMPTY_CLIENT, "11-12-2026", { locale: "en", markdown: false, link, to: "contact" });
    expect(en).toContain("Here is a quote from FyR Consultores y Auditores");
    expect(en.endsWith(`View or adjust this quote: ${link}`)).toBe(true);
  });

  it("keeps the date and the client's details, in FyR's order, in the compact e-mail body", () => {
    const client = { ...EMPTY_CLIENT, contacto: "Ana Demo", celular: "+56 9 0000 0101", comuna: "Ñuñoa", rut: "76.555.444-6" };
    const msg = quoteMessage(fyrExample(), client, "11-12-2026", { markdown: false, compact: true, link: "https://x.test/c" });
    expect(msg).toContain("Fecha: 11-12-2026");
    const order = ["• RUT:", "• Comuna:", "• Celular:", "• Contacto:", "• Cantidad de trabajadores: 12"].map((l) => msg.indexOf(l));
    expect(order.every((i) => i > 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(msg).not.toContain("Servicios cotizados");
  });
});

describe("resolveContactInbox (NEXT_PUBLIC_CONTACT_EMAIL)", () => {
  it("falls back to FyR when unset, empty or invalid", () => {
    for (const v of [undefined, "", "  ", "info@tesorero", "a@b.cl,c@d.cl"]) {
      expect(resolveContactInbox(v)).toEqual({ email: FYR_CONTACT.email, name: "FyR", own: false });
    }
  });
  it("uses the configured inbox once set", () => {
    expect(resolveContactInbox(" info@tesorero.ai ")).toEqual({ email: "info@tesorero.ai", name: "Tesorero.ai", own: true });
  });
  it("treats FyR's own address as not a separate inbox (no duplicate copy)", () => {
    expect(resolveContactInbox(FYR_CONTACT.email).own).toBe(false);
  });
});

describe("isEmail / mailtoUrl", () => {
  it.each([
    ["contacto@empresa.cl", true], [" ana.perez+demo@ficticia.demo ", true],
    ["", false], ["sin-arroba.cl", false], ["a@b", false], ["a@b.c", false],
    ["a@b.cl,otro@x.cl", false], ["a@b.cl;otro@x.cl", false], ["a@b.cl?cc=x@y.cl", false], ["a b@c.cl", false],
    ["a@b.cl#", false], ["a#b@c.cl", false], ["a%2Cb@c.cl", false], ["a%3Fb@c.cl", false], ["a/b@c.cl", false],
  ])("isEmail(%p) = %p", (v, ok) => expect(isEmail(v)).toBe(ok));

  it("defaults to FyR and encodes subject and body", () => {
    const url = mailtoUrl("Hola & chao", "línea 1\nlínea 2");
    expect(url.startsWith(`mailto:${FYR_CONTACT.email}?subject=Hola%20%26%20chao&body=`)).toBe(true);
    expect(url).toContain("l%C3%ADnea%201%0Al%C3%ADnea%202");
  });

  it("sends to a contact with optional cc", () => {
    expect(mailtoUrl("S", "B", { to: " contacto@empresa.cl ", cc: FYR_CONTACT.email }))
      .toBe(`mailto:contacto@empresa.cl?subject=S&cc=${FYR_CONTACT.email}&body=B`);
  });
});
