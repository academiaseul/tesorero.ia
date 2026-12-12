# Blog (SEO)

Public, bilingual (ES/EN) articles at `/blog` that explain Chilean tax paperwork in plain language
and lead to the cotizador and the plans. Spanish (Chile) is the source language; English is a
translation.

## Where things live

| What | Path |
|---|---|
| Content model (`Block`, `PostContent`, `Post`, `PostSource`, `CATEGORY_LABEL`) | `apps/tesorero/src/lib/blog/types.ts` |
| Posts, one module each; `POSTS` (newest first) and `getPost(slug)` | `apps/tesorero/src/lib/blog/posts/` |
| Inline-mark parser (links, bold) | `apps/tesorero/src/lib/blog/inline.ts` |
| Tests: parser and post integrity | `apps/tesorero/src/lib/blog/__tests__/` |
| Rendering components (body, TOC, review notice, FAQ, sources, CTA, cards, JSON-LD, OG card) | `apps/tesorero/src/components/blog/` |
| Index page and copy | `apps/tesorero/src/app/(marketing)/blog/page.tsx`, `messages.ts` |
| Article page | `apps/tesorero/src/app/(marketing)/blog/[slug]/page.tsx` |
| Social images | `app/opengraph-image.tsx`, `(marketing)/blog/opengraph-image.tsx`, `(marketing)/blog/[slug]/opengraph-image.tsx` |
| Sitemap and robots | `apps/tesorero/src/app/sitemap.ts`, `apps/tesorero/src/app/robots.ts` |
| Site URL and indexing switch | `apps/tesorero/src/lib/site.ts` |

## Content model

A post is a TypeScript object, not Markdown or HTML. The page renders its blocks with React, so no
post text is ever injected as raw HTML.

- **Blocks**: `p`, `h2` (with an `id` anchor: lowercase ASCII and hyphens), `h3`, `ul`, `ol`,
  `callout` (`info`, or `warn` for deadlines, penalties and common mistakes) and `example` (a
  worked example: title, label/value rows and a `note` that shows the arithmetic).
- **Inline marks** in paragraphs, list items, callouts, example notes and FAQ answers:
  `**bold**` and `[label](target)`. A target is a site path (`/cotizador`, `/blog/<slug>#<id>`),
  an in-page anchor (`#<h2 id>`) or an `https://` URL. Anything else (`http:`, `javascript:`,
  `//host`, unbalanced marks) is shown as literal text, and the integrity test fails on it.
- External links open in a new tab with `rel="noopener noreferrer"` and say so to screen readers.
- **Examples use fictitious amounts only** and every figure must follow from the rule stated in the
  article (show the arithmetic in `note`). Never real RUTs, names, invoices or taxpayer data.
- `readingMinutes` is for the Spanish version. Dates are ISO (`YYYY-MM-DD`) in the module and are
  shown as `dd-mm-aaaa` in Spanish and `11 Dec 2026` in English.

## Adding a post

1. Create `apps/tesorero/src/lib/blog/posts/<slug>.ts` exporting a `Post`. The slug is Spanish,
   lowercase, hyphenated and shared by both languages (`/blog/<slug>`).
2. Write `content.es` and `content.en`: title (under ~60 characters when possible), description
   (meta description, 120–160 characters; the test accepts 50–170), excerpt (1–2 sentences for the
   index card), body, FAQ.
3. List at least two official sources (`SII`, `BCN`, `Tesorería`, `Dirección del Trabajo`,
   `Diario Oficial`) with `https://` URLs. Check every fact against them.
4. Set `review: { status: "pending" }`.
5. Import the module in `posts/index.ts` and add it to the `POSTS` array (sorting is automatic).
6. Run `pnpm --filter @tesorero/web test`. The integrity test checks: both languages present;
   unique URL-safe slug; unique ASCII h2 ids per language (not `contenido` or `blog-*`, which the
   page uses); description length; ISO dates with `updated >= published`; review rule; non-empty
   examples; two or more https sources with distinct URLs; internal links that resolve to a real
   route (`/`, `/planes`, `/cotizador`, `/registro`, `/ingresar`, `/blog`, `/blog/<existing slug>`
   with an existing `#id` if given, or an in-page `#<h2 id>`); no unparsed link or bold markup;
   and no marks at all in fields rendered as plain text (title, description, headings, callout
   titles, example titles and rows, FAQ questions), where they would show literally.

The sitemap, the index, "Otros artículos", the social card and the structured data pick the new
post up automatically.

