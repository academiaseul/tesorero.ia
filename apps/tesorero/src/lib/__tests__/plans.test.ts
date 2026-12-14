import { describe, expect, it } from "vitest";
import { PLANS } from "../plans";

describe("plans", () => {
  it("starts at 1,5 UF as stated in the commercial brief", () => {
    expect(Math.min(...PLANS.map((p) => p.uf))).toBe(1.5);
  });
  it("uses the plan ids the API accepts", () => {
    expect(PLANS.map((p) => p.id)).toEqual(["esencial", "pyme", "pyme_plus"]);
  });
});
