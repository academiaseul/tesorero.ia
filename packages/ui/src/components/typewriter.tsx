"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Types `text` out character by character once it scrolls into view, with a blinking
 * block cursor. The full text is laid out invisibly underneath so nothing shifts while
 * typing, and screen readers get the whole text at once. Reduced motion shows it
 * immediately. "\n" in `text` becomes a line break.
 */
export function Typewriter({
  text,
  delay = 0,
  speed = 28,
  maxDuration = 1600,
  cursor = "hide",
  className,
  cursorClassName = "bg-current opacity-70",
}: {
  text: string;
  /** ms to wait after the text becomes visible. */
  delay?: number;
  /** ms per character (capped so long text finishes within maxDuration). */
  speed?: number;
  maxDuration?: number;
  /** "end": keep blinking after typing; "hide": remove the cursor when done. */
  cursor?: "end" | "hide";
  className?: string;
  cursorClassName?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setTimeout(() => setN(text.length), 0);
      return () => clearTimeout(timer);
    }
    const step = Math.min(speed, maxDuration / Math.max(1, text.length));
    let i = 0;
    const tick = () => {
      i += 1;
      setN(i);
      if (i < text.length) {
        // Jitter plus a short pause after punctuation, so it reads like real typing.
        const pause = /[.,·:—?]/.test(text[i - 1]) ? step * 5 : 0;
        timer = setTimeout(tick, step * (0.6 + Math.random() * 0.8) + pause);
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        io.disconnect();
        timer = setTimeout(tick, delay);
      }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [text, delay, speed, maxDuration]);

  const showCursor = !(n >= text.length && cursor === "hide");

  return (
    <span ref={ref} className={`relative inline-grid whitespace-pre-line ${className ?? ""}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="invisible col-start-1 row-start-1">{text}</span>
      <span aria-hidden className="col-start-1 row-start-1">
        {text.slice(0, n)}
        {showCursor && (
          <span className={`tz-cursor ml-[2px] inline-block h-[0.95em] w-[0.5em] translate-y-[0.12em] ${cursorClassName}`} />
        )}
      </span>
    </span>
  );
}
