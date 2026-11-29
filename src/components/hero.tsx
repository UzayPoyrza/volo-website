import { Fragment } from "react";
import { AppStoreButton, ArrowLink } from "@/components/links";

/**
 * The opening: the claim centred over the dark, blurred apron, its words
 * coming out of a blur one after another, then the line under it and the
 * calls.
 */

/** a line whose words come out of a blur one after another */
function Words({ text, delay = 0, step = 0.07, className = "" }: { text: string; delay?: number; step?: number; className?: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      <span className={`word-in ${className}`} style={{ animationDelay: `${(delay + i * step).toFixed(2)}s` }}>
        {word}
      </span>
    </Fragment>
  ));
}

export function Hero() {
  return (
    <div data-hero className="mx-auto flex min-h-svh w-full max-w-page flex-col items-center justify-center pb-16 pt-32 text-center">
      <p className="rise-in text-[15px] font-medium text-white/60">The airline pilot companion</p>
      <h1 className="fg mt-5 text-[clamp(2.75rem,6.2vw,6.25rem)] font-normal leading-[1] tracking-[-0.05em]">
        <Words text="All your flight preparation." delay={0.15} />
        <br />
        <Words text="In seconds." delay={0.55} className="text-accent-cyan" />
      </h1>
      <p className="rise-in mt-6 max-w-[36rem] text-[clamp(1rem,1.2vw,1.1875rem)] leading-[1.5] text-white/65" style={{ animationDelay: "0.9s" }}>
        Save ≈30 minutes per flight with METARs, TAFs, NOTAMs, NAT routes, departure tools, and calculators in one place.
      </p>
      <div className="rise-in mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4" style={{ animationDelay: "1.05s" }}>
        <AppStoreButton tone="light" />
        <ArrowLink href="#features">Explore the tools</ArrowLink>
      </div>
    </div>
  );
}
