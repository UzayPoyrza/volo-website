import { ScrollReveal } from "@/components/scroll-reveal";
import { TestimonialCarousel } from "@/components/testimonial-carousel";
import { ShieldCheck, Clock3, Languages, Cloud } from "lucide-react";

/* ── Data ── */
const showcaseFeatures = [
  {
    tag: "WX",
    title: "Operational Suitability",
    description:
      "Auto-fetch TAFs for any airport and instantly check weather against OM Part A minima. Color-coded results show suitability at a glance.",
    details: [
      "Real-time TAF parsing from aviationweather.gov",
      "Rule engine for OM Part A weather minima",
      "Supports multi-airport suitability checks",
    ],
    visual: "suitability",
  },
  {
    tag: "NAV",
    title: "NAT HLA Route Verification",
    description:
      "Paste your North Atlantic route and validate every waypoint against the HLA database. Great-circle distance and bearing for each leg.",
    details: [
      "Full NAT waypoint coordinate database",
      "Great-circle distance & initial bearing",
      "Visual route table with leg-by-leg breakdown",
    ],
    visual: "nat",
  },
  {
    tag: "DEP",
    title: "Departure Assist",
    description:
      "Enter your flight number and get instant runway assignments, SID information, and taxi estimates. Live data for LTFM from IGA CDM.",
    details: [
      "Live IGA CDM integration for Istanbul",
      "Worldwide coverage via public flight data",
      "Runway and SID assignments in seconds",
    ],
    visual: "departure",
  },
];

const gridFeatures = [
  { tag: "REST", title: "Crew Rest Time", description: "Calculate overlapping rest slots for 2\u20134 pilots with fatigue regulation compliance." },
  { tag: "SLOT", title: "CTOT Calculator", description: "Compute Target Off-Block Times accounting for taxi time and slot tolerance." },
  { tag: "TEMP", title: "Cold Temp Correction", description: "ICAO cold temperature altitude corrections for safe instrument approaches." },
  { tag: "PA", title: "Cabin Announcements", description: "Bilingual EN/TR briefing scripts for every phase from welcome to emergency." },
  { tag: "REF", title: "Metric Table", description: "Instant meters-to-feet altitude conversions for RVSM airspace." },
  { tag: "CRG", title: "Cargo Codes", description: "Searchable IMP cargo code reference for DG, perishables, and special handling." },
];

const trustItems = [
  {
    label: "OM Part A Compliant",
    icon: ShieldCheck,
  },
  {
    label: "9+ Pilot Tools",
    icon: Clock3,
  },
  {
    label: "EN/TR Support",
    icon: Languages,
  },
  {
    label: "Offline + Online Capable",
    icon: Cloud,
  },
];

/* ── Phone mockup (Neurotype-style) ── */
function PhoneMockup({ screen, alt = "App screenshot" }: { screen: string; alt?: string }) {
  return (
    <div className="device-wrap">
      <div className="device-screenshot">
        {/* eslint-disable-next-line @next/next/no-img-element -- device mockup framing is sized by globals.css rules that assume a plain <img> */}
        <img src={screen} alt={alt} />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- device mockup framing is sized by globals.css rules that assume a plain <img> */}
      <img className="device-frame-img" src="/iphone-frame.png" alt="" />
    </div>
  );
}

const featureScreens: Record<string, string> = {
  suitability: "/screen-ops.png",
  nat: "/screen-nat.png",
  departure: "/screen-tools.png",
};

const featureScreens2: Record<string, string> = {
  suitability: "/screen-taf.png",
};

/* ── Radar ── */
function RadarSweep() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-[46%] h-[1500px] w-[1500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-cyan/[0.008] blur-[200px]" />

      <div className="absolute left-1/2 top-[46%] h-[1280px] w-[1280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent-cyan/[0.013]" />
      <div className="absolute left-1/2 top-[46%] h-[980px] w-[980px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent-cyan/[0.01]" />
      <div className="absolute left-1/2 top-[46%] h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent-cyan/[0.013]" />

      <div className="absolute left-1/2 top-[46%] h-px w-[1400px] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-accent-cyan/[0.014] to-transparent" />
      <div className="absolute left-1/2 top-[46%] h-[1400px] w-px -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-accent-cyan/[0.014] to-transparent" />

      <div className="animate-radar absolute left-1/2 top-[46%] h-[1280px] w-[1280px] -translate-x-1/2 -translate-y-1/2 rounded-full">
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, rgba(0,212,255,0.055) 0deg, rgba(0,212,255,0.024) 40deg, rgba(0,212,255,0.005) 84deg, transparent 130deg, transparent 360deg)",
            filter: "blur(1.2px)",
          }}
        />
      </div>

      <div
        className="absolute left-1/2 top-[46%] h-[1280px] w-[1280px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ animation: "radar-sweep 28s linear infinite reverse" }}
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "conic-gradient(from 180deg, rgba(34,197,94,0.02) 0deg, rgba(34,197,94,0.009) 24deg, transparent 62deg, transparent 360deg)",
            filter: "blur(1.4px)",
          }}
        />
      </div>

      <div className="absolute left-1/2 top-[46%] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-cyan/25 shadow-[0_0_12px_rgba(0,212,255,0.16)]" />
    </div>
  );
}


