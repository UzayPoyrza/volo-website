"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { BookOpenText, Cable, Gauge, LogOut, Plane, RefreshCw } from "lucide-react";
import { signOut } from "@/app/dashboard/auth-actions";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";

interface DashboardShellProps {
  children: React.ReactNode;
  email: string;
  section: "overview" | "articles" | "updates" | "apis";
}

const navigation = [
  { id: "overview", href: "/dashboard", label: "Overview", icon: Gauge },
  { id: "articles", href: "/dashboard#articles", label: "Articles", icon: BookOpenText },
  { id: "updates", href: "/dashboard#updates", label: "App updates", icon: RefreshCw },
  { id: "apis", href: "/dashboard/apis", label: "API connections", icon: Cable },
] as const;

function subscribeToHashChange(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function currentHash() {
  return window.location.hash;
}

function serverHash() {
  return "";
}

export function DashboardShell({ children, email, section }: DashboardShellProps) {
  const pathname = usePathname();
  const hash = useSyncExternalStore(subscribeToHashChange, currentHash, serverHash);
  const activeSection = pathname === "/dashboard"
    ? hash === "#articles"
      ? "articles"
      : hash === "#updates"
        ? "updates"
        : "overview"
    : pathname.startsWith("/dashboard/articles")
      ? "articles"
      : pathname.startsWith("/dashboard/updates")
        ? "updates"
        : pathname.startsWith("/dashboard/apis")
          ? "apis"
          : section;

  return (
    <main className="dashboard-console min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-[1500px] grid-cols-[minmax(0,1fr)] lg:grid-cols-[238px_minmax(0,1fr)]">
        <aside className="min-w-0 border-b border-border-custom/50 px-5 py-5 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r lg:px-7 lg:py-7">
          <div className="flex items-center justify-between lg:block">
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-accent-cyan/25 bg-accent-cyan/8 text-accent-cyan">
                <Plane size={17} strokeWidth={1.8} />
              </div>
              <div>
                <strong className="block text-[14px] font-semibold tracking-tight">Volo</strong>
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-text-dim">Publishing</span>
              </div>
            </Link>
            <span className="border border-accent-green/25 bg-accent-green/8 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-green-300 lg:mt-7 lg:inline-block">
              Team only
            </span>
          </div>

          <nav className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:mt-10 lg:block lg:space-y-1" aria-label="Dashboard">
            {navigation.map(({ id, href, label, icon: Icon }) => {
              const className = `flex min-h-11 min-w-0 items-center gap-3 whitespace-nowrap border px-3 py-2.5 text-[12px] transition-colors sm:shrink-0 sm:text-[13px] lg:w-full ${
                  activeSection === id
                    ? "border-accent-cyan/25 bg-accent-cyan/8 text-foreground"
                    : "border-transparent text-text-secondary hover:border-border-custom/70 hover:bg-panel/35 hover:text-foreground"
                }`;
              const content = (
                <>
                  <Icon size={15} strokeWidth={1.8} className={activeSection === id ? "text-accent-cyan" : "text-text-dim"} />
                  {label}
                </>
              );

              return id === "apis" ? (
                <Link key={id} href={href} aria-current={activeSection === id ? "page" : undefined} className={className}>
                  {content}
                </Link>
              ) : (
                <a key={id} href={href} aria-current={activeSection === id ? "page" : undefined} className={className}>
                  {content}
                </a>
              );
            })}
          </nav>

          <div className="mt-5 border-t border-border-custom/40 pt-5 lg:absolute lg:bottom-7 lg:left-7 lg:right-7">
            <p className="truncate text-[12px] text-text-dim" title={email}>{email}</p>
            <form action={signOut} className="mt-3">
              <DashboardSubmitButton
                pendingLabel="Signing out..."
                className="flex min-h-11 items-center gap-2 pr-3 text-[12px] text-text-secondary transition-colors hover:text-foreground"
              >
                <LogOut size={13} /> Sign out
              </DashboardSubmitButton>
            </form>
          </div>
        </aside>

        <div className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-11 xl:px-16">{children}</div>
      </div>
    </main>
  );
}
