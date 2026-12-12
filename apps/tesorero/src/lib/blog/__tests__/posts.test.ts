import { describe, expect, it } from "vitest";
import { collectLinks, collectText, parseInline } from "../inline";
import { POSTS, getPost } from "../posts";
import type { Block, Post, PostContent } from "../types";

/**
 * Integrity rules for every blog post. A post that breaks one of these must be fixed in its module,
 * not by relaxing the rule: they protect readers (working links, sources), search engines (unique
 * slugs and anchors, description length) and the FyR review promise.
 */
const LOCALES = ["es", "en"] as const;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEADING_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Public routes an article may link to, besides /blog/<slug>. */
const ROUTES = new Set(["/", "/planes", "/cotizador", "/registro", "/ingresar", "/blog"]);

const isIsoDate = (s: string) => ISO_DATE.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
const h2Ids = (c: PostContent) => c.body.flatMap((b) => (b.type === "h2" ? [b.id] : []));

/** Every string in a post that is rendered with inline marks. */
function inlineTexts(c: PostContent): string[] {
  const fromBlock = (b: Block): string[] => {
    switch (b.type) {
      case "p": return [b.text];
      case "ul": case "ol": return [...b.items];
      case "callout": return [b.text];
      case "example": return b.note ? [b.note] : [];
      default: return [];
    }
  };
  // The excerpt is shown through inlinePlainText (marks dropped), so it is parsed too.
  return [c.excerpt, ...c.body.flatMap(fromBlock), ...c.faq.map((f) => f.a)];
}

/** Every string rendered as-is (title, meta description, headings, table cells, questions): no marks allowed. */
function plainTexts(c: PostContent): string[] {
  const fromBlock = (b: Block): string[] => {
    switch (b.type) {
      case "h2": case "h3": return [b.text];
      case "callout": return b.title ? [b.title] : [];
      case "example": return [b.title, ...b.rows.flatMap((r) => [r.label, r.value])];
      default: return [];
    }
  };
  return [c.title, c.description, ...c.body.flatMap(fromBlock), ...c.faq.map((f) => f.q)];
}

/** Why an internal href does not resolve, or null when it does. */
function brokenInternalLink(href: string, post: Post, locale: (typeof LOCALES)[number]): string | null {
  if (href.startsWith("#")) {
    return h2Ids(post.content[locale]).includes(href.slice(1)) ? null : `no h2 with id "${href.slice(1)}" in this post`;
  }
  const [pathAndQuery, hash] = href.split("#");
  const path = pathAndQuery.split("?")[0];
  if (ROUTES.has(path)) return null;
  const m = /^\/blog\/([^/]+)$/.exec(path);
  const target = m ? getPost(m[1]) : undefined;
  if (!target) return `no route ${path}`;
  if (hash && !h2Ids(target.content[locale]).includes(hash)) return `no h2 with id "${hash}" in /blog/${target.slug}`;
  return null;
}

