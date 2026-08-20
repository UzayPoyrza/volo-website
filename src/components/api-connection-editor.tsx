import Link from "next/link";
import { Archive, ArrowLeft, Cable, Clock3, Pause, Play, RotateCcw, ShieldCheck } from "lucide-react";
import { applyApiConnection, archiveApiConnection, restoreApiConnectionVersion, runProviderHealthChecks, setApiConnectionEnabled, testApiConnection } from "@/app/dashboard/api-actions";
import { CopyTextButton } from "@/components/copy-text-button";
import { ApiFallbackFields } from "@/components/api-fallback-fields";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";
import { ApiProposalForm, ApplyTestedButton } from "@/components/api-proposal-form";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";
import type { ApiConnection, ApiConnectionChange, ApiConnectionVersion, ApiHealthCheck, ApiProviderTarget } from "@/lib/content/types";

interface ApiConnectionEditorProps {
  connection: ApiConnection;
  changes: ApiConnectionChange[];
  versions: ApiConnectionVersion[];
  healthChecks: ApiHealthCheck[];
  providerTargets: ApiProviderTarget[];
  error?: string;
  tested?: "working" | "down";
  applied?: boolean;
  restored?: boolean;
  enabledChanged?: "0" | "1";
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

export function ApiConnectionEditor({ connection, changes, versions, healthChecks, providerTargets, error, tested, applied, restored, enabledChanged }: ApiConnectionEditorProps) {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://<project>.supabase.co";
  const voloEndpoint = `${projectUrl}/functions/v1/provider-proxy/v1/${connection.key}`;
  const draft = connection.draft_config ?? {};
  const proposed = <T,>(key: string, live: T): T => (key in draft ? draft[key] as T : live);
  const activeTargets = providerTargets.filter((target) => target.state === "active").sort((left, right) => left.priority - right.priority);
  const draftFallbackValues = Array.isArray(draft.fallback_targets) ? draft.fallback_targets as Array<Record<string, unknown>> : null;
  const fallbackFields = draftFallbackValues
    ? draftFallbackValues.map((target) => ({
      id: typeof target.id === "string" ? target.id : null,
      providerName: String(target.provider_name ?? ""),
      baseUrl: String(target.upstream_base_url ?? ""),
      path: String(target.upstream_path ?? ""),
      timeout: Number(target.timeout_ms ?? connection.timeout_ms),
      cacheTtl: Number(target.cache_ttl_seconds ?? connection.cache_ttl_seconds),
    }))
    : activeTargets.filter((target) => target.priority > 1).map((target) => ({
      id: target.id,
      providerName: target.provider_name,
      baseUrl: target.upstream_base_url,
      path: target.upstream_path,
      timeout: target.timeout_ms,
      cacheTtl: target.cache_ttl_seconds,
    }));
  const healthForTarget = (target: ApiProviderTarget) => healthChecks.filter((check) =>
    check.provider_target_id ? check.provider_target_id === target.id : check.provider_role === (target.priority === 1 ? "primary" : "fallback")
  );
  const healthCard = (label: string, provider: string, checks: ApiHealthCheck[]) => {
    const latest = checks[0];
    const lastSuccess = checks.find((check) => check.status === "working");
    return (
      <div className="min-w-0 border border-border-custom/60 bg-panel/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-[12px] font-medium">{label} · {provider}</strong>
          <span className={`font-mono text-[9px] uppercase tracking-[0.12em] ${latest?.status === "working" ? "text-green-300" : latest?.status === "down" ? "text-red-300" : "text-text-dim"}`}>{latest?.status === "working" ? "Working" : latest?.status === "down" ? "Down" : "Not tested"}</span>
        </div>
        {latest ? <dl className="mt-3 grid gap-2 text-[10px] text-text-dim sm:grid-cols-2">
          <div><dt>Last check</dt><dd className="mt-1 font-mono text-text-secondary">{readableDate(latest.checked_at)} UTC</dd></div>
          <div><dt>Latency</dt><dd className="mt-1 font-mono text-text-secondary">{latest.latency_ms === null ? "—" : `${latest.latency_ms} ms`}</dd></div>
          <div><dt>Last success</dt><dd className="mt-1 font-mono text-text-secondary">{lastSuccess ? `${readableDate(lastSuccess.checked_at)} UTC` : "None recorded"}</dd></div>
          <div><dt>Output</dt><dd className="mt-1 font-mono text-text-secondary">{latest.output_valid ? "Recognized" : "Invalid"}</dd></div>
        </dl> : null}
        {latest?.error_message ? <p className="mt-3 break-words text-[10px] leading-4 text-red-200">{latest.error_message}</p> : null}
      </div>
    );
  };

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
        <div className="flex flex-wrap items-center gap-3">
          <span className={`w-fit border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] ${
            connection.enabled
              ? "border-accent-green/30 bg-accent-green/8 text-green-300"
              : "border-accent-amber/30 bg-accent-amber/8 text-amber-200"
          }`}>
            {connection.enabled ? "Enabled" : "Paused"}
          </span>
          <form action={setApiConnectionEnabled}>
            <input type="hidden" name="key" value={connection.key} />
            <input type="hidden" name="enabled" value={connection.enabled ? "false" : "true"} />
            <DashboardSubmitButton pendingLabel={connection.enabled ? "Pausing..." : "Resuming..."} className="inline-flex min-h-11 items-center gap-2 border border-border-custom px-3 text-[11px] text-text-secondary hover:border-accent-cyan/50 hover:text-foreground">
              {connection.enabled ? <><Pause size={13} /> Pause now</> : <><Play size={13} /> Resume now</>}
            </DashboardSubmitButton>
          </form>
        </div>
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

      {tested === "working" ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Real provider test passed. These exact proposed settings can now be applied live.</p> : null}
      {tested === "down" ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">The provider test failed or returned an invalid response. Live settings were not changed.</p> : null}
      {applied ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Tested settings are now live.</p> : null}
      {restored ? <p role="status" className="mt-6 border border-accent-amber/30 bg-accent-amber/8 px-4 py-3 text-[13px] text-amber-200">Previous settings were copied into the proposal. Test them before applying.</p> : null}
      {enabledChanged === "0" ? <p role="status" className="mt-6 border border-accent-amber/30 bg-accent-amber/8 px-4 py-3 text-[13px] text-amber-200">Connection paused immediately. The stable route now returns temporarily unavailable.</p> : null}
      {enabledChanged === "1" ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Connection resumed using its existing live settings.</p> : null}
      {error ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">{error}</p> : null}

      <section className="mt-8 border-y border-border-custom/50 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><strong className="text-[13px] font-medium">Automated health</strong><p className="mt-1 text-[12px] text-text-secondary">Primary and fallback are tracked separately.</p></div>
          <form action={runProviderHealthChecks}>
            <input type="hidden" name="connection_key" value={connection.key} />
            <input type="hidden" name="destination" value={`/dashboard/apis/${connection.key}`} />
            <DashboardSubmitButton pendingLabel="Testing..." className="inline-flex h-11 items-center gap-2 border border-border-custom px-4 text-[12px] text-foreground hover:border-accent-cyan/50"><Play size={14} /> Check now</DashboardSubmitButton>
          </form>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {activeTargets.map((target) => <div key={target.id}>{healthCard(target.priority === 1 ? "Primary" : `Fallback #${target.priority - 1}`, target.provider_name, healthForTarget(target))}</div>)}
          {!activeTargets.length ? healthCard("Primary", connection.provider_name, healthChecks.filter((check) => check.provider_role === "primary")) : null}
        </div>
      </section>

      <ApiProposalForm action={testApiConnection} className="mt-9">
        <input type="hidden" name="key" value={connection.key} />
        <input type="hidden" name="enabled" value={proposed("enabled", connection.enabled) ? "on" : ""} />

        <section>
          <div className="border-b border-border-custom/40 pb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-dim">Where the function connects</span>
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <label className={labelClass}>Provider name
              <input className={fieldClass} name="provider_name" required maxLength={80} defaultValue={proposed("provider_name", connection.provider_name)} />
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
                defaultValue={proposed("upstream_base_url", connection.upstream_base_url)}
              />
              <span className="mt-2 block normal-case tracking-normal text-[11px] leading-5 text-text-dim">HTTPS only. Local and private network addresses are blocked.</span>
            </label>
            <label className={`${labelClass} xl:col-span-2`}>Endpoint path
              <input className={`${fieldClass} font-mono text-[12px]`} name="upstream_path" required maxLength={240} defaultValue={proposed("upstream_path", connection.upstream_path)} />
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
              <input className={fieldClass} name="timeout_ms" type="number" required min={1000} max={15000} step={500} defaultValue={proposed("timeout_ms", connection.timeout_ms)} />
            </label>
            <label className={labelClass}>Cache duration in seconds
              <input className={fieldClass} name="cache_ttl_seconds" type="number" required min={0} max={86400} step={1} defaultValue={proposed("cache_ttl_seconds", connection.cache_ttl_seconds)} />
              <span className="mt-2 block normal-case tracking-normal text-[11px] leading-5 text-text-dim">Use 0 for live data that must never be cached.</span>
            </label>
          </div>

          <p className="mt-7 border-y border-border-custom/50 py-5 text-[12px] leading-5 text-text-secondary">
            Pausing is an immediate operational action and does not require a provider test. Use the Pause now control at the top of this page.
          </p>
        </section>

        <ApiFallbackFields
          targets={fallbackFields}
          defaultTimeout={connection.timeout_ms}
          defaultCacheTtl={connection.cache_ttl_seconds}
        />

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
            pendingLabel="Testing proposed settings..."
            className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Play size={14} /> Test proposed settings
          </DashboardSubmitButton>
          <span className="text-[11px] leading-5 text-text-dim">This uses real examples and does not change the live route.</span>
        </div>
      </ApiProposalForm>

      <section className="mt-7 flex flex-col gap-4 border border-border-custom/70 bg-panel/35 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <strong className="text-[13px] font-medium">Apply to live requests</strong>
          <p className="mt-1 text-[12px] text-text-secondary">Only the exact proposal that passed within the last 30 minutes can be applied.</p>
        </div>
        <form action={applyApiConnection}>
          <input type="hidden" name="key" value={connection.key} />
          <ApplyTestedButton initiallyAllowed={connection.draft_test_status === "working"} />
        </form>
      </section>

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

      <section className="mt-12 border-t border-border-custom/50 pt-8">
        <div className="flex items-center gap-2 text-text-secondary"><RotateCcw size={14} /><h2 className="text-[13px] font-medium">Restorable versions</h2></div>
        <p className="mt-2 text-[11px] text-text-dim">Restore copies an older version into the proposal. It still has to pass Test before Apply live.</p>
        <div className="mt-4 border-t border-border-custom/40">
          {versions.slice(0, 8).map((version) => (
            <div key={version.id} className="flex min-h-14 items-center justify-between gap-4 border-b border-border-custom/40 py-3">
              <div className="min-w-0"><span className="block text-[12px] capitalize text-text-secondary">{version.event_type}</span><time className="font-mono text-[10px] text-text-dim">{readableDate(version.changed_at)} UTC</time></div>
              <form action={restoreApiConnectionVersion}>
                <input type="hidden" name="key" value={connection.key} /><input type="hidden" name="version_id" value={version.id} />
                <DashboardSubmitButton pendingLabel="Restoring..." className="min-h-11 px-3 text-[11px] text-text-secondary hover:text-accent-cyan">Restore</DashboardSubmitButton>
              </form>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 border-t border-accent-red/25 pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[13px] font-medium text-red-200">Archive connection</h2>
            <p className="mt-1 text-[11px] leading-5 text-text-dim">Removes this route from the dashboard and makes it unavailable. History is preserved.</p>
          </div>
          <form action={archiveApiConnection}>
            <input type="hidden" name="key" value={connection.key} />
            <ConfirmSubmitButton
              confirmation={`Archive ${connection.display_name}? The Volo route will become unavailable.`}
              pendingLabel="Archiving..."
              className="inline-flex min-h-11 items-center gap-2 border border-accent-red/35 px-4 text-[11px] text-red-200 hover:bg-accent-red/10"
            >
              <Archive size={13} /> Archive
            </ConfirmSubmitButton>
          </form>
        </div>
      </section>
    </div>
  );
}
