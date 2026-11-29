"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A silent loop filling its box. It plays only while its section is on
 * screen; under reduced motion it holds still on its poster.
 */
export function Footage({ src, poster, className = "" }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(mq.matches);
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || still) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { rootMargin: "120px 0px" },
    );
    /* a loop fixed behind its section is always "on screen" itself, so watch the section */
    io.observe(v.closest("section") ?? v);
    return () => io.disconnect();
  }, [still]);

  return (
    <video
      ref={ref}
      src={still ? undefined : src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      className={`absolute inset-0 size-full object-cover ${className}`}
    />
  );
}
