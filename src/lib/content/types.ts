export type ContentStatus = "draft" | "published" | "archived";

export interface NewsArticle {
  id: string;
  slug: string;
  title_en: string;
  title_tr: string | null;
  excerpt_en: string | null;
  excerpt_tr: string | null;
  body_en: string;
  body_tr: string | null;
  status: ContentStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppRelease {
  id: string;
  platform: "ios";
  latest_version: string;
  title_en: string;
  title_tr: string | null;
  message_en: string;
  message_tr: string | null;
  app_store_url: string;
  published_at: string | null;
  is_required: false;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export type ApiAdapterKey =
  | "aviation_weather_taf_v1"
  | "aviation_weather_station_v1"
  | "faa_notams_v1"
  | "iga_cdm_v1"
  | "flightaware_web_v1";

export interface ApiConnection {
  key: string;
  display_name: string;
  description: string;
  adapter_key: ApiAdapterKey;
  provider_name: string;
  upstream_base_url: string;
  upstream_path: string;
  http_method: "GET" | "POST";
  enabled: boolean;
  timeout_ms: number;
  cache_ttl_seconds: number;
  credential_secret_name: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiConnectionChange {
  id: number;
  connection_key: string;
  previous_value: Record<string, unknown>;
  new_value: Record<string, unknown>;
  changed_by: string | null;
  changed_at: string;
}

export function displayStatus(status: ContentStatus): "Draft" | "Published" | "Archived" {
  if (status === "draft") return "Draft";
  if (status === "archived") return "Archived";
  return "Published";
}

export function toDateTimeLocal(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
