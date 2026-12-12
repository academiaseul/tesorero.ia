import { describe, expect, it } from "vitest";
import {
  EMPTY_CLIENT, MIN_WORKERS_DT, MONTHLY, OTHER, PLAN, PLAN_INCLUDES, PLAN_REQUIREMENTS, QTY_MAX, QUOTE_TEXT,
  SERVICE_TEXT, UNIT_TEXT, calculate, canDT, canPrevired, dtSuspended, initialQuote, quoteMessage, quoteTitle,
  setOtherQty, setWorkers, showQty, toQty, toggle, ufc, type QuoteState,
} from "../quote";

const ALL = [PLAN, ...MONTHLY, ...OTHER];
const price = (id: string) => ALL.find((s) => s.id === id)?.price;

describe("catalogue (pinned to FyR's cotizador, docs/COTIZADOR.md)", () => {
  it.each([
    ["plan", 150], ["rem", 40], ["prev", 30], ["dt", 10],
    ["f22", 600], ["bal", 600], ["ctr", 50], ["anx", 50],
    ["fin", 200], ["ini", 200], ["ver", 200], ["dom", 200], ["giro", 200],
  ])("%s costs %i hundredths of UF", (id, cents) => {
    expect(price(id)).toBe(cents);
  });
  it("has exactly the 13 FyR services", () => {
    expect(ALL.map((s) => s.id)).toEqual(["plan", "rem", "prev", "dt", "f22", "bal", "ctr", "anx", "fin", "ini", "ver", "dom", "giro"]);
  });
  it("labels units like FyR does", () => {
    expect(OTHER.filter((o) => o.unit === "yearly").map((o) => o.id)).toEqual(["f22", "bal"]);
    expect(MONTHLY.every((m) => m.unit === "monthly")).toBe(true);
  });
  it("keeps FyR's Spanish service names", () => {
    expect(ALL.map((s) => SERVICE_TEXT.es[s.id].name)).toEqual([
      "Plan Contabilidad Simplificada", "Remuneraciones", "Previred", "Registro electrónico laboral (DT)",
      "F22 + DDJJ empresa", "Balance anual", "Contrato de trabajo", "Anexo de contrato", "Finiquito",
      "Inicio de actividades", "Verificación de actividad", "Cambio de domicilio tributario", "Modificación o ampliación de giro",
    ]);
  });
});

describe("translations are complete", () => {
  it("has a name and a plain-language note for every service in both languages", () => {
    for (const locale of ["es", "en"] as const) {
      for (const s of ALL) {
        expect(SERVICE_TEXT[locale][s.id].name.length).toBeGreaterThan(2);
        expect(SERVICE_TEXT[locale][s.id].note.length).toBeGreaterThan(10);
      }
      expect(Object.keys(UNIT_TEXT[locale]).sort()).toEqual(["event", "monthly", "yearly"]);
    }
  });
  it("has the same number of plan items and requirements in both languages", () => {
    expect(PLAN_INCLUDES.en.length).toBe(PLAN_INCLUDES.es.length);
    expect(PLAN_REQUIREMENTS.en.length).toBe(PLAN_REQUIREMENTS.es.length);
    expect(Object.keys(QUOTE_TEXT.en).sort()).toEqual(Object.keys(QUOTE_TEXT.es).sort());
  });
});

describe("ufc (UF always with 2 decimals)", () => {
  it.each([
    [150, "1,50 UF"], [1110, "11,10 UF"], [480, "4,80 UF"], [600, "6,00 UF"], [50, "0,50 UF"],
    [105, "1,05 UF"], [10, "0,10 UF"], [0, "0,00 UF"], [123456, "1.234,56 UF"], [99990000, "999.900,00 UF"],
  ])("es: %i → %s", (c, s) => expect(ufc(c)).toBe(s));
  it.each([
    [150, "1.50 UF"], [1110, "11.10 UF"], [123456, "1,234.56 UF"],
  ])("en: %i → %s", (c, s) => expect(ufc(c, "en")).toBe(s));
});

describe("toQty", () => {
  it.each([
    ["", 1], ["abc", 1], ["0", 1], ["-3", 1], [0, 1], [NaN, 1], [undefined, 1], [null, 1], [Infinity, 1],
    ["7", 7], ["7.9", 7], [7.9, 7], ["10000", QTY_MAX], [1e9, QTY_MAX], ["12abc", 12],
  ])("%p → %i", (v, n) => expect(toQty(v)).toBe(n));
});

