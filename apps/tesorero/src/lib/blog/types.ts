import type { Dict } from "@/lib/i18n";

/**
 * Blog content model. Posts are TypeScript modules (no Markdown, no HTML strings): the page renders
 * these blocks with React, so nothing is injected as raw HTML.
 *
 * Inline text in `p`, list items, callouts and FAQ answers supports two marks only:
 * - links: `[texto](/cotizador)` (internal paths) or `[SII](https://www.sii.cl/...)` (external)
 * - bold: `**texto**`
 */
export type Block =
  | { type: "p"; text: string }
  /** Section heading; `id` is the in-page anchor (ASCII, lowercase, hyphens). */
  | { type: "h2"; id: string; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: readonly string[] }
  | { type: "ol"; items: readonly string[] }
  /** Highlighted note. `warn` for deadlines, penalties or common mistakes. */
  | { type: "callout"; tone: "info" | "warn"; title?: string; text: string }
  /**
   * Worked example with illustrative amounts. Always fictitious, always labelled as an example;
   * every figure must follow from the stated rule (show the arithmetic in `note`).
   */
  | { type: "example"; title: string; rows: readonly { label: string; value: string }[]; note?: string };

export type PostContent = {
  /** <title> and H1. Under ~60 characters when possible. */
  title: string;
  /** Meta description: 120–160 characters, plain language. */
  description: string;
  /** One or two sentences shown on the blog index card. */
  excerpt: string;
  body: readonly Block[];
  /** Frequently asked questions, rendered at the end and as FAQ structured data. */
  faq: readonly { q: string; a: string }[];
};

export type PostSource = {
  /** Title of the official page or law, as published. */
  title: string;
  url: string;
  publisher: "SII" | "BCN" | "Tesorería" | "Dirección del Trabajo" | "Diario Oficial" | "Otro";
};

export type PostCategory = "impuestos" | "iva" | "honorarios" | "empresa";

export type Post = {
  /** URL slug, Spanish, shared by both languages: /blog/<slug>. */
  slug: string;
  category: PostCategory;
  /** ISO dates (YYYY-MM-DD). */
  published: string;
  updated: string;
  /** Minutes to read the Spanish version. */
  readingMinutes: number;
  /**
   * Professional review. Every post starts as "pending" and shows a notice until a FyR accountant
   * reviews it; set reviewedBy/reviewedOn only after that review really happened.
   */
  review: { status: "pending" } | { status: "reviewed"; reviewedBy: string; reviewedOn: string };
  /** Official sources the facts were checked against (at least two). */
  sources: readonly PostSource[];
  content: Dict<PostContent>;
};

export const CATEGORY_LABEL: Dict<Record<PostCategory, string>> = {
  es: { impuestos: "Impuestos", iva: "IVA", honorarios: "Honorarios", empresa: "Tu empresa" },
  en: { impuestos: "Taxes", iva: "VAT (IVA)", honorarios: "Fee receipts", empresa: "Your business" },
};
