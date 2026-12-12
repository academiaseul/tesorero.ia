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
} as const;

export const whatsappUrl = (text: string) => `https://wa.me/${FYR_CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

export const mailtoUrl = (subject: string, body: string) =>
  `mailto:${FYR_CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** FyR services for companies beyond the simplified plan (from FyR's own material). */
export const FYR_SERVICES = [
  { key: "contabilidad", title: "Contabilidad externalizada y gestión financiera" },
  { key: "tributaria", title: "Asesoría y cumplimiento tributario" },
  { key: "remuneraciones", title: "Gestión de remuneraciones" },
  { key: "sii", title: "Regularizaciones, desbloqueos y gestiones ante el SII" },
  { key: "declaraciones", title: "Declaraciones de impuestos y declaraciones juradas" },
  { key: "fiscalizaciones", title: "Apoyo en fiscalizaciones y reconstrucciones contables" },
] as const;
