import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

function AppleLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

/**
 * The App Store button: square, solid. `light` is white on a dark ground,
 * `dark` is black on a light one.
 */
export function AppStoreButton({
  tone = "light",
  size = "lg",
  className = "",
}: {
  tone?: "light" | "dark";
  size?: "lg" | "sm";
  className?: string;
}) {
  const colors = tone === "light" ? "bg-white text-black hover:bg-white/85" : "bg-black text-white hover:bg-black/80";
  if (size === "sm") {
    return (
      <a
        href={site.appStoreUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex h-10 items-center gap-2 px-4 text-[14px] font-medium transition-colors duration-300 ${colors} ${className}`}
      >
        <AppleLogo className="h-[15px] w-[15px] -translate-y-px" />
        Download
      </a>
    );
  }
  return (
    <a
      href={site.appStoreUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex h-14 items-center gap-3 pl-5 pr-6 transition-colors duration-300 ${colors} ${className}`}
    >
      <AppleLogo className="h-6 w-6 -translate-y-px" />
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[11px] font-normal opacity-75">Download on the</span>
        <span className="text-[17px] font-semibold tracking-[-0.02em]">App Store</span>
      </span>
    </a>
  );
}

/** the site's text link: the words underlined, an arrow beside them that moves on hover */
export function ArrowLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`fg group inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap text-[15px] font-medium ${className}`}>
      <span className="underline decoration-current decoration-1 underline-offset-[7px]">{children}</span>
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Link>
  );
}

/** the Volo mark */
export function VoloMark({ className = "" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M186.62,464H160a16,16,0,0,1-14.57-22.6l64.46-142.25L113.1,297,77.8,339.77C71.07,348.23,65.7,352,52,352H34.08a17.66,17.66,0,0,1-14.7-7.06c-2.38-3.21-4.72-8.65-2.44-16.41l19.82-71c.15-.53.33-1.06.53-1.58a.38.38,0,0,0,0-.15,14.82,14.82,0,0,1-.53-1.59L16.92,182.76c-2.15-7.61.2-12.93,2.56-16.06a16.83,16.83,0,0,1,13.6-6.7H52c10.23,0,20.16,4.59,26,12l34.57,42.05,97.32-1.44-64.44-142A16,16,0,0,1,160,48h26.91a25,25,0,0,1,19.35,9.8l125.05,152,57.77-1.52c4.23-.23,15.95-.31,18.66-.31C463,208,496,225.94,496,256c0,9.46-3.78,27-29.07,38.16-14.93,6.6-34.85,9.94-59.21,9.94-2.68,0-14.37-.08-18.66-.31l-57.76-1.54-125.36,152A25,25,0,0,1,186.62,464Z"
      />
    </svg>
  );
}
