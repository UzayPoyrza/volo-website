"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { VoloMark } from "@/components/links";
import { site } from "@/lib/site";

const COLUMNS = [
  {
    title: "Volo",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#reports", label: "PDF reports" },
      { href: "/#tools", label: "Calculators and references" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
    ],
  },
];

const LINK = "inline-flex min-h-11 items-center text-[13px] leading-6 text-white/55 transition-colors hover:text-white sm:min-h-0";

/** one row on black: the mark and the legal line, the link columns, and the airport the app comes from */
export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/auth")) return null;

  return (
    <footer data-nav-theme="dark" className="g-black relative px-gutter">
      <div className="mx-auto max-w-page border-t border-white/10 pt-10 sm:pt-12" style={{ paddingBottom: "max(2.5rem, env(safe-area-inset-bottom))" }}>
        <div className="grid gap-10 lg:grid-flow-col lg:auto-cols-fr lg:gap-12">
          <div>
            <Link href="/" aria-label="Volo home" className="inline-flex min-h-11 items-center gap-2 text-white sm:min-h-0">
              <VoloMark className="h-[17px] w-[17px] text-accent-cyan" />
              <span className="text-[16px] font-semibold tracking-[-0.03em]">Volo</span>
            </Link>
            <p className="mt-4 text-[12px] leading-6 text-white/50">
              &copy; {new Date().getFullYear()} LaunchSpace LLC. All rights reserved.
            </p>
            <a
              href="https://vimina.ai"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Powered by Vimina"
              className="mt-1 inline-flex min-h-11 items-center gap-3 text-[12px] leading-6 text-white/50 transition-colors hover:text-white sm:min-h-0"
            >
              Powered by
              <span
                aria-hidden="true"
                className="inline-block h-5 w-[75px] bg-current [mask:url(/vimina-lockup.png)_left_center/contain_no-repeat]"
              />
            </a>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-9 lg:contents">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="mb-2.5 text-[12px] font-medium leading-6 text-white">{col.title}</h2>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={LINK}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] leading-6 text-white/50 lg:flex-col lg:items-end">
            <a href={site.appStoreUrl} target="_blank" rel="noopener noreferrer" className={`${LINK} !text-[12px]`}>
              App Store
            </a>
            <span className="inline-flex min-h-11 items-center gap-2 font-mono text-[11px] tracking-[0.08em] sm:min-h-0">
              <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent-cyan" />
              IST / LTFM
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
