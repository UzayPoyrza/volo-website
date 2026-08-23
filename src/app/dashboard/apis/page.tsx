import Link from "next/link";
import { ArrowRight, Cable, MailCheck, Play, Plus, ShieldCheck } from "lucide-react";
import { runProviderHealthChecks, sendProviderTestEmail } from "@/app/dashboard/api-actions";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";
import type { ApiConnection, ApiHealthAlert, ApiHealthCheck, ApiProviderTarget } from "@/lib/content/types";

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
  searchParams: Promise<{ error?: string; health?: string; email?: string; archived?: string }>;
}

export default async function ApiConnectionsPage({ searchParams }: ApiConnectionsPageProps) {
  const { error: errorMarker, health, email, archived } = await searchParams;
  const error = await readFlashError(errorMarker);
  const { supabase, user } = await requireContentAdmin();
  const [{ data }, healthResult, alertsResult, targetsResult] = await Promise.all([
    supabase.from("api_connections").select("*").is("archived_at", null).order("display_name"),
    supabase.from("api_health_checks").select("*").order("checked_at", { ascending: false }).limit(100),
    supabase.from("api_health_alerts").select("*").order("created_at", { ascending: false }).limit(10),
    supabase.from("api_provider_targets").select("*").neq("state", "archived").order("priority"),
  ]);
  const connections = (data ?? []) as ApiConnection[];
  const checks = (healthResult.data ?? []) as ApiHealthCheck[];
  const alerts = (alertsResult.data ?? []) as ApiHealthAlert[];
  const targets = (targetsResult.data ?? []) as ApiProviderTarget[];
  const targetsByConnection = new Map<string, ApiProviderTarget[]>();
  for (const target of targets) targetsByConnection.set(target.connection_key, [...(targetsByConnection.get(target.connection_key) ?? []), target]);
  const latestByTarget = new Map<string, ApiHealthCheck>();
  for (const check of checks) {
    const targetKey = `${check.connection_key}:${check.provider_role}`;
    if (!latestByTarget.has(targetKey)) latestByTarget.set(targetKey, check);
  }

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
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/apis/new" className="inline-flex h-11 items-center gap-2 border border-border-custom px-4 text-[12px] text-foreground hover:border-accent-cyan/50"><Plus size={14} /> Add connection</Link>
          <form action={runProviderHealthChecks}>
            <input type="hidden" name="destination" value="/dashboard/apis" />
            <DashboardSubmitButton pendingLabel="Testing all..." className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-4 text-[12px] font-semibold text-background"><Play size={14} /> Test all</DashboardSubmitButton>
          </form>
          <form action={sendProviderTestEmail}>
            <input type="hidden" name="destination" value="/dashboard/apis" />
            <DashboardSubmitButton pendingLabel="Sending..." className="inline-flex h-11 items-center gap-2 border border-border-custom px-4 text-[12px] text-foreground hover:border-accent-cyan/50"><MailCheck size={14} /> Send test email</DashboardSubmitButton>
          </form>
        </div>
      </header>

      {error ? (
        <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] leading-5 text-red-200">{error}</p>
      ) : null}
      {health === "1" ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">All enabled API connections were checked with real provider examples.</p> : null}
      {email ? <p role="status" className={`mt-6 border px-4 py-3 text-[13px] ${email === "sent" ? "border-accent-green/30 bg-accent-green/8 text-green-300" : "border-accent-amber/30 bg-accent-amber/8 text-amber-200"}`}>Test email status: {email.replace("_", " ")}.</p> : null}
      {archived === "1" ? <p role="status" className="mt-6 border border-accent-amber/30 bg-accent-amber/8 px-4 py-3 text-[13px] text-amber-200">Connection archived. Its stable route is no longer available.</p> : null}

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
            const connectionTargets = targetsByConnection.get(connection.key) ?? [];
            const primaryTarget = connectionTargets.find((target) => target.priority === 1);
            const fallbackTargets = connectionTargets.filter((target) => target.priority > 1);
            const primary = primaryTarget ? checks.find((check) => check.provider_target_id === primaryTarget.id) : latestByTarget.get(`${connection.key}:primary`);
            const fallbackChecks = fallbackTargets.map((target) => checks.find((check) => check.provider_target_id === target.id));
            const workingFallbacks = fallbackChecks.filter((check) => check?.status === "working").length;
            return (
              <Link
                key={connection.key}
                href={`/dashboard/apis/${connection.key}`}
                className="group grid min-w-0 gap-3 border-b border-border-custom/40 py-5 transition-colors hover:bg-panel/35 focus-visible:bg-panel/35 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_90px_minmax(130px,auto)_18px] sm:items-center sm:px-3"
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
                <span className="flex flex-col items-start gap-1 font-mono text-[9px] uppercase tracking-[0.1em]">
                  <span className={primary?.status === "working" ? "text-green-300" : primary?.status === "down" ? "text-red-300" : "text-text-dim"}>Primary: {primary?.status === "working" ? "Working" : primary?.status === "down" ? "Down" : "Not tested"}</span>
                  {fallbackTargets.length ? <span className={workingFallbacks === fallbackTargets.length ? "text-green-300" : fallbackChecks.some((check) => check?.status === "down") ? "text-red-300" : "text-text-dim"}>Fallbacks: {workingFallbacks}/{fallbackTargets.length} working</span> : null}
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

      <section className="mt-12">
        <h2 className="text-[18px] font-semibold">Recent alerts</h2>
        <div className="mt-4 border-t border-border-custom/50">
          {alerts.length ? alerts.map((alert) => (
            <div key={alert.id} className="grid gap-2 border-b border-border-custom/40 py-4 text-[12px] sm:grid-cols-[minmax(0,1fr)_130px]">
              <p className="text-text-secondary">{alert.message}</p><span className="font-mono text-[10px] text-text-dim">Email: {alert.email_status.replace("_", " ")}</span>
            </div>
          )) : <p className="border-b border-border-custom/40 py-5 text-[12px] text-text-dim">No down or recovery transitions recorded.</p>}
        </div>
      </section>

      <section className="mt-10 flex items-start gap-3 border border-border-custom/60 px-4 py-5">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-green-300" />
        <p className="max-w-[760px] text-[12px] leading-5 text-text-secondary">Only dashboard admins can read or change this list. New request formats and API secrets still require a controlled function deployment.</p>
      </section>
    </DashboardShell>
  );
}