describe("blog posts", () => {
  it("has posts, newest first", () => {
    expect(POSTS.length).toBeGreaterThan(0);
    const dates = POSTS.map((p) => p.published);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("uses unique, URL-safe slugs that getPost finds", () => {
    const slugs = POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of POSTS) {
      expect(p.slug, p.slug).toMatch(SLUG);
      expect(getPost(p.slug)).toBe(p);
    }
    expect(getPost("no-existe")).toBeUndefined();
  });

  describe.each(POSTS.map((p) => [p.slug, p] as const))("%s", (_slug, post) => {
    it("has Spanish and English content", () => {
      expect(Object.keys(post.content).sort()).toEqual(["en", "es"]);
      for (const l of LOCALES) {
        const c = post.content[l];
        expect(c.title.trim().length, `${l} title`).toBeGreaterThan(0);
        expect(c.excerpt.trim().length, `${l} excerpt`).toBeGreaterThan(0);
        expect(c.body.length, `${l} body`).toBeGreaterThan(0);
      }
    });

    it("has a meta description of 50–170 characters in both languages", () => {
      for (const l of LOCALES) {
        const n = post.content[l].description.trim().length;
        expect(n, `${l} description has ${n} characters`).toBeGreaterThanOrEqual(50);
        expect(n, `${l} description has ${n} characters`).toBeLessThanOrEqual(170);
      }
    });

    it("uses ISO dates, updated on or after published", () => {
      expect(isIsoDate(post.published), `published ${post.published}`).toBe(true);
      expect(isIsoDate(post.updated), `updated ${post.updated}`).toBe(true);
      expect(post.updated >= post.published).toBe(true);
      expect(Number.isInteger(post.readingMinutes) && post.readingMinutes > 0).toBe(true);
    });

    it("stays pending until a FyR reviewer and review date are recorded", () => {
      if (post.review.status === "pending") {
        expect(post.review).toEqual({ status: "pending" });
      } else {
        expect(post.review.reviewedBy.trim().length, "reviewedBy").toBeGreaterThan(0);
        expect(isIsoDate(post.review.reviewedOn), `reviewedOn ${post.review.reviewedOn}`).toBe(true);
        expect(post.review.reviewedOn >= post.published).toBe(true);
      }
    });

    it("has unique ASCII h2 ids", () => {
      for (const l of LOCALES) {
        const ids = h2Ids(post.content[l]);
        expect(new Set(ids).size, `${l} duplicate h2 id in ${ids.join(", ")}`).toBe(ids.length);
        for (const id of ids) {
          expect(id, `${l} h2 id`).toMatch(HEADING_ID);
          // Reserved by the page: the skip-link target and the sections it adds (components/blog/sections.tsx).
          expect(id === "contenido" || id.startsWith("blog-"), `${l} h2 id "${id}" is reserved`).toBe(false);
        }
      }
    });

    it("has non-empty worked examples", () => {
      for (const l of LOCALES) {
        for (const b of post.content[l].body) {
          if (b.type !== "example") continue;
          expect(b.title.trim().length, `${l} example title`).toBeGreaterThan(0);
          expect(b.rows.length, `${l} example "${b.title}" rows`).toBeGreaterThan(0);
          for (const r of b.rows) {
            expect(r.label.trim().length, `${l} example "${b.title}" label`).toBeGreaterThan(0);
            expect(r.value.trim().length, `${l} example "${b.title}" value for ${r.label}`).toBeGreaterThan(0);
          }
        }
      }
    });

    it("cites at least two official sources over https", () => {
      expect(post.sources.length, "sources").toBeGreaterThanOrEqual(2);
      const urls = post.sources.map((s) => s.url);
      expect(new Set(urls).size, `duplicate source URL in ${urls.join(", ")}`).toBe(urls.length);
      for (const s of post.sources) {
        expect(s.title.trim().length, "source title").toBeGreaterThan(0);
        expect(new URL(s.url).protocol, s.url).toBe("https:");
      }
    });

    it("only links to pages and headings that exist", () => {
      for (const l of LOCALES) {
        for (const text of inlineTexts(post.content[l])) {
          for (const link of collectLinks(parseInline(text))) {
            if (link.external) continue;
            expect(brokenInternalLink(link.href, post, l), `${l} link ${link.href}`).toBeNull();
          }
        }
      }
    });

    it("has no link or bold markup left unparsed (bad URL or unbalanced marks)", () => {
      for (const l of LOCALES) {
        for (const text of inlineTexts(post.content[l])) {
          for (const t of collectText(parseInline(text))) {
            expect(t, `${l}: ${text}`).not.toMatch(/\]\(|\*\*/);
          }
        }
      }
    });

    it("keeps marks out of fields that are rendered as plain text (they would show literally)", () => {
      for (const l of LOCALES) {
        for (const text of plainTexts(post.content[l])) {
          expect(text, `${l}: ${text}`).not.toMatch(/\]\(|\*\*/);
        }
      }
    });
  });
});
