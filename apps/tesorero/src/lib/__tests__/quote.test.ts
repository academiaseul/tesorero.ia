import { describe, expect, it } from "vitest";
import {
  EMPTY_CLIENT, MIN_WORKERS_DT, MONTHLY, OTHER, PLAN, QTY_MAX, calculate, canDT, canPrevired, initialQuote,
  quoteMessage, setOtherQty, setWorkers, toQty, toggle, ufc,
} from "../quote";

const price = (id: string) => [PLAN, ...MONTHLY, ...OTHER].find((s) => s.id === id)?.price;

describe("catalogue (pinned to FyR's cotizador, docs/COTIZADOR.md)", () => {
  it.each([
    ["plan", 150], ["rem", 40], ["prev", 30], ["dt", 10],
    ["f22", 600], ["bal", 600], ["ctr", 50], ["anx", 50],
    ["fin", 200], ["ini", 200], ["ver", 200], ["dom", 200], ["giro", 200],
  ])("%s costs %i hundredths of UF", (id, cents) => {
    expect(price(id)).toBe(cents);
  });
  it("has exactly the 13 FyR services", () => {
    expect([PLAN, ...MONTHLY, ...OTHER].map((s) => s.id)).toEqual(
      ["plan", "rem", "prev", "dt", "f22", "bal", "ctr", "anx", "fin", "ini", "ver", "dom", "giro"]);
  });
  it("labels units like FyR does", () => {
    expect(OTHER.filter((o) => o.unit === "anual").map((o) => o.id)).toEqual(["f22", "bal"]);
    expect(MONTHLY.every((m) => m.unit === "mensual")).toBe(true);
  });
});

describe("ufc", () => {
  it.each([
    [150, "1,5 UF"], [1110, "11,1 UF"], [480, "4,8 UF"], [600, "6 UF"], [50, "0,5 UF"],
    [105, "1,05 UF"], [10, "0,1 UF"], [0, "0 UF"], [123456, "1.234,56 UF"], [99990000, "999.900 UF"],
  ])("%i → %s", (c, s) => expect(ufc(c)).toBe(s));
});

describe("toQty", () => {
  it.each([
    ["", 1], ["abc", 1], ["0", 1], ["-3", 1], [0, 1], [NaN, 1], [undefined, 1], [null, 1],
    ["7", 7], ["7.9", 7], [7.9, 7], ["10000", QTY_MAX], [1e9, QTY_MAX], ["12abc", 12],
  ])("%p → %i", (v, n) => expect(toQty(v)).toBe(n));
});

describe("calculate", () => {
  it("starts with only the plan: 1,5 UF / mes and a 6-month minimum", () => {
    const q = calculate(initialQuote());
    expect(q.monthly.map((l) => l.id)).toEqual(["plan"]);
    expect(q.totalMonthly).toBe(150);
    expect(q.other).toEqual([]);
    expect(q.totalOther).toBe(0);
    expect(q.minContract).toBe(true);
  });

  it("reproduces FyR's example: plan + 12 workers with Previred and DT = 11,1 UF", () => {
    let s = toggle(initialQuote(), "rem", true);
    s = setWorkers(s, 12);
    s = toggle(s, "prev", true);
    s = toggle(s, "dt", true);
    const q = calculate(s);
    expect(q.monthly.map((l) => [l.id, l.amount])).toEqual([["plan", 150], ["rem", 480], ["prev", 360], ["dt", 120]]);
    expect(ufc(q.totalMonthly)).toBe("11,1 UF");
  });

  it("does not allow Previred without Remuneraciones", () => {
    const s = toggle(initialQuote(), "prev", true);
    expect(s.prev).toBe(false);
    expect(canPrevired(s)).toBe(false);
  });

  it("does not allow DT below 5 workers", () => {
    let s = toggle(initialQuote(), "rem", true);
    s = setWorkers(s, MIN_WORKERS_DT - 1);
    expect(canDT(s)).toBe(false);
    expect(toggle(s, "dt", true).dt).toBe(false);
  });

  it("stops charging DT when workers drop below 5 and charges it again at 5+", () => {
    let s = setWorkers(toggle(initialQuote(), "rem", true), 6);
    s = toggle(s, "dt", true);
    expect(calculate(s).monthly.some((l) => l.id === "dt")).toBe(true);
    s = setWorkers(s, 4);
    expect(calculate(s).monthly.some((l) => l.id === "dt")).toBe(false);
    s = setWorkers(s, 5);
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

  it("clamps quantities on the way in and in calculate", () => {
    const s = setOtherQty(toggle(initialQuote(), "anx", true), "anx", "99999");
    expect(calculate(s).other[0].amount).toBe(50 * QTY_MAX);
  });

  it("never mutates the previous state", () => {
    const a = initialQuote();
    const snapshot = JSON.stringify(a);
    toggle(a, "rem", true); setWorkers(a, 9); setOtherQty(a, "f22", 4); toggle(a, "f22", true);
    expect(JSON.stringify(a)).toBe(snapshot);
  });
});

describe("quoteMessage", () => {
  it("lists services, totals and only the client fields that were filled", () => {
    let s = setWorkers(toggle(initialQuote(), "rem", true), 3);
    s = toggle(s, "bal", true);
    const msg = quoteMessage(s, { ...EMPTY_CLIENT, razon: "  Ficticia   Demo SpA ", rut: "76.555.444-6" }, "11-12-2026");
    expect(msg).toContain("*Fecha:* 11-12-2026");
    expect(msg).toContain("• Razón social: Ficticia Demo SpA");
    expect(msg).toContain("• RUT: 76.555.444-6");
    expect(msg).not.toContain("Celular");
    expect(msg).toContain("• Cantidad de trabajadores: 3");
    expect(msg).toContain("• Remuneraciones (× 3 trab.): 1,2 UF / mes");
    expect(msg).toContain("• Balance anual: 6 UF (anual)");
    expect(msg).toContain("• Total mensual: 2,7 UF / mes");
    expect(msg).toContain("• Total otros servicios: 6 UF");
    expect(msg).toContain("Contratación mínima: 6 meses.");
  });
  it("strips WhatsApp bold markers for e-mail", () => {
    const msg = quoteMessage(initialQuote(), EMPTY_CLIENT, "11-12-2026", { markdown: false });
    expect(msg).not.toContain("*");
    expect(msg).not.toContain("Datos del cliente");
  });
  it("says so when nothing is selected", () => {
    const msg = quoteMessage(toggle(initialQuote(), "plan", false), EMPTY_CLIENT, "11-12-2026");
    expect(msg).toContain("Aún no hay servicios seleccionados.");
    expect(msg).not.toContain("Contratación mínima");
  });
});
