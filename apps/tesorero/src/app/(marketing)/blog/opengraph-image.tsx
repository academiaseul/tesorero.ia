import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/components/blog/og-card";

// Social cards are in Spanish, the site's main language, whatever the visitor's locale.
export const alt = "Blog de Tesorero.ai: impuestos y contabilidad, en simple";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Blog", title: "Impuestos y contabilidad, en simple", footer: "Blog · Tesorero.ai × FyR" });
}
