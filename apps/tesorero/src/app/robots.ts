import type { MetadataRoute } from "next";
import { SITE_INDEXABLE, SITE_URL, absoluteUrl } from "@/lib/site";

/**
 * robots.txt. While NEXT_PUBLIC_SITE_INDEXABLE is not "true" (prototype with fictitious data) every
 * crawler is asked to stay out; the root layout also sends `noindex`. Once indexable, only the
 * public site is crawlable: the portals and the API proxy never are.
 */
export default function robots(): MetadataRoute.Robots {
  if (!SITE_INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/app", "/contador", "/admin", "/bff"] },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
