"use client";

import { useEffect, useRef } from "react";

/**
 * A sentence that lights up word by word as it is scrolled through: each
 * word comes out of a blur and rises a little, from faint to its full tone.
 * A `soft` part ends at the secondary tone. Under reduced motion every word
 * is simply there.
 */
export function ScrollWords({ parts, className = "" }: { parts: { text: string; soft?: boolean }[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));
    const set = (p: number) => {
      const n = words.length;
      const span = 3.5;
      words.forEach((w, i) => w.style.setProperty("--w", Math.min(1, Math.max(0, (p * (n + span) - i) / span)).toFixed(3)));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(1);
      return;
    }
    let raf = 0;
    const place = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      /* from the top of the sentence at 85% of the screen to its foot at 55% */
      const from = vh * 0.85;
      const to = vh * 0.55;
      set((from - r.top) / (from - to + r.height));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <p ref={ref} className={className}>
      {parts.map((part, j) => (
        <span key={j} className={part.soft ? "sw-soft" : undefined}>
          {part.text.split(" ").map((word, i) => (
            <span key={i}>
              {i > 0 || j > 0 ? " " : null}
              <span data-word className="sw-word">
                {word}
              </span>
            </span>
          ))}
        </span>
      ))}
    </p>
  );
}
