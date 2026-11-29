"use client";

import { useState } from "react";

const testimonials = [
  {
    quote: "...with the Operational Suitability and NAT HLA modules, the 30-minute preparation phase can now be done in under a minute.",
    original: "...Özellikle Operational Suitability ve NAT HLA modülleri sayesinde 30dk süren hazırlık safhası 1 dakikanın altında gerçekleşebiliyor.",
    name: "Capt. I. P.",
    role: "B777 Captain Pilot, Turkish Airlines",
  },
  {
    quote: "...works great with our OPF. In 5 minutes (depending on how fast you copy) everything is ready for the NAT briefing.",
    original: "...Bizim OPF ile harika çalışıyor. 5 dk içinde (kopyalama hızınıza bağlı) NAT brifingi için her şey hazır hale geliyor.",
    name: "Capt. Ş. G.",
    role: "Captain Pilot, Turkish Airlines",
  },
];

/** what pilots wrote, side by side, each readable in the Turkish it was written in */
export function Testimonials() {
  return (
    <div className="grid gap-x-16 gap-y-14 md:grid-cols-2">
      {testimonials.map((t) => (
        <Quote key={t.name} {...t} />
      ))}
    </div>
  );
}

function Quote({ quote, original, name, role }: (typeof testimonials)[number]) {
  const [showOriginal, setShowOriginal] = useState(false);
  return (
    <figure className="rule flex flex-col border-t pt-8">
      <blockquote lang={showOriginal ? "tr" : "en"} className="fg text-[clamp(1.375rem,2.1vw,2rem)] font-normal leading-[1.28] tracking-[-0.025em]">
        &ldquo;{showOriginal ? original : quote}&rdquo;
      </blockquote>
      <figcaption className="mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <span>
          <span className="fg block text-[15px] font-medium">{name}</span>
          <span className="fg2 block text-[14px]">{role}</span>
        </span>
        <button
          type="button"
          onClick={() => setShowOriginal((s) => !s)}
          aria-pressed={showOriginal}
          className="fg2 min-h-11 text-[13px] font-medium underline decoration-1 underline-offset-[6px] transition-colors hover:text-[var(--fg)]"
        >
          {showOriginal ? "See translation" : "See original (TR)"}
        </button>
      </figcaption>
    </figure>
  );
}
