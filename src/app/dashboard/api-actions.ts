"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireContentAdmin } from "@/lib/content/auth";
import { setFlashError } from "@/lib/content/flash";
import type { ApiAdapterKey } from "@/lib/content/types";

const APPROVED_HOST_SUFFIXES: Record<ApiAdapterKey, string[]> = {
  aviation_weather_taf_v1: ["aviationweather.gov"],
  aviation_weather_station_v1: ["aviationweather.gov"],
  faa_notams_v1: ["notams.aim.faa.gov"],
  iga_cdm_v1: ["igairport.aero"],
  flightaware_web_v1: ["flightaware.com"],
};

function value(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

async function editorError(key: string, error: unknown): Promise<never> {
  const message = error instanceof Error ? error.message : "The API connection could not be saved.";
  await setFlashError(message);
  redirect(`/dashboard/apis/${encodeURIComponent(key)}?error=1`);
}

function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost"
    || host.endsWith(".localhost")
    || host.endsWith(".local")
    || host.endsWith(".internal")
    || host === "metadata.google.internal"
  ) return true;
  if (host.includes(":")) return true;
  if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return false;

  const parts = host.split(".").map(Number);
  if (parts.some((part) => part < 0 || part > 255)) return true;
  const [a, b] = parts;
  return a === 0
    || a === 10
    || a === 127
    || (a === 100 && b >= 64 && b <= 127)
    || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168)
    || a >= 224;
}

function providerBaseUrl(raw: string, adapter: ApiAdapterKey): string {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("Enter a valid provider address.");
  }
  if (parsed.protocol !== "https:") throw new Error("The provider address must use HTTPS.");
  if (parsed.username || parsed.password) throw new Error("The provider address cannot contain login details.");
  if (parsed.search || parsed.hash) throw new Error("Move query values out of the provider address.");
  if (parsed.pathname !== "/") throw new Error("Put the endpoint path in the separate path field.");
  if (isPrivateHost(parsed.hostname)) throw new Error("Private and local network addresses are blocked.");
  const host = parsed.hostname.toLowerCase();
  const approved = APPROVED_HOST_SUFFIXES[adapter].some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
  if (!approved) throw new Error("That provider host is not approved for this connection.");
  return parsed.origin;
}

function providerPath(raw: string, adapter: ApiAdapterKey): string {
  if (!raw.startsWith("/")) throw new Error("The provider path must start with /.");
  if (raw.includes("..") || raw.includes("://")) throw new Error("The provider path is not safe.");
  if (raw.length > 240) throw new Error("The provider path must be 240 characters or fewer.");
  if (!/^\/[A-Za-z0-9._~!$&'()*+,;=:@%/{}/-]*$/.test(raw)) {
    throw new Error("The provider path contains unsupported characters.");
  }

  const needsCallsign = adapter === "iga_cdm_v1" || adapter === "flightaware_web_v1";
  if (needsCallsign && !raw.includes("{callsign}")) {
    throw new Error("This connection path must contain {callsign}.");
  }
  if (!needsCallsign && raw.includes("{")) {
    throw new Error("This connection does not support path placeholders.");
  }
  return raw;
}

function integerValue(formData: FormData, name: string, label: string, min: number, max: number) {
  const raw = value(formData, name);
  if (!/^\d+$/.test(raw)) throw new Error(`${label} must be a whole number.`);
  const result = Number(raw);
  if (result < min || result > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return result;
}

export async function createApiConnection(formData: FormData) {
  const key = value(formData, "key");
  const { supabase, user } = await requireContentAdmin();
  try {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key)) throw new Error("Use lowercase words separated by hyphens for the Volo route.");
    const adapter = value(formData, "adapter_key") as ApiAdapterKey;
    if (!(adapter in APPROVED_HOST_SUFFIXES)) throw new Error("Choose a supported request format.");
    const providerName = value(formData, "provider_name");
    const displayName = value(formData, "display_name");
    const description = value(formData, "description");
    if (!providerName || !displayName || !description) throw new Error("Complete every required field.");
    const config = {
      provider_name: providerName,
      upstream_base_url: providerBaseUrl(value(formData, "upstream_base_url"), adapter),
      upstream_path: providerPath(value(formData, "upstream_path"), adapter),
      enabled: true,
      timeout_ms: integerValue(formData, "timeout_ms", "Timeout", 1000, 15000),
      cache_ttl_seconds: integerValue(formData, "cache_ttl_seconds", "Cache duration", 0, 86400),
      fallback_targets: [],
    };
    const { error } = await supabase.from("api_connections").insert({
      key,
      display_name: displayName,
      description,
      adapter_key: adapter,
      provider_name: config.provider_name,
      upstream_base_url: config.upstream_base_url,
      upstream_path: config.upstream_path,
      http_method: adapter === "faa_notams_v1" ? "POST" : "GET",
      enabled: false,
      timeout_ms: config.timeout_ms,
      cache_ttl_seconds: config.cache_ttl_seconds,
      updated_by: user.id,
    });
    if (error) throw new Error(error.code === "23505" ? "That Volo route already exists." : error.message);
    const { error: draftError } = await supabase.from("api_connections").update({ draft_config: config }).eq("key", key);
    if (draftError) throw new Error(draftError.message);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The API connection could not be created.";
    await setFlashError(message);
    redirect("/dashboard/apis/new?error=1");
  }
  revalidatePath("/dashboard/apis");
  redirect(`/dashboard/apis/${key}?restored=1`);
}

