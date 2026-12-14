import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/components/blog/og-card";
import { getPost } from "@/lib/blog/posts";
import { CATEGORY_LABEL } from "@/lib/blog/types";

// Social cards are in Spanish, the site's main language, whatever the visitor's locale.
export const alt = "Artículo del blog de Tesorero.ai, contabilidad simplificada con FyR";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) return new Response("Not found", { status: 404 });
  return ogCard({
    eyebrow: CATEGORY_LABEL.es[post.category],
    title: post.content.es.title,
    footer: "Blog · Tesorero.ai × FyR",
  });
}
