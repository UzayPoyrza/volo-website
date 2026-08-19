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

export async function saveApiConnection(formData: FormData) {
  const key = value(formData, "key");
  if (!/^[a-z0-9]+(?:[_-][a-z0-9]+)*$/.test(key)) {
    await setFlashError("That API connection address is not valid.");
    redirect("/dashboard/apis?error=1");
  }
  const editorPath = `/dashboard/apis/${key}`;
  const { supabase } = await requireContentAdmin();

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
    const record = {
      provider_name: providerName,
      upstream_base_url: providerBaseUrl(value(formData, "upstream_base_url"), adapter),
      upstream_path: providerPath(value(formData, "upstream_path"), adapter),
      enabled: formData.get("enabled") === "on",
      timeout_ms: integerValue(formData, "timeout_ms", "Timeout", 1000, 15000),
      cache_ttl_seconds: integerValue(formData, "cache_ttl_seconds", "Cache duration", 0, 86400),
    };

    const { data, error } = await supabase
      .from("api_connections")
      .update(record)
      .eq("key", key)
      .select("key")
      .single();
    if (error || !data) throw new Error(error?.message ?? "The connection could not be saved.");
  } catch (error) {
    await editorError(key, error);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/apis");
  revalidatePath(editorPath);
  redirect(`${editorPath}?saved=1`);
}