export async function testApiConnection(formData: FormData) {
  const key = value(formData, "key");
  if (!/^[a-z0-9]+(?:[_-][a-z0-9]+)*$/.test(key)) {
    await setFlashError("That API connection address is not valid.");
    redirect("/dashboard/apis?error=1");
  }
  const editorPath = `/dashboard/apis/${key}`;
  const { supabase } = await requireContentAdmin();
  let testedStatus: "working" | "down" = "down";

  try {
    const { data: existing, error: existingError } = await supabase
      .from("api_connections")
      .select("adapter_key")
      .eq("key", key)
      .single();
    if (existingError || !existing) throw new Error("This API connection no longer exists.");

    const providerName = value(formData, "provider_name");
    if (!providerName) throw new Error("Provider name is required.");
    if (providerName.length > 80) throw new Error("Provider name must be 80 characters or fewer.");

    const adapter = existing.adapter_key as ApiAdapterKey;
    const fallbackNames = formData.getAll("fallback_provider_name").map((item) => String(item).trim());
    const fallbackIds = formData.getAll("fallback_id").map((item) => String(item).trim());
    const fallbackAddresses = formData.getAll("fallback_upstream_base_url").map((item) => String(item).trim());
    const fallbackPaths = formData.getAll("fallback_upstream_path").map((item) => String(item).trim());
    const fallbackTimeouts = formData.getAll("fallback_timeout_ms").map((item) => String(item).trim());
    const fallbackCacheTtls = formData.getAll("fallback_cache_ttl_seconds").map((item) => String(item).trim());
    if (fallbackNames.length > 10) throw new Error("Use no more than 10 provider targets.");
    if (![fallbackIds, fallbackAddresses, fallbackPaths, fallbackTimeouts, fallbackCacheTtls].every((items) => items.length === fallbackNames.length)) {
      throw new Error("Complete every field for each fallback provider.");
    }
    const fallbackTargets = fallbackNames.map((providerName, index) => {
      if (!providerName) throw new Error(`Fallback ${index + 1} needs a provider name.`);
      const wholeNumber = (raw: string, label: string, min: number, max: number) => {
        if (!/^\d+$/.test(raw)) throw new Error(`${label} must be a whole number.`);
        const result = Number(raw);
        if (result < min || result > max) throw new Error(`${label} must be between ${min} and ${max}.`);
        return result;
      };
      return {
        id: fallbackIds[index] || null,
        provider_name: providerName,
        upstream_base_url: providerBaseUrl(fallbackAddresses[index], adapter),
        upstream_path: providerPath(fallbackPaths[index], adapter),
        timeout_ms: wholeNumber(fallbackTimeouts[index], `Fallback ${index + 1} timeout`, 1000, 15000),
        cache_ttl_seconds: wholeNumber(fallbackCacheTtls[index], `Fallback ${index + 1} cache duration`, 0, 86400),
      };
    });
    const record = {
      provider_name: providerName,
      upstream_base_url: providerBaseUrl(value(formData, "upstream_base_url"), adapter),
      upstream_path: providerPath(value(formData, "upstream_path"), adapter),
      enabled: formData.get("enabled") === "on",
      timeout_ms: integerValue(formData, "timeout_ms", "Timeout", 1000, 15000),
      cache_ttl_seconds: integerValue(formData, "cache_ttl_seconds", "Cache duration", 0, 86400),
      fallback_targets: fallbackTargets,
    };

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) throw new Error("Sign in again before testing this connection.");
    const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!projectUrl) throw new Error("The Volo backend address is missing.");
    const response = await fetch(`${projectUrl}/functions/v1/provider-proxy/v1/admin/test`, {
      method: "POST",
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ connectionKey: key, config: record }),
    });
    const result = await response.json().catch(() => null) as { status?: "working" | "down"; targets?: unknown[]; error?: string } | null;
    const status = result?.status === "working" ? "working" : "down";
    testedStatus = status;
    if (!response.ok && !result?.status) throw new Error(result?.error ?? "The provider test could not run.");
    revalidatePath(editorPath);
  } catch (error) {
    await editorError(key, error);
  }
  redirect(`${editorPath}?tested=${testedStatus}`);
}

