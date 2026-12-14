/**
 * Public site settings for SEO. NEXT_PUBLIC_ values are inlined at build time: change them in
 * Vercel and redeploy.
 *
 * - NEXT_PUBLIC_SITE_URL: canonical origin (no trailing slash). Defaults to the Vercel demo; set it
 *   to https://tesorero.ai once the domain is bought.
 * - NEXT_PUBLIC_SITE_INDEXABLE: "true" lets search engines index the site (robots meta, robots.txt).
 *   Off by default: the site is a prototype with fictitious data, so it stays out of search results
 *   until the team decides to publish it, ideally on its own domain.
 */
const DEFAULT_SITE_URL = "https://tesorero-web.vercel.app";

export function resolveSiteUrl(configured: string | undefined): string {
  const v = (configured ?? "").trim().replace(/\/+$/, "");
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.origin : DEFAULT_SITE_URL;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
export const SITE_INDEXABLE = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";
export const SITE_NAME = "Tesorero.ai";

/** Absolute URL for a site path ("/blog" → "https://…/blog"). */
export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
