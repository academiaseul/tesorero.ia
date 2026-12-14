/**
 * Chilean mobile numbers, mirroring the rules of POST /public/register in services/api:
 * spaces, dashes, dots and parentheses are ignored, the country code (+56 or 56) is optional,
 * and the number itself is nine digits starting with 9. Canonical form: "+569XXXXXXXX".
 * Safe to import from server and client components.
 */
const SEPARATORS = /[\s\-.()]/g;
const MOBILE = /^(?:\+?56)?(9\d{8})$/;

/** "+569XXXXXXXX", or null when the input is blank or not a Chilean mobile number. */
export function normalizeMobile(input: string): string | null {
  const match = MOBILE.exec(input.replace(SEPARATORS, ""));
  return match ? `+56${match[1]}` : null;
}

/** The field is optional: blank is valid; anything else must be a Chilean mobile number. */
export function isValidMobileInput(input: string): boolean {
  return input.trim() === "" || normalizeMobile(input) !== null;
}

/** Display form "+56 9 1234 5678". Returns the trimmed input unchanged when it can't be parsed. */
export function formatMobile(input: string): string {
  const n = normalizeMobile(input);
  if (!n) return input.trim();
  return `+56 9 ${n.slice(4, 8)} ${n.slice(8)}`;
}
