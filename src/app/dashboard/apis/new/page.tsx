import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { createApiConnection } from "@/app/dashboard/api-actions";
import { DashboardShell } from "@/components/dashboard-shell";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";

const fieldClass = "mt-2 min-h-12 w-full border border-border-custom bg-panel/60 px-4 py-3 text-[14px] text-foreground outline-none hover:border-text-dim focus:border-accent-cyan/70 focus:ring-3 focus:ring-accent-cyan/10";
const labelClass = "block text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary";

export default async function NewApiConnectionPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const marker = await searchParams;
  const error = await readFlashError(marker.error);
  const { user } = await requireContentAdmin();
  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="apis">
      <Link href="/dashboard/apis" className="inline-flex min-h-11 items-center gap-2 text-[12px] text-text-secondary hover:text-foreground"><ArrowLeft size={14} /> Back to API connections</Link>
      <header className="mt-8 border-b border-border-custom/50 pb-7">
        <p className="font-mono text-[10px] uppercase tracking-[.2em] text-accent-cyan">New stable route</p>
        <h1 className="mt-3 text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-[-.04em]">Add API connection</h1>
        <p className="mt-4 max-w-2xl text-[13px] leading-6 text-text-secondary">Choose an existing Volo request format. A completely new response format still needs an Edge Function adapter deployment.</p>
      </header>
      {error ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">{error}</p> : null}
      <form action={createApiConnection} className="mt-9 max-w-4xl space-y-7">
        <div className="grid gap-6 md:grid-cols-2">
          <label className={labelClass}>Display name<input name="display_name" required maxLength={80} className={fieldClass} /></label>
          <label className={labelClass}>Volo route<input name="key" required maxLength={80} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="new-data" className={`${fieldClass} font-mono`} /></label>
          <label className={`${labelClass} md:col-span-2`}>What the app uses it for<input name="description" required maxLength={240} className={fieldClass} /></label>
          <label className={`${labelClass} md:col-span-2`}>Request and response format
            <select name="adapter_key" required className={fieldClass} defaultValue="">
              <option value="" disabled>Choose format</option>
              <option value="aviation_weather_taf_v1">Aviation Weather · TAF text</option>
              <option value="aviation_weather_station_v1">Aviation Weather · station JSON</option>
              <option value="faa_notams_v1">FAA · NOTAM JSON</option>
              <option value="iga_cdm_v1">IGA · departure JSON</option>
              <option value="flightaware_web_v1">FlightAware · flight page</option>
            </select>
          </label>
          <label className={labelClass}>Provider name<input name="provider_name" required maxLength={80} className={fieldClass} /></label>
          <label className={labelClass}>Provider address<input name="upstream_base_url" type="url" required placeholder="https://provider.example" className={fieldClass} /></label>
          <label className={`${labelClass} md:col-span-2`}>Endpoint path<input name="upstream_path" required placeholder="/api/path" className={`${fieldClass} font-mono`} /></label>
          <label className={labelClass}>Timeout (milliseconds)<input name="timeout_ms" type="number" min={1000} max={15000} step={500} defaultValue={8000} required className={fieldClass} /></label>
          <label className={labelClass}>Cache duration (seconds)<input name="cache_ttl_seconds" type="number" min={0} max={86400} defaultValue={0} required className={fieldClass} /></label>
        </div>
        <div className="border-t border-border-custom/50 pt-6">
          <DashboardSubmitButton pendingLabel="Creating proposal..." className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-5 text-[12px] font-semibold text-background"><Plus size={14} /> Create proposal</DashboardSubmitButton>
          <p className="mt-3 text-[11px] text-text-dim">The route starts paused. Test the proposal, then Apply live.</p>
        </div>
      </form>
    </DashboardShell>
  );
}
