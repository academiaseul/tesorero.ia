import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { DemoBanner } from "@tesorero/ui";
import { OG_LOCALE, formatPostDate } from "@/components/blog/format";
import { JsonLd, articleJsonLd } from "@/components/blog/json-ld";
import { BLOG_UI } from "@/components/blog/messages";
import { PostBody } from "@/components/blog/post-body";
import { PostCard } from "@/components/blog/post-card";
import { ReviewNotice } from "@/components/blog/review-notice";
import { CtaBand, Faq, SECTION_ID, Sources } from "@/components/blog/sections";
import { Toc, tocFromBlocks } from "@/components/blog/toc";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { POSTS, getPost } from "@/lib/blog/posts";
import { CATEGORY_LABEL } from "@/lib/blog/types";
import { getLocale } from "@/lib/locale";
import { SITE_NAME } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

/** Every article is known at build time; the page itself is still rendered per request (locale cookie). */
export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) notFound(); // renders app/not-found.tsx with its own (translated) title
  const locale = await getLocale();
  const c = post.content[locale];
  const path = `/blog/${post.slug}`;
  return {
    title: c.title,
    description: c.description,
    alternates: { canonical: path },
    // openGraph replaces the layout's whole object (shallow merge), so siteName and locale are repeated.
    // No `images`: the colocated opengraph-image.tsx provides them (and X falls back to them).
    openGraph: {
      type: "article", url: path, title: c.title, description: c.description,
      publishedTime: post.published, modifiedTime: post.updated,
      section: CATEGORY_LABEL[locale][post.category], siteName: SITE_NAME, locale: OG_LOCALE[locale],
    },
    twitter: { card: "summary_large_image", title: c.title, description: c.description },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const locale = await getLocale();
  const t = BLOG_UI[locale];
  const c = post.content[locale];
  const toc = [
    ...tocFromBlocks(c.body),
    ...(c.faq.length > 0 ? [{ id: SECTION_ID.faq, text: t.faq }] : []),
    ...(post.sources.length > 0 ? [{ id: SECTION_ID.sources, text: t.sources }] : []),
  ];
  const others = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <DemoBanner locale={locale} />
      <MarketingHeader />
      <main id="contenido">
        <JsonLd data={articleJsonLd(post, locale)} />
        <article className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:pt-10">
          <nav aria-label={t.breadcrumb}>
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-ink-muted">
              <li><Link href="/" className="hover:text-forest-900 hover:underline">{t.home}</Link></li>
              <li aria-hidden><ChevronRight className="h-3.5 w-3.5 text-ink-subtle" /></li>
              <li><Link href="/blog" className="hover:text-forest-900 hover:underline">{t.blog}</Link></li>
              <li aria-hidden><ChevronRight className="h-3.5 w-3.5 text-ink-subtle" /></li>
              <li aria-current="page" className="max-w-[40ch] truncate text-ink">{c.title}</li>
            </ol>
          </nav>

          <header className="mt-8 max-w-3xl">
            <h1 className="text-[2rem] font-semibold leading-[1.15] tracking-tight text-forest-900 sm:text-[2.5rem] sm:leading-[1.1]">
              {c.title}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
              <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-medium text-forest-700">
                {CATEGORY_LABEL[locale][post.category]}
              </span>
              <time dateTime={post.published}>{formatPostDate(post.published, locale)}</time>
              <span aria-hidden>·</span>
              <span>{t.readingTime(post.readingMinutes)}</span>
              {post.updated !== post.published ? (
                <>
                  <span aria-hidden>·</span>
                  <span>{t.updated} <time dateTime={post.updated}>{formatPostDate(post.updated, locale)}</time></span>
                </>
              ) : null}
            </p>
            <ReviewNotice review={post.review} locale={locale} className="mt-6 max-w-[36rem]" />
          </header>

          {/* Body column first, aligned with the title; on lg the TOC sits in a sticky column on the right.
              36rem at the 17px body size is ~72 characters per line (the readable 65–75ch measure); the
              column keeps that cap below lg too, where there is no grid to limit it (tablets). */}
          <div className="mt-10 lg:grid lg:grid-cols-[minmax(0,36rem)_14rem] lg:justify-between lg:gap-12">
            {toc.length >= 2 ? (
              <div className="mb-10 max-w-[36rem] lg:col-start-2 lg:row-start-1 lg:mb-0">
                <Toc items={toc} locale={locale} />
              </div>
            ) : null}
            <div className="min-w-0 max-w-[36rem] lg:col-start-1 lg:row-start-1">
              <PostBody blocks={c.body} locale={locale} />
              <Faq items={c.faq} locale={locale} />
              <Sources sources={post.sources} locale={locale} />
            </div>
          </div>
        </article>

        <CtaBand locale={locale} />

        {others.length > 0 ? (
          <section aria-labelledby="blog-otros" className="mx-auto max-w-6xl px-5 py-16">
            <h2 id="blog-otros" className="text-2xl font-semibold tracking-tight text-forest-900">{t.others}</h2>
            <ul className="mt-6 grid gap-5 md:grid-cols-3">
              {others.map((p) => (
                <li key={p.slug} className="flex">
                  <PostCard post={p} locale={locale} headingLevel="h3" className="w-full" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <MarketingFooter />
    </>
  );
}
