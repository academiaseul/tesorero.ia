import { describe, expect, it } from "vitest";
import { clp, date, isValidRut, periodLabel, previousPeriod, uf } from "./format";

describe("format", () => {
  it("formats CLP the Chilean way", () => {
    expect(clp(2100000)).toBe("$2.100.000");
    expect(clp(0)).toBe("$0");
    expect(clp(-1500)).toBe("-$1.500");
    expect(clp(999)).toBe("$999");
  });
  it("formats UF with decimal comma", () => expect(uf(1.5)).toBe("1,50 UF"));
  it("formats UF with decimal point in English", () => expect(uf(1.5, "en")).toBe("1.50 UF"));
  it("labels CLP explicitly in English", () => {
    expect(clp(1234567, "en")).toBe("CLP 1,234,567");
    expect(clp(-1234, "en")).toBe("-CLP 1,234");
    expect(clp(1234567)).toBe("$1.234.567");
  });
  it("formats dates dd-mm-aaaa", () => expect(date("2026-12-11")).toBe("11-12-2026"));
  it("labels periods in Spanish", () => {
    expect(periodLabel("2026-12")).toBe("Diciembre 2026");
    expect(periodLabel("2026-07", { short: true })).toBe("Jul");
  });
  it("computes previous period across years", () => {
    expect(previousPeriod("2026-01")).toBe("2025-12");
    expect(previousPeriod("2026-11")).toBe("2026-10");
  });
  it("validates RUT check digits", () => {
    expect(isValidRut("11.111.111-1")).toBe(true);
    expect(isValidRut("12.345.678-5")).toBe(true);
    expect(isValidRut("12.345.678-9")).toBe(false);
    expect(isValidRut("")).toBe(false);
  });
});
