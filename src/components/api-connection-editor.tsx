import Link from "next/link";
import { ArrowLeft, Cable, Clock3, Save, ShieldCheck } from "lucide-react";
import { saveApiConnection } from "@/app/dashboard/api-actions";
import { CopyTextButton } from "@/components/copy-text-button";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";
import type { ApiConnection, ApiConnectionChange } from "@/lib/content/types";

interface ApiConnectionEditorProps {
  connection: ApiConnection;
  changes: ApiConnectionChange[];
  error?: string;
  saved?: boolean;
}

const fieldClass = "mt-2 min-h-12 w-full border border-border-custom bg-panel/60 px-4 py-3 text-[14px] leading-6 text-foreground outline-none transition-[border-color,box-shadow,background-color] placeholder:text-text-dim hover:border-text-dim focus:border-accent-cyan/70 focus:bg-panel focus:ring-3 focus:ring-accent-cyan/10";
const labelClass = "block text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary";

function readableDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(value));
}

function changedProvider(change: ApiConnectionChange): string {
  const provider = change.new_value.provider_name;
  return typeof provider === "string" ? provider : "Connection updated";
}

export function ApiConnectionEditor({ connection, changes, error, saved }: ApiConnectionEditorProps) {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://<project>.supabase.co";
  const voloEndpoint = `${projectUrl}/functions/v1/provider-proxy/v1/${connection.key}`;

  return (
    <div>
      <Link href="/dashboard/apis" className="inline-flex min-h-11 items-center gap-2 px-1 text-[12px] text-text-secondary transition-colors hover:text-foreground">
        <ArrowLeft size={14} /> Back to API connections
      </Link>

      <div className="mt-8 flex flex-col gap-5 border-b border-border-custom/50 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-cyan">
            Provider connection
          </p>
          <h1 className="mt-3 text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">
            {connection.display_name}
          </h1>
          <p className="mt-4 max-w-[670px] text-[14px] leading-6 text-text-secondary">
            {connection.description}
          </p>
        </div>
        <span className={`w-fit border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] ${
          connection.enabled
            ? "border-accent-green/30 bg-accent-green/8 text-green-300"
            : "border-accent-amber/30 bg-accent-amber/8 text-amber-200"
        }`}>
          {connection.enabled ? "Enabled" : "Paused"}
        </span>
      </div>

      <section className="mt-7 border-y border-accent-cyan/20 bg-accent-cyan/[0.035] px-4 py-5 sm:px-5">
        <div className="flex items-start gap-3">
          <Cable size={17} className="mt-0.5 shrink-0 text-accent-cyan" />
          <div className="min-w-0">
            <strong className="text-[13px] font-medium">The app address does not change</strong>
            <p className="mt-1 text-[12px] leading-5 text-text-secondary">
              Volo calls this address. The Edge Function reads the provider settings below before making the outside request.
            </p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap border-l border-accent-cyan/30 pl-3 font-mono text-[11px] text-accent-cyan">
                {voloEndpoint}
              </code>
              <CopyTextButton value={voloEndpoint} />
            </div>
          </div>
        </div>
      </section>

      {saved ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Connection saved.</p> : null}
      {error ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">{error}</p> : null}

      <form action={saveApiConnection} className="mt-9">
        <input type="hidden" name="key" value={connection.key} />

        <section>
          <div className="border-b border-border-custom/40 pb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-dim">Where the function connects</span>
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <label className={labelClass}>Provider name
              <input className={fieldClass} name="provider_name" required maxLength={80} defaultValue={connection.provider_name} />
            </label>
            <label className={labelClass}>Provider address
              <input
                className={fieldClass}
                name="upstream_base_url"
                type="url"
                required
                maxLength={240}
                pattern="https://.*"
                title="Use a public HTTPS address without a path."
                defaultValue={connection.upstream_base_url}
              />
              <span className="mt-2 block normal-case tracking-normal text-[11px] leading-5 text-text-dim">HTTPS only. Local and private network addresses are blocked.</span>
            </label>
            <label className={`${labelClass} xl:col-span-2`}>Endpoint path
              <input className={`${fieldClass} font-mono text-[12px]`} name="upstream_path" required maxLength={240} defaultValue={connection.upstream_path} />
              <span className="mt-2 block normal-case tracking-normal text-[11px] leading-5 text-text-dim">Callsign connections keep the {"{callsign}"} placeholder. Query values come from the function adapter.</span>
            </label>
          </div>
        </section>

        <section className="mt-11">
          <div className="border-b border-border-custom/40 pb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-dim">Request behaviour</span>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <label className={labelClass}>Timeout in milliseconds
              <input className={fieldClass} name="timeout_ms" type="number" required min={1000} max={15000} step={500} defaultValue={connection.timeout_ms} />
            </label>
            <label className={labelClass}>Cache duration in seconds
              <input className={fieldClass} name="cache_ttl_seconds" type="number" required min={0} max={86400} step={1} defaultValue={connection.cache_ttl_seconds} />
              <span className="mt-2 block normal-case tracking-normal text-[11px] leading-5 text-text-dim">Use 0 for live data that must never be cached.</span>
            </label>
          </div>

          <label className="mt-7 flex min-h-16 cursor-pointer items-start gap-4 border-y border-border-custom/50 py-5 transition-colors hover:bg-panel/35">
            <input name="enabled" type="checkbox" defaultChecked={connection.enabled} className="mt-0.5 h-5 w-5 shrink-0 accent-cyan-400" />
            <span>
              <strong className="block text-[13px] font-medium">Connection enabled</strong>
              <span className="mt-1 block text-[12px] leading-5 text-text-secondary">Turning this off makes the Volo endpoint return a temporary-unavailable response.</span>
            </span>
          </label>
        </section>

        <section className="mt-11 border border-border-custom/70 bg-panel/35 px-4 py-5 sm:px-5">
          <div className="flex items-start gap-3">
            <ShieldCheck size={17} className="mt-0.5 shrink-0 text-green-300" />
            <div>
              <strong className="text-[13px] font-medium">Protected function settings</strong>
              <p className="mt-1 text-[12px] leading-5 text-text-secondary">Changing the request format requires a function deployment. Secret values remain in Supabase Secrets and never appear here.</p>
              <dl className="mt-4 grid gap-x-8 gap-y-3 text-[11px] sm:grid-cols-3">
                <div><dt className="text-text-dim">Adapter</dt><dd className="mt-1 break-all font-mono text-foreground">{connection.adapter_key}</dd></div>
                <div><dt className="text-text-dim">Provider method</dt><dd className="mt-1 font-mono text-foreground">{connection.http_method}</dd></div>
                <div><dt className="text-text-dim">Credential</dt><dd className="mt-1 font-mono text-foreground">{connection.credential_secret_name ?? "No secret required"}</dd></div>
              </dl>
            </div>
          </div>
        </section>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <DashboardSubmitButton
            pendingLabel="Saving connection..."
            className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Save size={14} /> Save connection
          </DashboardSubmitButton>
          <span className="text-[11px] leading-5 text-text-dim">Saved changes apply to the next provider request.</span>
        </div>
      </form>

      <section className="mt-14 border-t border-border-custom/50 pt-8">
        <div className="flex items-center gap-2 text-text-secondary">
          <Clock3 size={14} />
          <h2 className="text-[13px] font-medium">Recent changes</h2>
        </div>
        <div className="mt-4 border-t border-border-custom/40">
          {changes.length ? changes.map((change) => (
            <div key={change.id} className="grid gap-1 border-b border-border-custom/40 py-4 text-[12px] sm:grid-cols-[minmax(0,1fr)_180px] sm:items-center">
              <span className="truncate text-text-secondary">{changedProvider(change)}</span>
              <time className="font-mono text-[10px] text-text-dim">{readableDate(change.changed_at)} UTC</time>
            </div>
          )) : (
            <p className="border-b border-border-custom/40 py-5 text-[12px] text-text-dim">No changes recorded yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
