import { ScrollReveal } from "@/components/scroll-reveal";
import { Footage } from "@/components/footage";
import { PhoneMockup } from "@/components/devices";
import { HeroDevices } from "@/components/hero-devices";
import { ScrollWords } from "@/components/scroll-words";
import { AppStoreButton, ArrowLink } from "@/components/links";
import { FeatureTour, type TourFeature } from "@/components/feature-tour";
import { Testimonials } from "@/components/testimonials";
import { ToolTiles, type Tool } from "@/components/tool-tiles";
import { Faq } from "@/components/faq";
import { H1, H2, LABEL, LEAD, STATEMENT } from "@/components/type";

/* ── Data ── */
const showcaseFeatures: TourFeature[] = [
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
    screens: [
      { src: "/screen-ops.png", alt: "Weather and Significant and Other NOTAM groups for Gazipaşa and Lisbon" },
      { src: "/screen-notams.png", alt: "Expanded NOTAM results with red critical, amber significant, and neutral Other entries" },
    ],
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
    screens: [
      { src: "/screen-arrival.png", alt: "Arrival Assist airport map and shared notes" },
      { src: "/screen-arrival-note.png", alt: "A pilot's posted KLAX arrival and departure note" },
    ],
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
    screens: [{ src: "/screen-nat.png", alt: "NAT HLA route results with coordinates, tracks, and distances" }],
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
    screens: [{ src: "/screen-departure.png", alt: "TK1 flight details fetched in Departure Assist" }],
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
    screens: [{ src: "/screen-dgr.png", alt: "DGR Assist with all input fields visible and drill 3F selected" }],
  },
];

const gridFeatures: Tool[] = [
  { tag: "REST", title: "Rest Time", description: "Divide a rest window into 2, 3, or 4 periods, with 0, 5, or 10 minutes between slots. View start, wake-up, and duration for each period." },
  { tag: "SLOT", title: "CTOT Calculator", description: "Plan takeoff, TOBT, boarding, and door-close times using STD, CTOT, taxi time, and the engine-start setting." },
  { tag: "TEMP", title: "Cold Temp Correction", description: "Enter aerodrome temperature, elevation, and fix altitudes to calculate cold temperature corrections. Export the table as a PDF." },
  { tag: "TIME", title: "Time Calculator", description: "Add multiple flight times in hours and minutes. See the total in HH:MM and decimal hours, then export it as a PDF." },
  { tag: "REF", title: "Metric Table", description: "Search the meters-to-feet altitude reference table and export the full table as a PDF." },
];

const reports = [
  { screen: "/screen-notams-pdf.png", title: "Weather & NOTAMs", caption: "A multi-airport NOTAM report", alt: "Volo NOTAM report for Gazipaşa, Lisbon, and Ankara with the report title visible" },
  { screen: "/screen-nat-pdf.png", title: "NAT HLA", caption: "Route verification and leg details", alt: "NAT HLA Route Verification PDF with its title, route table, and total distance" },
];