## FyR review rule

Every post starts as `review: { status: "pending" }`. While pending, the article shows:

> Artículo en revisión por FyR Consultores y Auditores. Es información general y no reemplaza la
> asesoría de un contador.

and its index card shows an "En revisión FyR" chip. Only after a FyR accountant has actually
reviewed the article, set:

```ts
review: { status: "reviewed", reviewedBy: "<name>, FyR Consultores y Auditores", reviewedOn: "YYYY-MM-DD" },
```

The page then shows who reviewed it and when (`dd-mm-aaaa`), still followed by the "información
general" disclaimer. Never mark a post as reviewed on anyone's behalf, and update `updated` (and ask
for a new review) when the facts change, for example a new tax rate or deadline.

## SEO

### Indexing switch

Set in Vercel (they are inlined at build time, so redeploy after changing them):

| Variable | Default | Effect |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://tesorero-web.vercel.app` | Canonical origin: `metadataBase`, canonical links, Open Graph URLs, sitemap, robots, JSON-LD. Set to `https://tesorero.ai` once the domain is live. |
| `NEXT_PUBLIC_SITE_INDEXABLE` | off | `"true"` lets search engines in. Off: every page sends `<meta name="robots" content="noindex, nofollow">` and `robots.txt` is `Disallow: /`. |

The site is a prototype with fictitious company data, so it stays out of search results until the
team decides to publish it, ideally on its own domain.

### What each page sends

- **Metadata**: localized `title` (layout template `%s · Tesorero.ai`) and `description`;
  `alternates.canonical` (`/blog`, `/blog/<slug>`); Open Graph (`type: "article"` with
  `publishedTime`, `modifiedTime`, `section`, `locale`) and `twitter: summary_large_image` on
  articles. Pages that set `openGraph` repeat `siteName` and `locale`, because Next.js replaces
  the layout's `openGraph` object instead of merging it.
- **Language**: Spanish by default; English comes from the `tz_locale` cookie (reset after an hour
  without activity), so both languages share one URL.
  Crawlers send no cookie and see Spanish; there are no `hreflang` alternates because there is no
  separate English URL.
- **Structured data** (article pages): one `<script type="application/ld+json">` with an `@graph`
  of `Article` (headline, description, dates, `inLanguage` `es-CL`/`en`, author and publisher
  Organization "Tesorero.ai" with the site URL, `mainEntityOfPage`), `BreadcrumbList`
  (Inicio › Blog › article) and, when the post has questions, `FAQPage` (answers as plain text).
  It is serialized with `JSON.stringify(...).replace(/</g, "\\u003c")`; this script is the only
  `dangerouslySetInnerHTML` in the blog.
- **Social images**: `next/og` cards (1200×630 PNG, forest background, mint accent, the Tesorero.ai
  mark and wordmark, Spanish title, "Blog · Tesorero.ai × FyR"), with no external fonts or fetches.
  Next.js links them from `og:image` / `twitter:image` itself. Routes inside the `(marketing)`
  route group get a hash suffix from Next.js (for example
  `/blog/<slug>/opengraph-image-yqks0s`), so the plain `/blog/<slug>/opengraph-image` path is a
  404 by design; read the URL from the page's `og:image` tag. The site-wide card at
  `/opengraph-image` has no suffix. For the same reason the Article JSON-LD has no `image`.
- **Sitemap** (`/sitemap.xml`): absolute URLs for `/`, `/planes`, `/cotizador`, `/registro`,
  `/blog` and every `/blog/<slug>` (`lastModified` from the post's `updated`). The portals and
  `/ingresar` are not listed.
- **robots.txt**: `Disallow: /` while not indexable. Once indexable: `Allow: /`,
  `Disallow: /app, /contador, /admin, /bff`, plus `Sitemap:` and `Host:`.
  `proxy.ts` skips `.txt`/`.xml` paths, so the language redirect never touches either file.

### Checking locally

```
curl -I http://localhost:3000/blog                     # 200
curl -I http://localhost:3000/blog/que-es-el-f29       # 200
curl -I http://localhost:3000/blog/no-existe           # 404
curl http://localhost:3000/robots.txt                  # Disallow: / (indexing off)
curl http://localhost:3000/sitemap.xml
curl -s http://localhost:3000/blog/que-es-el-f29 | grep -o 'og:image" content="[^"]*"'
```

Validate structured data with Google's Rich Results Test or the Schema Markup Validator once the
site is public.
