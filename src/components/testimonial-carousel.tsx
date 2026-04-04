"use client";

import { useState } from "react";

const testimonials = [
  {
    quote: "...with the Operational Suitability and NAT HLA modules, the 30-minute preparation phase can now be done in under a minute.",
    original: "...\u00d6zellikle Operational Suitability ve NAT HLA mod\u00fclleri sayesinde 30dk s\u00fcren haz\u0131rl\u0131k safhas\u0131 1 dakikan\u0131n alt\u0131nda ger\u00e7ekle\u015febiliyor.",
    name: "Capt. I. P.",
    role: "B777 Captain Pilot, Turkish Airlines",
  },
  {
    quote: "...works great with our OPF. In 5 minutes (depending on how fast you copy) everything is ready for the NAT briefing.",
    original: "...Bizim OPF ile harika \u00e7al\u0131\u015f\u0131yor. 5 dk i\u00e7inde (kopyalama h\u0131z\u0131n\u0131za ba\u011fl\u0131) NAT brifingi i\u00e7in her \u015fey haz\u0131r hale geliyor.",
    name: "Capt. \u015e. G.",
    role: "Captain Pilot, Turkish Airlines",
  },
];

export function TestimonialCarousel() {
  const [idx, setIdx] = useState(0);
  const [showOriginal, setShowOriginal] = useState(false);
  const t = testimonials[idx];

  const handleNav = (next: number) => {
    setIdx(next);
    setShowOriginal(false);
  };

  return (
    <section className="border-b border-border-custom/15 py-5">
      <div className="mx-auto flex max-w-[1400px] items-start gap-6 px-10 lg:px-14">
        <button
          onClick={() => handleNav((idx - 1 + testimonials.length) % testimonials.length)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-cyan text-accent-cyan transition-opacity hover:opacity-70"
          aria-label="Previous testimonial"
        >
          <svg width="20" height="20" viewBox="0 0 14 14" fill="none" strokeWidth="1.75">
            <path d="M8.5 3.5L5 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="flex min-h-[70px] min-w-0 flex-1 items-center justify-center text-center">
          <div>
            <p className="text-[15px] leading-relaxed text-text-secondary">
              &ldquo;{showOriginal ? t.original : t.quote}&rdquo;
            </p>
            <p className="mt-1.5 text-[13px] font-medium text-text-dim">
              - {t.name}, {t.role}
            </p>
            <button
              onClick={() => setShowOriginal(!showOriginal)}
              className="mt-1.5 text-[11px] text-accent-cyan/60 transition-colors hover:text-accent-cyan"
            >
              {showOriginal ? "See translation" : "See original (TR)"}
            </button>
          </div>
        </div>

        <button
          onClick={() => handleNav((idx + 1) % testimonials.length)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-cyan text-accent-cyan transition-opacity hover:opacity-70"
          aria-label="Next testimonial"
        >
          <svg width="20" height="20" viewBox="0 0 14 14" fill="none" strokeWidth="1.75">
            <path d="M5.5 3.5L9 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  );
}