describe("calculate", () => {
  it("starts with only the plan: 1,50 UF / mes and a 6-month minimum", () => {
    const q = calculate(initialQuote());
    expect(q.monthly.map((l) => l.id)).toEqual(["plan"]);
    expect(q.totalMonthly).toBe(150);
    expect(q.other).toEqual([]);
    expect(q.totalOther).toBe(0);
    expect(q.minContract).toBe(true);
    expect(q.empty).toBe(false);
  });

  it("reproduces FyR's example: plan + 12 workers with Previred and DT = 11,10 UF", () => {
    let s = toggle(initialQuote(), "rem", true);
    s = setWorkers(s, 12);
    s = toggle(s, "prev", true);
    s = toggle(s, "dt", true);
    const q = calculate(s);
    expect(q.monthly.map((l) => [l.id, l.amount])).toEqual([["plan", 150], ["rem", 480], ["prev", 360], ["dt", 120]]);
    expect(ufc(q.totalMonthly)).toBe("11,10 UF");
  });

  it("does not allow Previred without Remuneraciones", () => {
    const s = toggle(initialQuote(), "prev", true);
    expect(s.prev).toBe(false);
    expect(canPrevired(s)).toBe(false);
  });

  it("does not allow DT below 5 workers, nor without Remuneraciones", () => {
    let s = toggle(initialQuote(), "rem", true);
    s = setWorkers(s, MIN_WORKERS_DT - 1);
    expect(canDT(s)).toBe(false);
    expect(toggle(s, "dt", true).dt).toBe(false);
    expect(canDT({ ...initialQuote(), workers: 6, rem: false })).toBe(false);
  });

  it("ignores Previred and DT flags in calculate when Remuneraciones is off (defensive)", () => {
    const s: QuoteState = { ...initialQuote(), prev: true, dt: true, workers: 8, rem: false };
    expect(calculate(s).totalMonthly).toBe(150);
  });

  it("suspends DT below 5 workers (kept, not charged) and charges it again at 5+", () => {
    let s = setWorkers(toggle(initialQuote(), "rem", true), 6);
    s = toggle(s, "dt", true);
    expect(calculate(s).monthly.some((l) => l.id === "dt")).toBe(true);
    s = setWorkers(s, 4);
    expect(dtSuspended(s)).toBe(true);
    expect(calculate(s).monthly.some((l) => l.id === "dt")).toBe(false);
    s = setWorkers(s, 5);
    expect(dtSuspended(s)).toBe(false);
    expect(calculate(s).monthly.find((l) => l.id === "dt")?.amount).toBe(50);
  });

  it("unselecting Remuneraciones also unselects Previred and DT", () => {
    let s = setWorkers(toggle(initialQuote(), "rem", true), 8);
    s = toggle(toggle(s, "prev", true), "dt", true);
    s = toggle(s, "rem", false);
    expect([s.rem, s.prev, s.dt]).toEqual([false, false, false]);
    expect(calculate(s).totalMonthly).toBe(150);
  });

  it("keeps annual and per-event services out of the monthly total", () => {
    let s = toggle(initialQuote(), "f22", true);
    s = toggle(s, "fin", true);
    s = setOtherQty(s, "fin", 3);
    const q = calculate(s);
    expect(q.totalMonthly).toBe(150);
    expect(q.other.map((l) => [l.id, l.qty, l.amount])).toEqual([["f22", 1, 600], ["fin", 3, 600]]);
    expect(q.totalOther).toBe(1200);
  });

  it("drops the 6-month minimum when the plan is removed", () => {
    const s = toggle(toggle(initialQuote(), "plan", false), "ctr", true);
    const q = calculate(s);
    expect(q.minContract).toBe(false);
    expect(q.monthly).toEqual([]);
    expect(q.totalOther).toBe(50);
  });

  it("is empty when nothing is selected", () => {
    expect(calculate(toggle(initialQuote(), "plan", false)).empty).toBe(true);
  });

  it("clamps quantities on the way in and inside calculate", () => {
    const s = setOtherQty(toggle(initialQuote(), "anx", true), "anx", "99999");
    expect(calculate(s).other[0].amount).toBe(50 * QTY_MAX);
    const raw = initialQuote();
    const zero: QuoteState = { ...raw, other: { ...raw.other, anx: { on: true, qty: 0 } } };
    expect(calculate(zero).other[0].amount).toBe(50);
    const huge: QuoteState = { ...raw, other: { ...raw.other, anx: { on: true, qty: 1e9 } } };
    expect(calculate(huge).other[0].amount).toBe(50 * QTY_MAX);
  });

  it("never mutates the previous state", () => {
    const a = initialQuote();
    const snapshot = JSON.stringify(a);
    toggle(a, "rem", true); setWorkers(a, 9); setOtherQty(a, "f22", 4); toggle(a, "f22", true);
    expect(JSON.stringify(a)).toBe(snapshot);
  });

  it("shows quantities with one rule: per-worker always, others only above 1", () => {
    let s = setWorkers(toggle(initialQuote(), "rem", true), 1);
    s = toggle(s, "ctr", true);
    const q = calculate(s);
    expect(q.monthly.map(showQty)).toEqual([false, true]);
    expect(q.other.map(showQty)).toEqual([false]);
    expect(calculate(setOtherQty(s, "ctr", 2)).other.map(showQty)).toEqual([true]);
  });
});