/* ══════════════════════ PAGE ══════════════════════ */
export default function Home() {
  return (
    <main className="relative bg-black">
      {/* ── 1 · The opening: the apron at dusk, held still while the page comes up over it; the claim, the call, the app; then, over the darkening apron, what it is in a sentence ── */}
      <section data-nav-theme="dark" className="g-black relative isolate overflow-hidden px-gutter [clip-path:inset(0)]">
        <div aria-hidden="true" className="fixed inset-0 -z-10">
          <Footage src="/footage/apron.mp4" poster="/footage/apron.jpg" className="[filter:grayscale(1)_contrast(1.05)_brightness(0.8)]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.82)_0%,rgba(0,0,0,0.5)_42%,rgba(0,0,0,0.12)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,rgba(0,0,0,0.5),transparent)]" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,#000_0%,rgba(0,0,0,0.55)_45%,transparent_100%)]" />
        </div>

        {/* the apron darkens under the sentence that follows the claim */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-[75svh] -z-[5] bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.55)_35%,rgba(0,0,0,0.8))]" />

        <div data-hero className="mx-auto grid min-h-svh w-full max-w-page items-center gap-x-12 gap-y-6 pb-10 pt-32 lg:grid-cols-12 lg:pb-16 lg:pt-28">
          <div className="relative z-10 lg:col-span-6 [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_2px_28px_rgba(0,0,0,0.4)]">
            <p className="rise-in text-[15px] font-medium text-white/70">The airline pilot companion</p>
            <h1 className={`${H1} mt-6`}>
              <span className="reveal-line" style={{ animationDelay: "0.15s" }}>All your</span>
              <span className="reveal-line" style={{ animationDelay: "0.45s" }}>flight preparation.</span>
              <span className="reveal-line text-accent-cyan" style={{ animationDelay: "0.8s" }}>In seconds.</span>
            </h1>
            <p className="rise-in mt-7 max-w-[32rem] text-[clamp(1.0625rem,1.3vw,1.25rem)] leading-[1.5] text-white/75" style={{ animationDelay: "1.15s" }}>
              Save ≈30 minutes per flight with METARs, TAFs, NOTAMs, NAT routes, departure tools, and calculators in one place.
            </p>
            <div className="rise-in mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 [text-shadow:none]" style={{ animationDelay: "1.3s" }}>
              <AppStoreButton tone="light" />
              <ArrowLink href="#features">Explore the tools</ArrowLink>
            </div>
          </div>

          {/* the devices in 3D, given room to turn past their column */}
          <div className="relative h-[min(112vw,560px)] lg:col-span-6 lg:h-[min(80svh,780px)]">
            <div className="absolute -inset-x-[8%] -inset-y-[6%] lg:-inset-x-[14%]">
              <HeroDevices />
            </div>
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-page pb-44 pt-24 sm:pb-56 sm:pt-32">
          <ScrollWords
            className="fg max-w-[24ch] text-[clamp(2rem,4.2vw,4rem)] font-normal leading-[1.1] tracking-[-0.035em] [text-shadow:0_2px_30px_rgba(0,0,0,0.5)]"
            parts={[{ text: "Make flying easier" }, { text: "with handy references and airport notes from fellow pilots.", soft: true }]}
          />
        </div>
      </section>

      {/* ── 2 · What pilots say ── */}
      <section aria-label="What pilots say" className="g-white relative z-10 px-gutter py-24 sm:py-32">
        <div className="mx-auto max-w-page">
          <ScrollReveal>
            <p className={LABEL}>From the flight deck</p>
          </ScrollReveal>
          <ScrollReveal delay={80} className="mt-8">
            <Testimonials />
          </ScrollReveal>
        </div>
      </section>

      {/* ── 3 · The flight tools, one at a time beside a phone that holds still ── */}
      <section id="features" className="g-slate relative z-10 px-gutter pb-16 pt-28 sm:pt-36 lg:pb-0">
        <div className="mx-auto max-w-page">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <ScrollReveal className="lg:col-span-7">
              <h2 className={`${H2} max-w-[15ch]`}>Flight operations tools for airline pilots</h2>
            </ScrollReveal>
            <ScrollReveal delay={80} className="lg:col-span-4 lg:col-start-9">
              <p className={LEAD}>Weather and NOTAMs, airport notes, NAT routes, departure details, and dangerous goods drills.</p>
            </ScrollReveal>
          </div>
          <div className="mt-6 lg:mt-0">
            <FeatureTour features={showcaseFeatures} />
          </div>
        </div>
      </section>

      {/* ── 4 · PDF reports ── */}
      <section id="reports" data-nav-theme="dark" className="g-deep relative z-10 overflow-hidden px-gutter py-28 sm:py-36">
        <div className="mx-auto grid max-w-page items-center gap-x-16 gap-y-16 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-5">
            <p className={LABEL}>PDF reports</p>
            <h2 className={`${H2} mt-5 max-w-[13ch]`}>Your results, ready to share</h2>
            <p className={`${LEAD} mt-7 max-w-[42ch]`}>
              Export weather and NOTAM reports, NAT route checks, airport notes, and departure details. Selected calculators and reference tools also export to PDF, including cold temperature corrections, flight time totals, and the metric table.
            </p>
            <p className={`${LEAD} mt-4 max-w-[42ch]`}>Save a copy on your device or share it with your crew.</p>
          </ScrollReveal>
          <ScrollReveal delay={100} className="lg:col-span-6 lg:col-start-7">
            <div className="feature-phones-duo !w-[min(100%,560px)]">
              {reports.map((report) => (
                <figure key={report.screen}>
                  <div className="feature-device">
                    <PhoneMockup screen={report.screen} alt={report.alt} />
                  </div>
                  <figcaption className="rule mt-6 border-t pt-4">
                    <span className="fg block text-[15px] font-medium">{report.title}</span>
                    <span className="fg2 mt-1 block text-[14px] leading-[1.45]">{report.caption}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── 5 · Calculators and references, as a mosaic of instruments ── */}
      <section id="tools" className="g-white relative z-10 px-gutter py-28 sm:py-36">
        <div className="mx-auto max-w-page">
          <div className="mb-12 grid gap-6 sm:mb-16 lg:grid-cols-12 lg:items-end">
            <ScrollReveal className="lg:col-span-7">
              <p className={LABEL}>More tools</p>
              <h2 className={`${H2} mt-5`}>Calculators and references</h2>
            </ScrollReveal>
            <ScrollReveal delay={80} className="lg:col-span-4 lg:col-start-9">
              <p className={LEAD}>Rest periods, slot times, cold temperature corrections, flight time totals, and altitudes in feet. No connection needed.</p>
            </ScrollReveal>
          </div>
          <ToolTiles tools={gridFeatures} />
        </div>
      </section>

      {/* ── 6 · Questions & answers ── */}
      <section id="faq" data-nav-theme="dark" className="g-graphite relative z-10 px-gutter py-28 sm:py-36">
        <div className="mx-auto grid max-w-page gap-x-16 gap-y-12 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-4">
            <p className={LABEL}>Questions & answers</p>
            <h2 className={`${H2} mt-5`}>Using Volo</h2>
            <p className={`${LEAD} mt-6 max-w-[26ch]`}>A few things to know before your next flight.</p>
          </ScrollReveal>
          <ScrollReveal delay={100} className="lg:col-span-7 lg:col-start-6">
            <Faq />
          </ScrollReveal>
        </div>
      </section>

      {/* ── 7 · From the team ── */}
      <section aria-label="From the Volo team" className="g-slate relative z-10 px-gutter py-28 sm:py-36">
        <ScrollReveal className="mx-auto max-w-page">
          <figure>
            <blockquote className={`${STATEMENT} max-w-[30ch]`}>
              Built with pilots on our team. <span className="fg2">The tools we wished we had on every flight.</span>
            </blockquote>
            <figcaption className={`${LABEL} mt-10`}>The Volo Team</figcaption>
          </figure>
        </ScrollReveal>
      </section>

      {/* ── 8 · The call: a takeoff through the airport fence, in black and white, running into the footer ── */}
      <section id="download" data-nav-theme="dark" className="g-black relative isolate z-10 overflow-hidden px-gutter py-36 sm:py-48">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Footage src="/footage/takeoff.mp4" poster="/footage/takeoff.jpg" className="[filter:grayscale(1)_contrast(1.15)_brightness(0.6)]" />
          <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,rgba(0,0,0,0.35),rgba(0,0,0,0.75))]" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,#000,transparent)]" />
          <div className="absolute inset-x-0 top-0 h-1/4 bg-[linear-gradient(180deg,#000,transparent)]" />
        </div>
        <ScrollReveal className="mx-auto flex max-w-page flex-col items-center text-center">
          <h2 className={H2}>Ready for your next flight?</h2>
          <p className={`${LEAD} mt-5`}>Available now on the App Store.</p>
          <AppStoreButton tone="light" className="mt-10" />
        </ScrollReveal>
      </section>
    </main>
  );
}
