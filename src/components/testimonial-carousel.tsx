"use client";

import { useState } from "react";

const testimonials = [
  {
    quote: "Volo completely changed my pre-flight workflow. What used to take 15 minutes now takes seconds.",
    name: "Capt. Mehmet Y.",
    role: "A330 Captain, Turkish Airlines",
  },
  {
    quote: "The NAT route checker alone saves me so much time on long-haul. Absolutely essential app.",
    name: "F/O Elif K.",
    role: "B777 First Officer, Turkish Airlines",
  },
  {
    quote: "Finally an app built by someone who actually flies the line. Every tool is exactly what you need.",
    name: "Capt. Burak S.",
    role: "B737 Captain, Turkish Airlines",
  },
];

export function TestimonialCarousel() {
  const [idx, setIdx] = useState(0);
  const t = testimonials[idx];

  return (
    <section className="border-b border-border-custom/15 py-5">
      <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-10 lg:px-14">
        <button
          onClick={() => setIdx((idx - 1 + testimonials.length) % testimonials.length)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-cyan text-accent-cyan transition-opacity hover:opacity-70"
          aria-label="Previous testimonial"
        >
          <svg width="20" height="20" viewBox="0 0 14 14" fill="none" strokeWidth="1.75">
            <path d="M8.5 3.5L5 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="min-w-0 flex-1 text-center">
          <span className="text-[13px] leading-relaxed text-text-secondary">
            &ldquo;{t.quote}&rdquo;
          </span>
          <span className="ml-3 whitespace-nowrap text-[12px] font-medium text-text-dim">
            — {t.name}, {t.role}
          </span>
        </div>

        <button
          onClick={() => setIdx((idx + 1) % testimonials.length)}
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
