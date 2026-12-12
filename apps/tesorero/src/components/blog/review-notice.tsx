import { BadgeCheck, Clock } from "lucide-react";
import { cn } from "@tesorero/ui";
import type { Post } from "@/lib/blog/types";
import type { Locale } from "@/lib/i18n";
import { formatPostDate } from "./format";
import { BLOG_UI } from "./messages";

/**
 * FyR review status of an article. Every post shows the "en revisión" notice until a FyR accountant
 * has really reviewed it and the post records who and when (see docs/BLOG.md).
 */
export function ReviewNotice({ review, locale, className }: { review: Post["review"]; locale: Locale; className?: string }) {
  const t = BLOG_UI[locale].review;
  if (review.status === "pending") {
    return (
      <div role="note" className={cn("flex gap-3 rounded-xl border border-warn-700/25 bg-warn-100 px-4 py-3 text-sm leading-relaxed text-warn-700", className)}>
        <Clock aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
        <p>{t.pending}</p>
      </div>
    );
  }
  return (
    <div role="note" className={cn("flex gap-3 rounded-xl border border-mint-300 bg-mint-100/60 px-4 py-3 text-sm leading-relaxed text-forest-900", className)}>
      <BadgeCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-mint-700" />
      <p>
        <span className="font-semibold">
          {t.reviewedBy} {review.reviewedBy} {t.on}{" "}
          <time dateTime={review.reviewedOn}>{formatPostDate(review.reviewedOn, locale)}</time>.
        </span>{" "}
        {t.disclaimer}
      </p>
    </div>
  );
}

/** Small status chip for post cards. */
export function ReviewChip({ review, locale }: { review: Post["review"]; locale: Locale }) {
  const t = BLOG_UI[locale].review;
  const pending = review.status === "pending";
  const Icon = pending ? Clock : BadgeCheck;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
      pending ? "bg-warn-100 text-warn-700" : "bg-mint-100 text-forest-700")}>
      <Icon aria-hidden className="h-3 w-3" />
      {pending ? t.chipPending : t.chipReviewed}
    </span>
  );
}
