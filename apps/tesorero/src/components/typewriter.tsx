"use client";

import { useEffect, useState } from "react";

/**
 * Types `text` out character by character after `delay` ms, with a blinking block cursor.
 * The full text is laid out invisibly underneath so nothing shifts while typing, and
 * screen readers get the full text at once. Reduced motion shows the text immediately.
 */
export function Typewriter({
  text,
  delay = 0,
  speed = 28,
  cursor = "end",
  className,
  cursorClassName = "bg-mint-400",
}: {
  text: string;
  delay?: number;
  speed?: number;
  /** "end": keep blinking after typing; "hide": remove the cursor when done. */
  cursor?: "end" | "hide";
  className?: string;
  cursorClassName?: string;
}) {
  const [n, setN] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setTimeout(() => setN(text.length), 0);
      return () => clearTimeout(timer);
    }
    let i = 0;
    const tick = () => {
      i += 1;
      setN(i);
      if (i < text.length) {
        // Small jitter and a pause after punctuation so it reads like real typing.
        const ch = text[i - 1];
        const pause = /[.,·:—]/.test(ch) ? speed * 6 : 0;
        timer = setTimeout(tick, speed * (0.6 + Math.random() * 0.8) + pause);
      }
    };
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [text, delay, speed]);

  const done = n >= text.length;
  const showCursor = !(done && cursor === "hide");

  return (
    <span className={`relative inline-grid ${className ?? ""}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="invisible col-start-1 row-start-1">{text}</span>
      <span aria-hidden className="col-start-1 row-start-1">
        {text.slice(0, n)}
        {showCursor && (
          <span
            className={`ml-[2px] inline-block h-[1em] w-[0.55em] translate-y-[0.15em] animate-[tz-blink_1s_steps(1)_infinite] ${cursorClassName}`}
          />
        )}
      </span>
    </span>
  );
}