/* ══════════════════════ PAGE ══════════════════════ */
export default function Home() {
  return (
    <main className="relative overflow-hidden">
      {/* ── HERO ── */}
      <section className="hero-section relative flex min-h-[90vh] items-center justify-center px-10 lg:px-14">
        {/* Mobile: top-down glow */}
        <div className="pointer-events-none absolute inset-0 lg:hidden">
          <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/4 rounded-full bg-accent-cyan/[0.04] blur-[160px]" />
        </div>
        {/* Desktop: full radar + glow */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          <div className="animate-pulse-glow absolute left-1/2 top-[35%] h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-accent-cyan/[0.025] blur-[160px]" />
        </div>
        <div className="hidden lg:block">
          <RadarSweep />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1400px]">
          <div className="grid items-center gap-0 lg:grid-cols-[1fr_1fr] lg:gap-20">
            {/* Left — Copy */}
            <div className="-mt-12 text-center lg:mt-0 lg:text-left">
              <h1 className="animate-fade-up mt-10 text-[clamp(3rem,5.5vw,5rem)] font-bold leading-[1.1] tracking-[-0.025em]">
                Your flight ops
                <br />
                toolkit,{" "}
                <span className="text-accent-cyan">
                  in your pocket
                </span>
              </h1>

              <p className="animate-fade-up delay-400 mx-auto mt-8 max-w-[500px] text-[18px] leading-relaxed text-text-secondary lg:mx-0">
                Weather suitability, crew rest, CTOT, NAT routes, cabin briefings, and more.
                Tools that actually solve real cockpit problems.
              </p>

              <div className="animate-fade-up delay-500 mt-10 flex flex-wrap items-center justify-center gap-5 lg:justify-start">
                <a
                  href="https://apps.apple.com/app/volo-pilot-companion/id6744076307"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-4 rounded-xl bg-black px-6 py-3 transition-opacity hover:opacity-80"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  <div className="flex flex-col leading-tight text-white">
                    <span className="text-[10px] font-normal">Download on the</span>
                    <span className="text-[18px] font-semibold -mt-0.5">App Store</span>
                  </div>
                </a>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center rounded-full border border-text-secondary/40 px-8 py-3 text-[15px] font-semibold text-foreground transition-colors hover:border-foreground"
                >
                  Learn More
                </a>
              </div>
            </div>

            {/* Right — Phone Mockups */}
            <div className="animate-fade-up delay-600 order-first lg:order-none">
              <div className="hero-phones">
                <div className="hero-device hero-device-left">
                  <PhoneMockup screen="/screen-home.png" alt="Volo home screen" />
                </div>
                <div className="hero-device hero-device-right">
                  <div className="ipad-wrap">
                    <div className="ipad-screenshot">
                      {/* eslint-disable-next-line @next/next/no-img-element -- device mockup framing is sized by globals.css rules that assume a plain <img> */}
                      <img src="/screen-ipad.jpg" alt="Volo on iPad" />
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element -- device mockup framing is sized by globals.css rules that assume a plain <img> */}
                    <img className="ipad-frame-img" src="/ipad-frame.png" alt="" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST STRIP (marquee) ── */}
      <section className="marquee-section mt-8 border-y border-border-custom/15 overflow-hidden py-5">
        <div className="marquee-track flex w-max gap-16">
          {[...trustItems, ...trustItems].map((item, i) => (
            <div key={`${item.label}-${i}`} className="flex shrink-0 items-center gap-3">
              <item.icon className="h-6 w-6 text-accent-cyan" strokeWidth={1.75} aria-hidden="true" />
              <span className="whitespace-nowrap text-[14px] font-medium tracking-wide text-text-secondary">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <TestimonialCarousel />

      {/* ── FEATURE SHOWCASE ── */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-[1400px] px-10 lg:px-14">
          <div className="space-y-28">
            {showcaseFeatures.map((feature, i) => {
              const reversed = i % 2 === 1;
              return (
                <div key={feature.tag}>
                  {/* Desktop: side by side */}
                  <div className={`hidden items-center gap-24 lg:grid lg:grid-cols-2 ${reversed ? "lg:[direction:rtl]" : ""}`}>
                    <ScrollReveal direction={reversed ? "right" : "left"} className={reversed ? "lg:[direction:ltr]" : ""}>
                      <div>
                        <span className="mb-5 inline-block rounded-full border border-accent-cyan/15 bg-accent-cyan/5 px-4 py-1.5 font-mono text-[12px] font-medium uppercase tracking-widest text-accent-cyan">
                          {feature.tag}
                        </span>
                        <h3 className="text-[30px] font-bold leading-[1.2] tracking-[-0.015em] md:text-[36px]">
                          {feature.title}
                        </h3>
                        <p className="mt-5 max-w-[460px] text-[16px] leading-relaxed text-text-secondary">
                          {feature.description}
                        </p>
                        <ul className="mt-7 space-y-3.5">
                          {feature.details.map((detail) => (
                            <li key={detail} className="flex items-start gap-3 text-[15px] text-text-secondary">
                              <svg className="mt-1 h-4 w-4 shrink-0 text-accent-cyan" viewBox="0 0 16 16" fill="none">
                                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                              {detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </ScrollReveal>
                    <ScrollReveal direction={reversed ? "left" : "right"} delay={150} className={reversed ? "lg:[direction:ltr]" : ""}>
                      {featureScreens[feature.visual] && (
                        featureScreens2[feature.visual] ? (
                          <div className="feature-phones-duo">
                            <div className="feature-device">
                              <PhoneMockup screen={featureScreens[feature.visual]} alt={feature.title} />
                            </div>
                            <div className="feature-device">
                              <PhoneMockup screen={featureScreens2[feature.visual]} alt={`${feature.title} detail`} />
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-center">
                            <div className="feature-device">
                              <PhoneMockup screen={featureScreens[feature.visual]} alt={feature.title} />
                            </div>
                          </div>
                        )
                      )}
                    </ScrollReveal>
                  </div>

                  {/* Mobile: centered text, phone below */}
                  <div className="lg:hidden">
                    <ScrollReveal>
                      <div className="mx-auto max-w-[700px] text-center">
                        <span className="mb-5 inline-block rounded-full border border-accent-cyan/15 bg-accent-cyan/5 px-4 py-1.5 font-mono text-[12px] font-medium uppercase tracking-widest text-accent-cyan">
                          {feature.tag}
                        </span>
                        <h3 className="text-[30px] font-bold leading-[1.2] tracking-[-0.015em] md:text-[36px]">
                          {feature.title}
                        </h3>
                        <p className="mx-auto mt-5 max-w-[520px] text-[16px] leading-relaxed text-text-secondary">
                          {feature.description}
                        </p>
                      </div>
                      {featureScreens[feature.visual] && (
                        featureScreens2[feature.visual] ? (
                          <div className="feature-phones-duo mt-10">
                            <div className="feature-device">
                              <PhoneMockup screen={featureScreens[feature.visual]} alt={feature.title} />
                            </div>
                            <div className="feature-device">
                              <PhoneMockup screen={featureScreens2[feature.visual]} alt={`${feature.title} detail`} />
                            </div>
                          </div>
                        ) : (
                          <div className="mt-10 flex justify-center">
                            <div className="feature-device">
                              <PhoneMockup screen={featureScreens[feature.visual]} alt={feature.title} />
                            </div>
                          </div>
                        )
                      )}
                    </ScrollReveal>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── MORE TOOLS ── */}
      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-10 lg:px-14">
          <ScrollReveal>
            <div className="mb-12 text-center">
              <p className="mb-5 text-[14px] font-medium uppercase tracking-[0.15em] text-accent-cyan">
                More Tools
              </p>
              <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-[-0.015em]">
                Six more for the toolkit
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gridFeatures.map((feature, i) => (
              <ScrollReveal key={feature.tag} delay={i * 70}>
                <div className="instrument-card rounded-2xl border border-card-border/50 bg-card-bg/50 p-8">
                  <span className="mb-5 inline-block rounded-full border border-accent-cyan/15 bg-accent-cyan/5 px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-accent-cyan">
                    {feature.tag}
                  </span>
                  <h3 className="mb-3 text-[19px] font-semibold tracking-tight">{feature.title}</h3>
                  <p className="text-[15px] leading-relaxed text-text-secondary">{feature.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── QUOTE ── */}
      <section className="py-16">
        <div className="mx-auto max-w-[900px] px-10 lg:px-14">
          <ScrollReveal>
            <div className="relative rounded-2xl border border-card-border/30 bg-card-bg/30 px-12 py-16 text-center backdrop-blur-sm md:px-20">
              <div className="pointer-events-none absolute left-8 top-6 text-[80px] leading-none text-accent-cyan/8 md:left-14 md:top-10">
                &ldquo;
              </div>
              <p className="relative z-10 text-[22px] font-medium leading-[1.6] tracking-[-0.01em] md:text-[26px]">
                Built by pilots with our dev team to solve real cockpit workflow
                needs. The tools we wished we had on every flight.
              </p>
              <p className="mt-10 text-[14px] tracking-wide text-text-dim">The Volo Team</p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-pulse-glow absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-cyan/[0.02] blur-[140px]" />
        </div>
        <div className="relative z-10 mx-auto max-w-[650px] px-10 text-center">
          <ScrollReveal>
            <h2 className="text-[clamp(2rem,4.5vw,3rem)] font-bold leading-[1.15] tracking-[-0.02em]">
              Ready for your next flight?
            </h2>
            <p className="mt-6 text-[17px] text-text-secondary">
              Available now on the App Store.
            </p>
            <a
              href="https://apps.apple.com/app/volo-pilot-companion/id6744076307"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-flex items-center gap-4 rounded-xl bg-black px-6 py-3 transition-opacity hover:opacity-80"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              <div className="flex flex-col leading-tight text-white">
                <span className="text-[10px] font-normal">Download on the</span>
                <span className="text-[18px] font-semibold -mt-0.5">App Store</span>
              </div>
            </a>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