describe("quoteMessage", () => {
  it("lists services, totals and only the client fields that were filled (es)", () => {
    let s = setWorkers(toggle(initialQuote(), "rem", true), 3);
    s = toggle(s, "bal", true);
    const msg = quoteMessage(s, { ...EMPTY_CLIENT, razon: "  Ficticia   Demo SpA ", rut: "76.555.444-6" }, "11-12-2026");
    expect(msg).toContain("*Fecha:* 11-12-2026");
    expect(msg).toContain("• Razón social: Ficticia Demo SpA");
    expect(msg).toContain("• RUT: 76.555.444-6");
    expect(msg).not.toContain("Celular");
    expect(msg).toContain("• Cantidad de trabajadores: 3");
    expect(msg).toContain("• Remuneraciones (× 3 trab.): 1,20 UF / mes");
    expect(msg).toContain("• Balance anual: 6,00 UF (anual)");
    expect(msg).toContain("• Total mensual: 2,70 UF / mes");
    expect(msg).toContain("• Total otros servicios: 6,00 UF");
    expect(msg).toContain("Contratación mínima: 6 meses.");
  });
  it("speaks English when asked", () => {
    const s = setWorkers(toggle(initialQuote(), "rem", true), 2);
    const msg = quoteMessage(s, EMPTY_CLIENT, "11-12-2026", { locale: "en" });
    expect(msg).toContain("*Date:* 11-12-2026");
    expect(msg).toContain("• Payroll (× 2 empl.): 0.80 UF / month");
    expect(msg).toContain("• Monthly total: 2.30 UF / month");
    expect(msg).toContain("Minimum term: 6 months.");
  });
  it("e-mail variant has no bold markers and keeps typed asterisks", () => {
    const msg = quoteMessage(initialQuote(), { ...EMPTY_CLIENT, razon: "A*B SpA" }, "11-12-2026", { markdown: false });
    expect(msg).toContain("Razón social: A*B SpA");
    expect(msg).not.toContain("*Fecha");
  });
  it("WhatsApp variant strips formatting characters typed by the user", () => {
    const msg = quoteMessage(initialQuote(), { ...EMPTY_CLIENT, razon: "*Mega* _Demo_ SpA" }, "11-12-2026");
    expect(msg).toContain("• Razón social: Mega Demo SpA");
  });
  it("compact variant keeps totals and points to the link, or asks to attach the PDF", () => {
    const s = toggle(initialQuote(), "f22", true);
    const msg = quoteMessage(s, EMPTY_CLIENT, "11-12-2026", { markdown: false, compact: true });
    expect(msg).not.toContain("Servicios cotizados");
    expect(msg).toContain("Total mensual: 1,50 UF / mes");
    expect(msg).toContain("Adjunta el PDF");
    expect(msg).not.toContain("PDF adjunto");
    const linked = quoteMessage(s, EMPTY_CLIENT, "11-12-2026", { markdown: false, compact: true, link: "https://x.test/cotizador?f22=1" });
    expect(linked).toContain("enlace de abajo");
    expect(linked).not.toContain("Adjunta el PDF");
  });
  it("uses a generic title and no minimum term when the plan is not quoted", () => {
    const s = toggle(initialQuote(), "plan", false);
    expect(quoteTitle(s, "es")).toBe("Cotización de servicios · FyR Consultores y Auditores");
    const msg = quoteMessage(s, EMPTY_CLIENT, "11-12-2026");
    expect(msg).toContain("Aún no hay servicios seleccionados.");
    expect(msg).not.toContain("Contratación mínima");
  });
});

describe("turning services off", () => {
  it("lets a suspended DT be unselected, but not selected", () => {
    let s = setWorkers(toggle(initialQuote(), "rem", true), 6);
    s = setWorkers(toggle(s, "dt", true), 3);
    expect(dtSuspended(s)).toBe(true);
    s = toggle(s, "dt", false);
    expect(s.dt).toBe(false);
    expect(toggle(s, "dt", true).dt).toBe(false);
  });
});
