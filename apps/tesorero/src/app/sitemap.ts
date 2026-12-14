import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/blog/posts";
import { absoluteUrl } from "@/lib/site";

/**
 * Public pages only (portals and auth flows stay out). Served even while the site is not indexable:
 * robots.txt then disallows everything, so crawlers that respect it never fetch these URLs.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const latest = POSTS.reduce((max, p) => (p.updated > max ? p.updated : max), "");
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/planes"), changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/cotizador"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/registro"), changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.8, ...(latest ? { lastModified: latest } : {}) },
  ];
  const posts: MetadataRoute.Sitemap = POSTS.map((p) => ({
    url: absoluteUrl(`/blog/${p.slug}`),
    lastModified: p.updated,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [...pages, ...posts];
}
