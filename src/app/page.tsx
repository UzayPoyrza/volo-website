import { ScrollReveal } from "@/components/scroll-reveal";
import { TestimonialCarousel } from "@/components/testimonial-carousel";
import { TabletSmartphone, Clock3, FileText, Cloud } from "lucide-react";
import { site } from "@/lib/site";
import { Faq } from "@/components/faq";

/* ── Data ── */
const showcaseFeatures = [
  {
    tag: "WX",
    title: "Operational Suitability",
    description:
      "Paste airport lists and suitability times from your OFP to review TAFs and NOTAMs for your flight. For a quick weather lookup, enter ICAO codes to fetch METARs, TAFs, and NOTAMs without suitability windows.",
    details: [
      "ETOPS and non-ETOPS airport lists",
      "Color-coded weather, with Significant and Other NOTAM sections",
      "Export weather, NOTAMs, or both as a PDF",
    ],
    visual: "suitability",
  },
  {
    tag: "ARR",
    title: "Arrival Assist",
    description:
      "Read airport notes shared by other pilots and add your own. Keep approach, taxi, stand, departure, and layover details together for your next visit.",
    details: [
      "Find airports by ICAO, IATA, name, or map",
      "Save unfinished notes as drafts and sync across devices",
      "Read cached notes offline and vote on shared notes online",
      "Export an individual airport note as a PDF",
    ],
    visual: "arrival",
  },
  {
    tag: "NAV",
    title: "NAT HLA Route Verification",
    description:
      "Paste NAT waypoints from your OFP or Track Message. Check recognized coordinates and calculate the true track and great-circle distance for each leg.",
    details: [
      "Named waypoints and supported coordinate formats",
      "Unrecognized waypoints flagged for review",
      "Leg-by-leg route table, total distance, and PDF export",
    ],
    visual: "nat",
  },
  {
    tag: "DEP",
    title: "Departure Assist",
    description:
      "Look up a callsign for available departure details. IGA CDM provides Istanbul Airport information, with FlightAware used for other flight and route lookups when available.",
    details: [
      "IGA CDM times include EOBT, TOBT, TSAT, and CTOT",
      "Stand, runway, and SID when supplied by IGA CDM",
      "FlightAware route details depend on source coverage",
    ],
    visual: "departure",
  },
  {
    tag: "DGR",
    title: "DGR Assist",
    description:
      "Look up dangerous goods emergency response drill summaries in English or Turkish. Select a drill number and letter to review the associated hazards and procedures.",
    details: [
      "Drill numbers 1 to 12 with letter-specific guidance",
      "Keep multiple selected codes visible together",
      "Quick reference to use alongside your operator's procedures",
    ],
    visual: "dgr",
  },
];

const gridFeatures = [
  { tag: "REST", title: "Rest Time", description: "Divide a rest window into 2, 3, or 4 periods, with 0, 5, or 10 minutes between slots. View start, wake-up, and duration for each period." },
  { tag: "SLOT", title: "CTOT Calculator", description: "Plan takeoff, TOBT, boarding, and door-close times using STD, CTOT, taxi time, and the engine-start setting." },
  { tag: "TEMP", title: "Cold Temp Correction", description: "Enter aerodrome temperature, elevation, and fix altitudes to calculate cold temperature corrections. Export the table as a PDF." },
  { tag: "TIME", title: "Time Calculator", description: "Add multiple flight times in hours and minutes. See the total in HH:MM and decimal hours, then export it as a PDF." },
  { tag: "REF", title: "Metric Table", description: "Search the meters-to-feet altitude reference table and export the full table as a PDF." },
];

const trustItems = [
  {
    label: "iPhone & iPad",
    icon: TabletSmartphone,
  },
  {
    label: `${showcaseFeatures.length + gridFeatures.length} Pilot Tools`,
    icon: Clock3,
  },
  {
    label: "Shareable PDF Reports",
    icon: FileText,
  },
  {
    label: "Offline Calculators",
    icon: Cloud,
  },
];

