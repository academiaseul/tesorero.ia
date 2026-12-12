import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { HTML_LANG } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import "./globals.css";

const META = {
  es: {
    title: "Tesorero.ai · Contabilidad simplificada",
    description: "Gestiona tus ingresos, gastos e impuestos en un solo lugar, con inteligencia artificial y el respaldo de contadores expertos.",
  },
  en: {
    title: "Tesorero.ai · Simplified accounting",
    description: "Manage your income, expenses and taxes in one place, with artificial intelligence and the backing of expert accountants.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const m = META[await getLocale()];
  return {
    title: { default: m.title, template: "%s · Tesorero.ai" },
    description: m.description,
    robots: { index: false, follow: false }, // prototype: keep out of search engines
  };
}

export const viewport: Viewport = { themeColor: "#102820" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={HTML_LANG[locale]} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-canvas">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
          {locale === "en" ? "Skip to content" : "Saltar al contenido"}
        </a>
        {children}
      </body>
    </html>
  );
}
