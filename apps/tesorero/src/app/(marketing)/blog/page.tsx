import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { DemoBanner } from "@tesorero/ui";
import { OG_LOCALE } from "@/components/blog/format";
import { PostCard } from "@/components/blog/post-card";
import { CtaBand } from "@/components/blog/sections";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { POSTS } from "@/lib/blog/posts";
import { getLocale } from "@/lib/locale";
import { SITE_NAME } from "@/lib/site";
import { MESSAGES } from "./messages";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = MESSAGES[locale];
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: { canonical: "/blog" },
    // openGraph replaces the layout's whole object (shallow merge), so siteName and locale are repeated.
    openGraph: {
      type: "website", url: "/blog", title: `${t.metaTitle} · ${SITE_NAME}`, description: t.metaDescription,
      siteName: SITE_NAME, locale: OG_LOCALE[locale],
    },
  };
}

export default async function BlogIndex() {
  const locale = await getLocale();
  const t = MESSAGES[locale];
  return (
    <>
      <DemoBanner locale={locale} />
      <MarketingHeader />
      <main id="contenido">
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:pt-16">
          <header className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-forest-600">{t.eyebrow}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-forest-900 sm:text-5xl sm:leading-[1.08]">{t.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t.lead}</p>
            <p className="mt-4 flex items-start gap-2 text-sm text-ink-muted">
              <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-mint-700" />
              {t.reviewNote}
            </p>
          </header>
          <section aria-label={t.listLabel} className="mt-12">
            {POSTS.length > 0 ? (
              <ul className="grid gap-5 md:grid-cols-2">
                {POSTS.map((post) => (
                  <li key={post.slug} className="flex">
                    <PostCard post={post} locale={locale} className="w-full" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-line bg-white p-6 text-ink-muted">{t.empty}</p>
            )}
          </section>
        </div>
        <CtaBand locale={locale} />
      </main>
      <MarketingFooter />
    </>
  );
}