/* ── Phone mockup (Neurotype-style) ── */
function PhoneMockup({ screen, alt = "App screenshot" }: { screen: string; alt?: string }) {
  return (
    <div className="device-wrap">
      <div className="device-screenshot">
        <img src={screen} alt={alt} />
      </div>
      <img className="device-frame-img" src="/iphone-frame.png" alt="" />
    </div>
  );
}

const featureScreens: Record<string, string> = {
  suitability: "/screen-ops.png",
  nat: "/screen-nat.png",
  arrival: "/screen-arrival.png",
  departure: "/screen-departure.png",
  dgr: "/screen-dgr.png",
};

const featureScreens2: Record<string, string> = {
  suitability: "/screen-notams.png",
  arrival: "/screen-arrival-note.png",
};

const featureScreenDescriptions: Record<string, [string, string?]> = {
  suitability: [
    "Weather and Significant and Other NOTAM groups for Gazipaşa and Lisbon",
    "Expanded NOTAM results with red critical, amber significant, and neutral Other entries",
  ],
  arrival: ["Arrival Assist airport map and shared notes", "A pilot's posted KLAX arrival and departure note"],
  nat: ["NAT HLA route results with coordinates, tracks, and distances"],
  departure: ["TK1 flight details fetched in Departure Assist"],
  dgr: ["DGR Assist with all input fields visible and drill 3F selected"],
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
    <main className="relative">
      {/* ── HERO ── */}
      <section className="hero-section relative overflow-clip">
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

        <div className="site-container relative z-10">
          <div className="hero-layout">
            {/* Left — Copy */}
            <div className="hero-copy">
              <h1 className="hero-title animate-fade-up">
                Your flight ops
                <br />
                toolkit,{" "}
                <span className="text-accent-cyan">
                  in your pocket
                </span>
              </h1>

              <p className="animate-fade-up delay-400 mx-auto mt-8 max-w-[500px] text-[18px] leading-relaxed text-text-secondary lg:mx-0">
                Save an estimated 30 minutes per flight on pre-flight preparation.
                METARs, TAFs, NOTAMs, NAT routes, departure tools, calculators,
                and airport notes from fellow pilots, all in one app.
              </p>

              <div className="animate-fade-up delay-500 mt-10 flex flex-wrap items-center justify-center gap-5 lg:justify-start">
                <a
                  href={site.appStoreUrl}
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
            <div className="hero-media animate-fade-up delay-600">
              <div className="hero-phones">
                <div className="hero-device hero-device-left">
                  <PhoneMockup screen="/screen-home.png" alt="Volo home screen" />
                </div>
                <div className="hero-device hero-device-right">
                  <div className="ipad-wrap">
                    <div className="ipad-screenshot">
                      <img src="/screen-ipad.png" alt="Volo tools dashboard on iPad" />
                    </div>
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
      <section id="features" className="section-space">
        <div className="site-container feature-list">
          {showcaseFeatures.map((feature, index) => (
            <div key={feature.tag} className={`feature-row ${index % 2 === 1 ? "feature-row-reversed" : ""}`}>
              <ScrollReveal className="feature-copy">
                <span className="section-label">{feature.tag}</span>
                <h2 className="feature-title">{feature.title}</h2>
                <p className="mt-5 text-base leading-relaxed text-text-secondary">{feature.description}</p>
                <ul className="mt-6 space-y-3">
                  {feature.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-3 text-[15px] leading-relaxed text-text-secondary">
                      <svg className="mt-1 h-4 w-4 shrink-0 text-accent-cyan" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {detail}
                    </li>
                  ))}
                </ul>
              </ScrollReveal>
              <ScrollReveal delay={100} className="feature-media">
                <div className={featureScreens2[feature.visual] ? "feature-phones-duo" : "feature-phone-single"}>
                  <div className="feature-device">
                    <PhoneMockup screen={featureScreens[feature.visual]} alt={featureScreenDescriptions[feature.visual][0]} />
                  </div>
                  {featureScreens2[feature.visual] && (
                    <div className="feature-device">
                      <PhoneMockup screen={featureScreens2[feature.visual]} alt={featureScreenDescriptions[feature.visual][1]} />
                    </div>
                  )}
                </div>
              </ScrollReveal>
            </div>
          ))}
        </div>
      </section>

      <section id="pdf-export" className="section-space">
        <div className="site-container feature-row">
          <ScrollReveal className="feature-copy">
            <span className="section-label">PDF reports</span>
            <h2 className="feature-title">Your results, ready to share</h2>
            <p className="mt-5 text-base leading-relaxed text-text-secondary">
              Export weather and NOTAM reports, NAT route checks, airport notes,
              and departure details. Selected calculators and reference tools
              also export to PDF, including cold temperature corrections,
              flight time totals, and the metric table.
            </p>
            <p className="mt-4 text-base leading-relaxed text-text-secondary">
              Save a copy on your device or share it with your crew.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={100} className="feature-media">
            <div className="feature-phones-duo report-phones">
              {[
                { screen: "/screen-notams-pdf.png", title: "Weather & NOTAMs", caption: "A multi-airport NOTAM report", alt: "Volo NOTAM report for Gazipaşa, Lisbon, and Ankara with the report title visible" },
                { screen: "/screen-nat-pdf.png", title: "NAT HLA", caption: "Route verification and leg details", alt: "NAT HLA Route Verification PDF with its title, route table, and total distance" },
              ].map((report) => (
                <figure key={report.screen}>
                  <div className="feature-device">
                    <PhoneMockup screen={report.screen} alt={report.alt} />
                  </div>
                  <figcaption className="report-caption">
                    <span>{report.title}</span>
                    {report.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── MORE TOOLS ── */}
      <section id="calculators" className="section-space">
        <div className="site-container">
          <ScrollReveal>
            <div className="mb-12 text-center">
              <p className="mb-5 text-[14px] font-medium uppercase tracking-[0.15em] text-accent-cyan">
                More Tools
              </p>
              <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-[-0.015em]">
                Calculators and references
              </h2>
            </div>
          </ScrollReveal>

          <div className="calculator-grid">
            {gridFeatures.map((feature, i) => (
              <ScrollReveal key={feature.tag} delay={i * 70} className="min-w-0">
                <div className="instrument-card h-full rounded-2xl border border-card-border/50 bg-card-bg/50 p-6 sm:p-8">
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

      <section id="faq" className="section-space">
        <div className="site-container faq-layout">
          <ScrollReveal>
            <span className="section-label">Questions & answers</span>
            <h2 className="feature-title">Using Volo</h2>
            <p className="mt-5 max-w-[360px] text-base leading-relaxed text-text-secondary">
              A few things to know before your next flight.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={100}><Faq /></ScrollReveal>
        </div>
      </section>

      {/* ── QUOTE ── */}
      <section className="py-16">
        <div className="site-container max-w-[900px]">
          <ScrollReveal>
            <div className="relative rounded-2xl border border-card-border/30 bg-card-bg/30 px-6 py-10 text-center sm:px-12 sm:py-16 backdrop-blur-sm md:px-20">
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
      <section className="relative overflow-clip py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-pulse-glow absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-cyan/[0.02] blur-[140px]" />
        </div>
        <div className="site-container relative z-10 max-w-[650px] text-center">
          <ScrollReveal>
            <h2 className="text-[clamp(2rem,4.5vw,3rem)] font-bold leading-[1.15] tracking-[-0.02em]">
              Ready for your next flight?
            </h2>
            <p className="mt-6 text-[17px] text-text-secondary">
              Available now on the App Store.
            </p>
            <a
              href={site.appStoreUrl}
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
