import { cn } from "@tesorero/ui";
import type { Block } from "@/lib/blog/types";
import type { Locale } from "@/lib/i18n";
import { BLOG_UI } from "./messages";

export type TocItem = { id: string; text: string };

export const tocFromBlocks = (blocks: readonly Block[]): TocItem[] =>
  blocks.flatMap((b) => (b.type === "h2" ? [{ id: b.id, text: b.text }] : []));

/**
 * Table of contents. One element for every size: a compact boxed list above the article on small
 * screens, a sticky side column on lg (the page grid places it). Plain anchors, no JavaScript.
 */
export function Toc({ items, locale, className }: { items: readonly TocItem[]; locale: Locale; className?: string }) {
  if (items.length < 2) return null;
  return (
    <nav aria-labelledby="blog-toc" className={cn(
      "rounded-xl border border-line bg-white px-4 py-3.5 lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto lg:border-0 lg:bg-transparent lg:p-0",
      className)}>
      <p id="blog-toc" className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">{BLOG_UI[locale].toc}</p>
      <ol className="mt-2.5 space-y-0.5 text-sm lg:mt-3 lg:border-l lg:border-line">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`}
              className="block rounded-md py-1 leading-snug text-ink-muted hover:text-forest-900 lg:-ml-px lg:rounded-none lg:border-l-2 lg:border-transparent lg:py-1.5 lg:pl-3.5 lg:hover:border-mint-500">
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
