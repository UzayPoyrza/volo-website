"use client";

import { useEffect, useRef, useState } from "react";
import { IPadMockup, PhoneMockup } from "@/components/devices";

/**
 * The opening's iPhone and iPad in 3D (src/lib/hero-scene.ts), faded in once
 * their screens are on. Without WebGL the flat mockups stand in.
 */
export function HeroDevices() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "off">("loading");

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let dead = false;
    let dispose: (() => void) | undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("@/lib/hero-scene")
      .then(({ mountHero }) => {
        if (dead) return;
        dispose = mountHero(c, { still, onReady: () => !dead && setState("ready") });
      })
      .catch(() => !dead && setState("off"));
    return () => {
      dead = true;
      dispose?.();
    };
  }, []);

  if (state === "off") {
    return (
      <div className="flex size-full items-center justify-center">
        <div className="hero-phones">
          <div className="hero-device hero-device-left">
            <PhoneMockup screen="/screen-home.png" alt="Volo home screen" eager />
          </div>
          <div className="hero-device hero-device-right">
            <IPadMockup screen="/screen-ipad.png" alt="Volo tools dashboard on iPad" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div role="img" aria-label="Volo's home screen on iPhone and its tools dashboard on iPad" className="size-full">
      <canvas
        ref={canvas}
        className={`size-full transition-opacity duration-[1400ms] ease-out ${state === "ready" ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