export async function applyApiConnection(formData: FormData) {
  const key = value(formData, "key");
  const editorPath = `/dashboard/apis/${key}`;
  const { supabase } = await requireContentAdmin();
  const { error } = await supabase.rpc("apply_api_connection_draft_v1", { p_connection_key: key });
  if (error) await editorError(key, error);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/apis");
  revalidatePath(editorPath);
  redirect(`${editorPath}?applied=1`);
}

export async function setApiConnectionEnabled(formData: FormData) {
  const key = value(formData, "key");
  const enabled = value(formData, "enabled") === "true";
  const editorPath = `/dashboard/apis/${key}`;
  const { supabase } = await requireContentAdmin();
  const { error } = await supabase.rpc("set_api_connection_enabled_v1", {
    p_connection_key: key,
    p_enabled: enabled,
  });
  if (error) await editorError(key, error);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/apis");
  revalidatePath(editorPath);
  redirect(`${editorPath}?enabled=${enabled ? "1" : "0"}`);
}

export async function archiveApiConnection(formData: FormData) {
  const key = value(formData, "key");
  const { supabase } = await requireContentAdmin();
  const { error } = await supabase.rpc("archive_api_connection_v1", { p_connection_key: key });
  if (error) await editorError(key, error);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/apis");
  redirect("/dashboard/apis?archived=1");
}

export async function restoreApiConnectionVersion(formData: FormData) {
  const key = value(formData, "key");
  const versionId = Number(value(formData, "version_id"));
  const { supabase } = await requireContentAdmin();
  const { error } = await supabase.rpc("restore_api_connection_version_v1", {
    p_connection_key: key,
    p_version_id: versionId,
  });
  if (error) await editorError(key, error);
  revalidatePath(`/dashboard/apis/${key}`);
  redirect(`/dashboard/apis/${key}?restored=1`);
}

async function callMonitor(formData: FormData, sendTestEmail = false) {
  const destination = value(formData, "destination") || "/dashboard/apis";
  const connectionKey = value(formData, "connection_key");
  const { supabase } = await requireContentAdmin();
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!token || !projectUrl) {
    await setFlashError("Sign in again before running monitoring.");
    redirect(`${destination}?error=1`);
  }
  const response = await fetch(`${projectUrl}/functions/v1/provider-monitor`, {
    method: "POST",
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(sendTestEmail ? { sendTestEmail: true } : connectionKey ? { connectionKey } : {}),
  });
  const payload = await response.json().catch(() => null) as { error?: string; testEmail?: { status?: string } } | null;
  if (!response.ok) {
    await setFlashError(payload?.error ?? "Monitoring could not run.");
    redirect(`${destination}?error=1`);
  }
  revalidatePath("/dashboard/apis");
  revalidatePath(destination);
  redirect(`${destination}?${sendTestEmail ? `email=${payload?.testEmail?.status ?? "failed"}` : "health=1"}`);
}

export async function runProviderHealthChecks(formData: FormData) {
  await callMonitor(formData, false);
}

export async function sendProviderTestEmail(formData: FormData) {
  await callMonitor(formData, true);
}
