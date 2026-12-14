import type { Dict } from "./i18n";

/**
 * FyR Consultores y Auditores — public business contact, as published on FyR's own cotizador
 * and website (shared by FyR for this purpose). Business contact only: never client data.
 */
export const FYR_CONTACT = {
  name: "FyR Consultores y Auditores",
  legalName: "Figueroa & Riquelme Consultores y Auditores",
  phone: "+56987096898",
  phoneLabel: "+56 9 8709 6898",
  whatsapp: "56987096898",
  email: "info@figueroayriquelme.cl",
  web: "https://figueroayriquelme.cl",
  webLabel: "figueroayriquelme.cl",
  address: "Núcleo Los Trapenses, Camino Los Trapenses 2140, Oficina 301-13, Lo Barnechea, Santiago, Chile",
  addressShort: "Camino Los Trapenses 2140, Of. 301-13, Lo Barnechea, Santiago",
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Camino Los Trapenses 2140, Oficina 301-13, Lo Barnechea, Santiago, Chile")}`,
} as const;

export const whatsappUrl = (text: string) => `https://wa.me/${FYR_CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

/**
 * Plain address check for a typed recipient: one address, nothing that could add recipients,
 * mailto fields or a URL fragment (`#`), and no percent-escapes.
 */
export const isEmail = (v: string) => /^[^\s@,;?&<>"'#%/]+@[^\s@,;?&<>"'#%/]+\.[^\s@,;?&<>"'#%/]{2,}$/.test(v.trim());

/** Encode an address for a mailto: URL, keeping the @ readable. */
const encAddr = (a: string) => encodeURIComponent(a.trim()).replace(/%40/g, "@");

/** mailto link; defaults to FyR. Addresses should pass isEmail; they are encoded as well. */
export function mailtoUrl(subject: string, body: string, opts: { to?: string; cc?: string } = {}): string {
  const to = encAddr(opts.to ?? FYR_CONTACT.email);
  const cc = opts.cc ? `&cc=${encAddr(opts.cc)}` : "";
  return `mailto:${to}?subject=${encodeURIComponent(subject)}${cc}&body=${encodeURIComponent(body)}`;
}

/**
 * Inbox that receives quote requests sent from the site. Set NEXT_PUBLIC_CONTACT_EMAIL (e.g. info@tesorero.ai)
 * only once that domain and mailbox exist: until then, or if the value is not one valid address, it is FyR's.
 * NEXT_PUBLIC_ values are inlined at build time, so change it in Vercel and redeploy.
 * When the inbox is not FyR's, quote e-mails copy FyR, who delivers the service.
 */
export function resolveContactInbox(configured: string | undefined) {
  const v = (configured ?? "").trim();
  return isEmail(v) && v.toLowerCase() !== FYR_CONTACT.email
    ? { email: v, name: "Tesorero.ai", own: true }
    : { email: FYR_CONTACT.email, name: "FyR", own: false };
}

export const CONTACT_INBOX = resolveContactInbox(process.env.NEXT_PUBLIC_CONTACT_EMAIL);

/** Conservative limit: some mail handlers (Outlook on Windows) truncate or reject longer mailto URLs. */
export const MAILTO_MAX = 1800;

export const FYR_SERVICE_KEYS = ["contabilidad", "tributaria", "remuneraciones", "sii", "declaraciones", "fiscalizaciones"] as const;
export type FyrServiceKey = (typeof FYR_SERVICE_KEYS)[number];

/** FyR services for companies beyond the simplified plan (from FyR's own material). */
export const FYR_SERVICES: Dict<Record<FyrServiceKey, string>> = {
  es: {
    contabilidad: "Contabilidad externalizada y gestión financiera",
    tributaria: "Asesoría y cumplimiento tributario",
    remuneraciones: "Gestión de remuneraciones",
    sii: "Regularizaciones, desbloqueos y gestiones ante el SII",
    declaraciones: "Declaraciones de impuestos y declaraciones juradas",
    fiscalizaciones: "Apoyo en fiscalizaciones y reconstrucciones contables",
  },
  en: {
    contabilidad: "Outsourced accounting and financial management",
    tributaria: "Tax advisory and compliance",
    remuneraciones: "Payroll management",
    sii: "Regularizations, unblocking and procedures with the SII (tax authority)",
    declaraciones: "Tax returns and sworn statements",
    fiscalizaciones: "Support during tax audits and accounting reconstructions",
  },
};
