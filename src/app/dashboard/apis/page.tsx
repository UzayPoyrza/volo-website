import Link from "next/link";
import { ArrowRight, Cable, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";
import type { ApiConnection } from "@/lib/content/types";

function hostLabel(baseUrl: string): string {
  try {
    return new URL(baseUrl).hostname;
  } catch {
    return baseUrl || "Not configured";
  }
}

export const metadata = {
  title: "API connections — Volo",
  robots: { index: false, follow: false },
};

interface ApiConnectionsPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function ApiConnectionsPage({ searchParams }: ApiConnectionsPageProps) {
  const { error: errorMarker } = await searchParams;
  const error = await readFlashError(errorMarker);
  const { supabase, user } = await requireContentAdmin();
  const { data } = await supabase.from("api_connections").select("*").order("display_name");
  const connections = (data ?? []) as ApiConnection[];
  const enabledCount = connections.filter((connection) => connection.enabled).length;

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="apis">
      <header className="flex flex-col gap-6 border-b border-border-custom/50 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent-cyan">Server routing</p>
          <h1 className="mt-3 text-[clamp(2rem,5vw,3.7rem)] font-semibold leading-none tracking-[-0.045em]">API connections</h1>
          <p className="mt-4 max-w-[670px] text-[14px] leading-6 text-text-secondary">
            Choose where Volo&apos;s stable server endpoints send provider requests.
          </p>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-text-dim">
          <b className="mr-1 text-foreground">{enabledCount}</b> of {connections.length} enabled
        </div>
      </header>

      {error ? (
        <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] leading-5 text-red-200">{error}</p>
      ) : null}

      <section className="mt-8 flex items-start gap-3 border-y border-accent-cyan/20 bg-accent-cyan/[0.035] px-4 py-5">
        <Cable size={17} className="mt-0.5 shrink-0 text-accent-cyan" />
        <div>
          <strong className="text-[13px] font-medium">The mobile app never sees these provider addresses.</strong>
          <p className="mt-1 max-w-[760px] text-[12px] leading-5 text-text-secondary">The app calls Volo&apos;s Edge Function. Endpoint changes saved here take effect on the next function request.</p>
        </div>
      </section>

      <section className="mt-10">
        <div className="border-t border-border-custom/60">
          {connections.length ? connections.map((connection) => {
            const host = hostLabel(connection.upstream_base_url);
            return (
              <Link
                key={connection.key}
                href={`/dashboard/apis/${connection.key}`}
                className="group grid min-w-0 gap-3 border-b border-border-custom/40 py-5 transition-colors hover:bg-panel/35 focus-visible:bg-panel/35 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_110px_18px] sm:items-center sm:px-3"
              >
                <div className="min-w-0">
                  <strong className="block truncate text-[15px] font-medium group-hover:text-accent-cyan">{connection.display_name}</strong>
                  <span className="mt-1 block truncate font-mono text-[10px] text-text-dim">/v1/{connection.key}</span>
                </div>
                <div className="min-w-0">
                  <span className="block truncate text-[12px] text-text-secondary">{connection.provider_name}</span>
                  <span className="mt-1 block truncate font-mono text-[10px] text-text-dim">{host}{connection.upstream_path}</span>
                </div>
                <span className={`w-fit border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.13em] ${
                  connection.enabled
                    ? "border-accent-green/25 bg-accent-green/8 text-green-300"
                    : "border-accent-amber/25 bg-accent-amber/8 text-amber-200"
                }`}>
                  {connection.enabled ? "Enabled" : "Paused"}
                </span>
                <ArrowRight size={14} className="hidden text-text-dim transition-transform group-hover:translate-x-1 group-hover:text-accent-cyan sm:block" />
              </Link>
            );
          }) : (
            <div className="border-b border-border-custom/40 py-12">
              <p className="text-[14px] text-text-secondary">No API connections are configured.</p>
            </div>
          )}
        </div>
      </section>

      <section className="mt-10 flex items-start gap-3 border border-border-custom/60 px-4 py-5">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-green-300" />
        <p className="max-w-[760px] text-[12px] leading-5 text-text-secondary">Only dashboard admins can read or change this list. New request formats and API secrets still require a controlled function deployment.</p>
      </section>
    </DashboardShell>
  );
}
