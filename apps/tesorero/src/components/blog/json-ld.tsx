import { inlinePlainText } from "@/lib/blog/inline";
import type { Post } from "@/lib/blog/types";
import { HTML_LANG, type Locale } from "@/lib/i18n";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import { BLOG_UI } from "./messages";

/** schema.org graph for an article page: Article, BreadcrumbList and, when it has questions, FAQPage. */
export function articleJsonLd(post: Post, locale: Locale) {
  const c = post.content[locale];
  const url = absoluteUrl(`/blog/${post.slug}`);
  const org = { "@type": "Organization", name: SITE_NAME, url: SITE_URL };
  const t = BLOG_UI[locale];
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      headline: c.title,
      description: c.description,
      datePublished: post.published,
      dateModified: post.updated,
      inLanguage: HTML_LANG[locale],
      // No `image`: the generated card's URL carries a hash Next adds for routes inside a route group
      // ((marketing)), so it is only known to the og:image tag Next writes itself.
      author: org,
      publisher: org,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: t.blog, item: absoluteUrl("/blog") },
        { "@type": "ListItem", position: 3, name: c.title, item: url },
      ],
    },
  ];
  if (c.faq.length > 0) {
    graph.push({
      "@type": "FAQPage",
      inLanguage: HTML_LANG[locale],
      mainEntity: c.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: inlinePlainText(f.a) },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/**
 * Structured data script. The only dangerouslySetInnerHTML in the blog: the payload is our own JSON,
 * and every "<" is escaped so no string in it can close the script tag ("</script>").
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}
