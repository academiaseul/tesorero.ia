import Link from "next/link";
import { cn } from "@tesorero/ui";
import { inlinePlainText } from "@/lib/blog/inline";
import { CATEGORY_LABEL, type Post } from "@/lib/blog/types";
import type { Locale } from "@/lib/i18n";
import { formatPostDate } from "./format";
import { BLOG_UI } from "./messages";
import { ReviewChip } from "./review-notice";

/**
 * Blog index card. The title link stretches over the whole card (::after), so the card is one
 * click target with one accessible name, and there are no nested links.
 */
export function PostCard({ post, locale, headingLevel = "h2", className }: {
  post: Post; locale: Locale; headingLevel?: "h2" | "h3"; className?: string;
}) {
  const c = post.content[locale];
  const Heading = headingLevel;
  return (
    <article className={cn(
      "group relative flex flex-col rounded-2xl border border-line bg-white p-6 transition-shadow hover:shadow-[var(--shadow-pop)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-mint-700",
      className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-medium text-forest-700">{CATEGORY_LABEL[locale][post.category]}</span>
        <ReviewChip review={post.review} locale={locale} />
      </div>
      <Heading className="mt-4 text-xl font-semibold leading-snug tracking-tight text-forest-900">
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none group-hover:underline group-hover:decoration-mint-500 group-hover:decoration-2 group-hover:underline-offset-4">
          {c.title}
        </Link>
      </Heading>
      <p className="mt-2 flex-1 leading-relaxed text-ink-muted">{inlinePlainText(c.excerpt)}</p>
      <p className="mt-5 text-xs text-ink-muted">
        <time dateTime={post.published}>{formatPostDate(post.published, locale)}</time>
        <span aria-hidden> · </span>
        <span className="sr-only">, </span>
        {BLOG_UI[locale].readingTime(post.readingMinutes)}
      </p>
    </article>
  );
}
