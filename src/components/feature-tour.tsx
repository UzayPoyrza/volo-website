"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { PhoneMockup } from "@/components/devices";

export type TourFeature = {
  tag: string;
  title: string;
  description: string;
  details: string[];
  screens: { src: string; alt: string }[];
};

/**
 * The flight tools, read one at a time. On a desk a 3D iPhone holds still
 * beside the words while they pass the middle of the screen, showing the
 * screens of the tool being read and turning a trick between tools
 * (src/lib/tour-scene.ts); that tool's words are at full strength. On a
 * phone each tool carries its own screens under its words.
 */
export function FeatureTour({ features }: { features: TourFeature[] }) {
  const root = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = root.current;
    if (!list) return;
    const blocks = Array.from(list.querySelectorAll<HTMLElement>("[data-feature]"));
    let raf = 0;
    let last = -1;
    const place = () => {
      raf = 0;
      const line = window.innerHeight / 2;
      let on = 0;
      blocks.forEach((b, i) => {
        if (b.getBoundingClientRect().top <= line) on = i;
      });
      if (on !== last) {
        last = on;
        setActive(on);
      }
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

  const current = features[active];

  return (
    <div className="grid gap-x-16 lg:grid-cols-12">
      {/* the phone: held in the middle of the screen beside the words, desk only */}
      <div className="sticky top-0 hidden h-svh flex-col items-center justify-center self-start pt-[72px] lg:order-2 lg:col-span-7 lg:flex">
        <TourPhone list={root} features={features} active={active} />
        {/* how far through the tools */}
        <div aria-hidden="true" className="mt-2 flex w-[min(100%,22rem)] items-center gap-4">
          <span className="fg font-mono text-[12px] tabular-nums tracking-[0.08em]">
            {String(active + 1).padStart(2, "0")}
            <span className="fg3"> / {String(features.length).padStart(2, "0")}</span>
          </span>
          <span className="flex flex-1 gap-1.5">
            {features.map((f, i) => (
              <span
                key={f.tag}
                className={`h-[2px] flex-1 transition-colors duration-500 ${i === active ? "bg-accent-cyan" : i < active ? "bg-[var(--fg-2)]" : "bg-[var(--rule)]"}`}
              />
            ))}
          </span>
          <span className="w-10 text-right font-mono text-[12px] tracking-[0.12em] text-[#0a7f99]">{current.tag}</span>
        </div>
      </div>

      {/* the words, one tool at a time passing the middle of the screen; room under the last so the tile holds until it has played */}
      <ol ref={root} className="lg:order-1 lg:col-span-5 lg:pb-[30svh]">
        {features.map((f, i) => {
          const on = i === active;
          return (
            <li
              key={f.tag}
              data-feature
              className={`flex flex-col justify-center py-14 transition-opacity duration-500 lg:min-h-[78svh] lg:py-10 ${on ? "lg:opacity-100" : "lg:opacity-30"}`}
            >
              <p className="flex items-center gap-3 text-[15px] font-medium">
                <span className="fg tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="fg3 font-mono text-[12px] tracking-[0.12em]">{f.tag}</span>
              </p>
              <h3 className="fg mt-4 text-[clamp(1.75rem,2.6vw,2.5rem)] font-normal leading-[1.08] tracking-[-0.03em]">{f.title}</h3>
              <p className="fg2 mt-4 max-w-[44ch] text-[16px] leading-[1.6]">{f.description}</p>
              <ul className="rule mt-7 max-w-[44ch] border-t">
                {f.details.map((d) => (
                  <li key={d} className="rule fg2 flex items-start gap-3 border-b py-3 text-[14.5px] leading-[1.5]">
                    <span aria-hidden="true" className="mt-[0.6em] h-[5px] w-[5px] shrink-0 bg-current opacity-60" />
                    {d}
                  </li>
                ))}
              </ul>

              {/* a phone: the tool's own screens, under its words */}
              <div className="mt-10 lg:hidden">
                <div className={f.screens.length > 1 ? "feature-phones-duo" : "feature-phone-single"}>
                  {f.screens.map((s) => (
                    <div key={s.src} className="feature-device">
                      <PhoneMockup screen={s.src} alt={s.alt} />
                    </div>
                  ))}
                </div>
              </div>
              {/* a desk: the tile shows the screens, so they are described here for screen readers */}
              <p className="sr-only max-lg:hidden">Screens: {f.screens.map((s) => s.alt).join("; ")}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * The 3D phone, built once the stage nears the screen (so never on a phone,
 * where the stage is not shown). Without WebGL the flat mockup of the tool
 * being read stands in.
 */
function TourPhone({ list, features, active }: { list: RefObject<HTMLOListElement | null>; features: TourFeature[]; active: number }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "off">("idle");

  useEffect(() => {
    const b = box.current;
    const c = canvas.current;
    const l = list.current;
    if (!b || !c || !l) return;
    let dead = false;
    let dispose: (() => void) | undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setState("loading");
        import("@/lib/tour-scene")
          .then(({ mountTour }) => {
            if (dead) return;
            dispose = mountTour(c, {
              list: l,
              screens: features.map((f) => f.screens.map((s) => s.src)),
              still,
              onReady: () => !dead && setState("ready"),
            });
          })
          .catch(() => !dead && setState("off"));
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(b);
    return () => {
      dead = true;
      io.disconnect();
      dispose?.();
    };
  }, [list, features]);

  return (
    <div ref={box} aria-hidden="true" className="relative h-[min(calc(100svh-150px),820px)] w-full">
      {/* a soft studio light behind the phone */}
      <div className="absolute inset-[8%_14%] bg-[radial-gradient(closest-side,rgba(255,255,255,0.7),rgba(255,255,255,0)_100%)]" />
      {state === "off" ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-[88%] [aspect-ratio:938/1926]">
            <PhoneMockup screen={features[active].screens[0].src} alt="" />
          </div>
        </div>
      ) : (
        <canvas
          ref={canvas}
          className={`absolute inset-0 size-full transition-opacity duration-700 [mask-image:linear-gradient(180deg,#000_calc(100%_-_var(--cut,0%)),transparent)] ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
