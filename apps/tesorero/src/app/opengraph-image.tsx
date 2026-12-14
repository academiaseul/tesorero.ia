import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/components/blog/og-card";

// Default social card for every page without its own. In Spanish, the site's main language.
export const alt = "Tesorero.ai · Contabilidad simplificada, con el respaldo de FyR Consultores y Auditores";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    eyebrow: "Contabilidad simplificada",
    title: "Tus ingresos, gastos e impuestos en un solo lugar",
    footer: "Con el respaldo de FyR Consultores y Auditores",
  });
}
