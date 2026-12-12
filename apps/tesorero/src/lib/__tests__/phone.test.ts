import { describe, expect, it } from "vitest";
import { formatMobile, isValidMobileInput, normalizeMobile } from "../phone";

// Obviously fictitious numbers only.
describe("normalizeMobile", () => {
  it.each([
    "+56 9 1234 5678",
    "+56912345678",
    "912345678",
    "9 1234 5678",
    "56 9 1234-5678",
    "(+56) 9.1234.5678",
    "  +56 9 1234 5678  ",
  ])("accepts %j", (input) => {
    expect(normalizeMobile(input)).toBe("+56912345678");
  });

  it.each([
    "",
    "   ",
    "12345678", // eight digits
    "812345678", // landline-like: must start with 9
    "+56 2 2123 4567", // Santiago landline
    "+9 1234 5678", // "+" without the country code
    "+54 9 1234 5678", // another country
    "56 9 1234 56789", // ten digits after 56
    "0 9 1234 5678",
    "9 1234 567a",
    "+56 9 1234 5678 ext 2",
  ])("rejects %j", (input) => {
    expect(normalizeMobile(input)).toBeNull();
  });
});

describe("isValidMobileInput", () => {
  it("treats a blank field as valid because the phone is optional", () => {
    expect(isValidMobileInput("")).toBe(true);
    expect(isValidMobileInput("   ")).toBe(true);
  });
  it("validates non-blank input with the API rules", () => {
    expect(isValidMobileInput("9 0000 0101")).toBe(true);
    expect(isValidMobileInput("2 2123 4567")).toBe(false);
  });
});

describe("formatMobile", () => {
  it("formats any accepted input as +56 9 1234 5678", () => {
    expect(formatMobile("+56900000101")).toBe("+56 9 0000 0101");
    expect(formatMobile("56 9 1234-5678")).toBe("+56 9 1234 5678");
  });
  it("leaves unparseable input as typed", () => {
    expect(formatMobile(" 123 ")).toBe("123");
  });
});
