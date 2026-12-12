"use client";

import { GeistSans } from "geist/font/sans";
import { buttonClass } from "@tesorero/ui";
import { ERROR_MESSAGES } from "./error-messages";
import "./globals.css";

// Last-resort screen when the root layout itself fails. It replaces the whole document, so it cannot
// know the visitor's language: it uses the site's default, Spanish, instead of Next's English screen.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = ERROR_MESSAGES.es;
  return (
    <html lang="es-CL" className={GeistSans.variable}>
      <body className="min-h-screen bg-canvas">
        <title>{t.error.title}</title>
        <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700">{t.error.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.error.title}</h1>
          <p className="mt-2 text-ink-muted">{t.error.lead}</p>
          {error.digest ? <p className="mt-2 font-mono text-xs text-ink-subtle">{t.error.ref}: {error.digest}</p> : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={retry} className={buttonClass("dark")}>{t.error.retry}</button>
            {/* A full page load, not client navigation: the app shell is what failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={buttonClass("secondary")}>{t.home}</a>
          </div>
        </main>
      </body>
    </html>
  );
}
