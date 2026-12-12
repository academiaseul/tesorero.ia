import type { Dict } from "@/lib/i18n";

type BlogMessages = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  lead: string;
  reviewNote: string;
  listLabel: string;
  empty: string;
};

export const MESSAGES = {
  es: {
    metaTitle: "Blog: impuestos y contabilidad, en simple",
    metaDescription: "Guías claras sobre F29, IVA, boletas de honorarios e inicio de actividades en Chile, para pymes e independientes que no son contadores.",
    eyebrow: "Guías para pymes e independientes",
    title: "Blog: impuestos y contabilidad, en simple",
    lead: "Explicamos los trámites tributarios de una pyme o un independiente en Chile sin jerga: qué son, cuándo vencen y cómo evitar errores comunes.",
    reviewNote: "Cada artículo cita fuentes oficiales y muestra si ya lo revisó un contador de FyR Consultores y Auditores.",
    listLabel: "Artículos",
    empty: "Pronto publicaremos los primeros artículos.",
  },
  en: {
    metaTitle: "Blog: taxes and accounting, made simple",
    metaDescription: "Plain-language guides to Chile's F29, VAT (IVA), fee receipts and registering your business, for small businesses and freelancers.",
    eyebrow: "Guides for small businesses and freelancers",
    title: "Blog: taxes and accounting, made simple",
    lead: "We explain the tax paperwork of a small business or freelancer in Chile without jargon: what it is, when it is due and how to avoid common mistakes.",
    reviewNote: "Every article cites official sources and shows whether a FyR Consultores y Auditores accountant has reviewed it.",
    listLabel: "Articles",
    empty: "The first articles are coming soon.",
  },
} satisfies Dict<BlogMessages>;
