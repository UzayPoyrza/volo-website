"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AppStoreButton, VoloMark } from "@/components/links";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#reports", label: "Reports" },
  { href: "/#tools", label: "Tools" },
  { href: "/#faq", label: "FAQ" },
];

/* the glass comes on past 24px and goes at 12px, so it never strobes on the boundary */
const STICK_ON = 24;
const STICK_OFF = 12;
/* where the bar asks what ground is under it: just under its midline */
const PROBE = 40;

/**
 * Transparent over the opening; once scrolled, a floating pane of glass a
 * few pixels off the top edge. The type is white while a surface marked
 * `data-nav-theme="dark"` sits under the bar, and black over the light
 * grounds. The App Store button comes in once the opening has gone by.
 */
export function Header() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [overDark, setOverDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    let sticky = false;
    let past = false;
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    const read = () => {
      raf = 0;
      const y = window.scrollY;
      const nextSticky = sticky ? y > STICK_OFF : y > STICK_ON;
      if (nextSticky !== sticky) {
        sticky = nextSticky;
        setScrolled(nextSticky);
      }
      const heroH = hero ? hero.offsetHeight : 0;
      const nextPast = !hero || y > heroH * (past ? 0.6 : 0.72);
      if (nextPast !== past) {
        past = nextPast;
        setPastHero(nextPast);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  /* which ground is under the bar: an observer watching a one-pixel line at the probe */
  useEffect(() => {
    let io: IntersectionObserver | null = null;
    const build = () => {
      io?.disconnect();
      const over = new Set<Element>();
      const below = Math.max(0, window.innerHeight - PROBE - 1);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) over.add(e.target);
            else over.delete(e.target);
          }
          setOverDark(over.size > 0);
        },
        { rootMargin: `-${PROBE}px 0px -${below}px 0px` },
      );
      const surfaces = document.querySelectorAll("[data-nav-theme='dark']");
      surfaces.forEach((s) => io!.observe(s));
      if (!surfaces.length) setOverDark(false);
    };
    const raf = requestAnimationFrame(build);
    window.addEventListener("resize", build);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", build);
      io?.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 900) setMenuOpen(false);
    };
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/auth")) return null;

  const solid = (home ? pastHero : scrolled) || menuOpen;
  const dark = overDark || menuOpen;
  const ink = dark ? "text-white" : "text-[#0a0a0a]";
  const ctaOn = pastHero || menuOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div style={{ paddingLeft: "max(12px, env(safe-area-inset-left))", paddingRight: "max(12px, env(safe-area-inset-right))" }} className="relative z-50">
        <div data-solid={solid} className="nav-row relative mx-auto flex h-[56px] items-center justify-between px-3 sm:h-[60px] sm:px-5">
          <span aria-hidden="true" data-on={solid && !menuOpen} className="nav-glass pointer-events-none absolute inset-0">
            <span data-on={!dark} className="nav-tint absolute inset-0 bg-white/40 shadow-[0_8px_24px_-14px_rgba(10,10,10,0.18)]" />
            <span data-on={dark} className="nav-tint absolute inset-0 bg-[#050506]/45" />
          </span>

          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            aria-label="Volo home"
            className={`relative flex min-h-11 items-center gap-2.5 transition-colors duration-300 ${ink}`}
          >
            <VoloMark className={`h-[19px] w-[19px] transition-colors duration-300 ${dark ? "text-accent-cyan" : "text-[#0a0a0a]"}`} />
            <span className="text-[17px] font-semibold tracking-[-0.03em]">Volo</span>
          </Link>

          <nav aria-label="Main navigation" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 min-[900px]:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative inline-flex min-h-11 items-center text-[14px] font-medium transition-[color,opacity] duration-300 hover:opacity-100 ${ink} opacity-75`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="relative flex items-center gap-2">
            <div data-on={ctaOn} aria-hidden={ctaOn ? undefined : true} inert={!ctaOn} className="nav-cta">
              <AppStoreButton size="sm" tone={dark ? "light" : "dark"} />
            </div>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className={`relative flex h-11 w-11 items-center justify-center transition-colors duration-300 min-[900px]:hidden ${ink}`}
            >
              <span className="relative block h-[12px] w-[20px]">
                <span className="menu-bar menu-bar-1 absolute left-0 top-0 h-[1.5px] w-full bg-current" />
                <span className="menu-bar menu-bar-2 absolute left-0 top-[5.25px] h-[1.5px] w-full bg-current" />
                <span className="menu-bar menu-bar-3 absolute left-0 top-[10.5px] h-[1.5px] w-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div
        id="site-menu"
        data-open={menuOpen}
        inert={!menuOpen}
        className="menu-sheet fixed inset-0 z-40 flex flex-col bg-black px-gutter pb-10 pt-[calc(96px+env(safe-area-inset-top))] text-white min-[900px]:hidden"
      >
        <nav aria-label="Mobile navigation">
          <ul>
            {[...LINKS, { href: "/privacy", label: "Privacy" }, { href: "/terms", label: "Terms" }].map((link, i) => (
              <li key={link.href} style={{ "--i": i } as CSSProperties} className="border-b border-white/12">
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-4 text-[clamp(1.75rem,7vw,2.5rem)] font-normal tracking-[-0.035em]"
                >
                  {link.label}
                  <span aria-hidden="true" className="text-[18px] text-white/50">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-auto text-[13px] text-white/50">The airline pilot companion, on iPhone and iPad.</p>
      </div>
    </header>
  );
}
