"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Logo, buttonClass } from "@tesorero/ui";
import type { Locale } from "@/lib/i18n";
import { ERROR_MESSAGES } from "./error-messages";

const noop = () => () => {};
/** The root layout already set <html lang> from the visitor's language (Spanish-only in the portals). */
const pageLocale = (): Locale => (document.documentElement.lang.startsWith("en") ? "en" : "es");

// Replaces Next's built-in English error screen for errors below the root layout.
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = ERROR_MESSAGES[useSyncExternalStore(noop, pageLocale, () => "es" as const)];
  return (
    <main id="contenido" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
      <Link href="/" aria-label={t.homeLabel} className="self-start"><Logo /></Link>
      <p className="mt-10 font-mono text-xs uppercase tracking-[0.2em] text-mint-700">{t.error.eyebrow}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.error.title}</h1>
      <p className="mt-2 text-ink-muted">{t.error.lead}</p>
      {error.digest ? <p className="mt-2 font-mono text-xs text-ink-subtle">{t.error.ref}: {error.digest}</p> : null}
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={retry} className={buttonClass("dark")}>{t.error.retry}</button>
        <Link href="/" className={buttonClass("secondary")}>{t.home}</Link>
      </div>
    </main>
  );
}
