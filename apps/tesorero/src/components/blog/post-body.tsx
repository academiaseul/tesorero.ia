import { AlertTriangle, Info } from "lucide-react";
import { cn } from "@tesorero/ui";
import type { Block } from "@/lib/blog/types";
import type { Locale } from "@/lib/i18n";
import { Inline } from "./inline";
import { BLOG_UI } from "./messages";

/** Body copy: ~17px on a 1.75 line height. The measure (65–75ch) is set by the page column. */
const TEXT = "text-[1.0625rem] leading-[1.75] text-ink";
/** Headings stop below the top edge when reached through the table of contents. */
export const HEADING_SCROLL = "scroll-mt-8";

function BlockView({ block, locale }: { block: Block; locale: Locale }) {
  const t = BLOG_UI[locale];
  switch (block.type) {
    case "p":
      return <p className={cn("mt-5", TEXT)}><Inline text={block.text} locale={locale} /></p>;
    case "h2":
      return (
        <h2 id={block.id} className={cn("mt-14 text-2xl font-semibold tracking-tight text-forest-900 sm:text-[1.75rem] sm:leading-tight", HEADING_SCROLL)}>
          {block.text}
        </h2>
      );
    case "h3":
      return <h3 className="mt-9 text-lg font-semibold tracking-tight text-forest-900">{block.text}</h3>;
    case "ul":
    case "ol": {
      const List = block.type;
      return (
        <List className={cn("mt-5 space-y-2 pl-6", TEXT,
          block.type === "ul" ? "list-disc marker:text-mint-700" : "list-decimal marker:font-semibold marker:text-forest-700")}>
          {block.items.map((item, i) => <li key={i} className="pl-1"><Inline text={item} locale={locale} /></li>)}
        </List>
      );
    }
    case "callout": {
      const warn = block.tone === "warn";
      const Icon = warn ? AlertTriangle : Info;
      return (
        <div className={cn("mt-7 flex gap-3 rounded-xl border p-4 sm:p-5",
          warn ? "border-warn-700/25 bg-warn-100" : "border-mint-300 bg-mint-100/60")}>
          <Icon aria-hidden className={cn("mt-1 h-5 w-5 shrink-0", warn ? "text-warn-700" : "text-mint-700")} />
          <div className="text-base leading-relaxed text-ink">
            <span className="sr-only">{t.calloutLabel[block.tone]}: </span>
            {block.title ? <p className={cn("font-semibold", warn ? "text-warn-700" : "text-forest-900")}>{block.title}</p> : null}
            <p className={block.title ? "mt-1" : undefined}><Inline text={block.text} locale={locale} /></p>
          </div>
        </div>
      );
    }
    case "example":
      return (
        <figure className="mt-7 overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow-card)]">
          <figcaption className="border-b border-line bg-forest-50 px-4 py-3 sm:px-5">
            <span className="block font-mono text-[11px] uppercase tracking-[0.18em] text-forest-600">{t.example}</span>
            <span className="mt-0.5 block font-semibold text-forest-900">{block.title}</span>
          </figcaption>
          <dl className="divide-y divide-line px-4 sm:px-5">
            {block.rows.map((row, i) => (
              <div key={i} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="min-w-0 text-ink-muted">{row.label}</dt>
                <dd className="tabular max-w-[60%] text-right font-medium text-forest-900">{row.value}</dd>
              </div>
            ))}
          </dl>
          {block.note ? (
            <p className="border-t border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink-muted sm:px-5">
              <Inline text={block.note} locale={locale} />
            </p>
          ) : null}
        </figure>
      );
  }
}

/** Renders a post's blocks with React (no HTML strings). */
export function PostBody({ blocks, locale }: { blocks: readonly Block[]; locale: Locale }) {
  return (
    <div className="[&>*:first-child]:mt-0">
      {blocks.map((block, i) => <BlockView key={i} block={block} locale={locale} />)}
    </div>
  );
}
