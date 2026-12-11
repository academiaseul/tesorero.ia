import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Tesorero.ai · Contabilidad simplificada", template: "%s · Tesorero.ai" },
  description: "Gestiona tus ingresos, gastos e impuestos en un solo lugar, con inteligencia artificial y el respaldo de contadores expertos.",
  robots: { index: false, follow: false }, // prototype: keep out of search engines
};

export const viewport: Viewport = { themeColor: "#102820" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-canvas">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
