import type { Metadata } from "next";
import Link from "next/link";
import { Logo, buttonClass } from "@tesorero/ui";
import { getLocale } from "@/lib/locale";
import { ERROR_MESSAGES } from "./error-messages";

// Replaces Next's built-in English 404, so a missing page reads in the visitor's language (Spanish by default).
export async function generateMetadata(): Promise<Metadata> {
  return { title: ERROR_MESSAGES[await getLocale()].notFound.metaTitle };
}

export default async function NotFound() {
  const t = ERROR_MESSAGES[await getLocale()];
  return (
    <main id="contenido" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
      <Link href="/" aria-label={t.homeLabel} className="self-start"><Logo /></Link>
      <p className="mt-10 font-mono text-xs uppercase tracking-[0.2em] text-mint-700">{t.notFound.eyebrow}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.notFound.title}</h1>
      <p className="mt-2 text-ink-muted">{t.notFound.lead}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={buttonClass("dark")}>{t.home}</Link>
        <Link href="/blog" className={buttonClass("secondary")}>{t.notFound.blog}</Link>
      </div>
    </main>
  );
}
