import Link from "next/link";
import { buttonClass, cn } from "@tesorero/ui";
import { safeHref } from "@/lib/blog/inline";
import type { PostContent, PostSource } from "@/lib/blog/types";
import type { Locale } from "@/lib/i18n";
import { ExternalAnchor, Inline } from "./inline";
import { BLOG_UI } from "./messages";
import { HEADING_SCROLL } from "./post-body";

/** Ids of the sections the article page adds after the body (kept clear of post h2 ids by the "blog-" prefix). */
export const SECTION_ID = { faq: "blog-faq", sources: "blog-fuentes" } as const;

const SECTION_H2 = cn("text-2xl font-semibold tracking-tight text-forest-900", HEADING_SCROLL);

export function Faq({ items, locale }: { items: PostContent["faq"]; locale: Locale }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={SECTION_ID.faq} className="mt-16">
      <h2 id={SECTION_ID.faq} className={SECTION_H2}>{BLOG_UI[locale].faq}</h2>
      <dl className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
        {items.map((f, i) => (
          <div key={i} className="px-5 py-4 sm:px-6 sm:py-5">
            <dt className="font-semibold leading-snug text-forest-900">{f.q}</dt>
            <dd className="mt-2 leading-relaxed text-ink"><Inline text={f.a} locale={locale} /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Sources({ sources, locale }: { sources: readonly PostSource[]; locale: Locale }) {
  if (sources.length === 0) return null;
  const t = BLOG_UI[locale];
  return (
    <section aria-labelledby={SECTION_ID.sources} className="mt-16">
      <h2 id={SECTION_ID.sources} className={SECTION_H2}>{t.sources}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t.sourcesLead}</p>
      <ul className="mt-5 space-y-4">
        {sources.map((s) => {
          const target = safeHref(s.url);
          // Titles are quoted as published, in Spanish: mark the language on English pages (WCAG 3.1.2),
          // leaving the "(opens in a new tab)" note in the page language.
          const title = locale === "es" ? s.title : <span lang="es">{s.title}</span>;
          return (
            <li key={s.url} className="flex flex-col gap-0.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                {t.publisher[s.publisher]}
              </span>
              <span className="leading-snug">
                {target?.external ? <ExternalAnchor href={target.href} locale={locale}>{title}</ExternalAnchor> : title}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Closing call to action: quote online or compare plans. */
export function CtaBand({ locale }: { locale: Locale }) {
  const t = BLOG_UI[locale].cta;
  return (
    <section aria-labelledby="blog-cta" className="bg-forest-900 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-7 px-5 py-12 sm:py-14 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-400">{t.eyebrow}</p>
          <h2 id="blog-cta" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{t.title}</h2>
          <p className="mt-2 leading-relaxed text-forest-100/85">{t.lead}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link href="/cotizador" className={buttonClass("primary", "lg")}>{t.quote}</Link>
          <Link href="/planes"
            className="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/30 px-6 text-base font-medium text-white transition-colors hover:bg-white/10">
            {t.plans}
          </Link>
        </div>
      </div>
    </section>
  );
}
