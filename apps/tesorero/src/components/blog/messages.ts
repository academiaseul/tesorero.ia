import type { PostSource } from "@/lib/blog/types";
import type { Dict } from "@/lib/i18n";

/** Copy shared by the blog components (index cards, article page). Page copy lives in the page's messages.ts. */
type BlogUi = {
  newTab: string;
  breadcrumb: string;
  home: string;
  blog: string;
  toc: string;
  faq: string;
  sources: string;
  sourcesLead: string;
  publisher: Record<PostSource["publisher"], string>;
  readingTime: (minutes: number) => string;
  updated: string;
  example: string;
  calloutLabel: Record<"info" | "warn", string>;
  review: {
    pending: string;
    reviewedBy: string;
    on: string;
    disclaimer: string;
    chipPending: string;
    chipReviewed: string;
  };
  others: string;
  cta: { eyebrow: string; title: string; lead: string; quote: string; plans: string };
};

export const BLOG_UI = {
  es: {
    newTab: "(se abre en otra pestaña)",
    breadcrumb: "Ruta de navegación",
    home: "Inicio",
    blog: "Blog",
    toc: "En este artículo",
    faq: "Preguntas frecuentes",
    sources: "Fuentes oficiales",
    sourcesLead: "Revisamos los datos de este artículo en estas fuentes. Antes de decidir, confirma siempre la versión vigente.",
    publisher: {
      SII: "SII",
      BCN: "BCN",
      Tesorería: "Tesorería",
      "Dirección del Trabajo": "Dirección del Trabajo",
      "Diario Oficial": "Diario Oficial",
      Otro: "Otra fuente",
    },
    readingTime: (m: number) => `${m} min de lectura`,
    updated: "Actualizado el",
    example: "Ejemplo con montos ficticios",
    calloutLabel: { info: "Nota", warn: "Atención" },
    review: {
      pending: "Artículo en revisión por FyR Consultores y Auditores. Es información general y no reemplaza la asesoría de un contador.",
      reviewedBy: "Revisado por",
      on: "el",
      disclaimer: "Es información general y no reemplaza la asesoría de un contador.",
      chipPending: "En revisión FyR",
      chipReviewed: "Revisado por FyR",
    },
    others: "Otros artículos",
    cta: {
      eyebrow: "Tesorero.ai × FyR",
      title: "Ordena tus impuestos sin hacerlo solo",
      lead: "Tesorero.ai ordena tus ventas y compras y prepara el borrador de tu F29. Un contador de FyR lo revisa antes de que declares.",
      quote: "Cotizar en línea",
      plans: "Ver planes",
    },
  },
  en: {
    newTab: "(opens in a new tab)",
    breadcrumb: "Breadcrumb",
    home: "Home",
    blog: "Blog",
    toc: "On this page",
    faq: "Frequently asked questions",
    sources: "Official sources",
    sourcesLead: "We checked the facts in this article against these sources. Before you decide, always confirm the current version.",
    publisher: {
      SII: "SII (tax authority)",
      BCN: "BCN (Library of Congress)",
      Tesorería: "Tesorería (Treasury)",
      "Dirección del Trabajo": "Dirección del Trabajo (Labour Office)",
      "Diario Oficial": "Diario Oficial (Official Gazette)",
      Otro: "Other source",
    },
    readingTime: (m: number) => `${m} min read`,
    updated: "Updated",
    example: "Example with fictitious amounts",
    calloutLabel: { info: "Note", warn: "Warning" },
    review: {
      pending: "Article under review by FyR Consultores y Auditores. It is general information and does not replace advice from an accountant.",
      reviewedBy: "Reviewed by",
      on: "on",
      disclaimer: "It is general information and does not replace advice from an accountant.",
      chipPending: "Under FyR review",
      chipReviewed: "Reviewed by FyR",
    },
    others: "More articles",
    cta: {
      eyebrow: "Tesorero.ai × FyR",
      title: "Get your taxes in order without doing it alone",
      lead: "Tesorero.ai organizes your sales and purchases and prepares a draft of your F29 (monthly tax return). A FyR accountant reviews it before you file.",
      quote: "Get a quote online",
      plans: "See plans",
    },
  },
} satisfies Dict<BlogUi>;
