import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "FyR Consultores y Auditores",
  description: "Sitio renovado de FyR. Borrador: contenido pendiente de aprobación de FyR.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={GeistSans.variable}>
      <body className="min-h-screen bg-canvas">{children}</body>
    </html>
  );
}
