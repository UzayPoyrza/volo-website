export type ContentStatus = "draft" | "published" | "archived";

export interface NewsArticle {
  id: string;
  slug: string;
  title_en: string;
  excerpt_en: string | null;
  body_en: string;
  scheduled_at: string | null;
  status: ContentStatus;
  published_at: string | null;
  published_slug: string | null;
  published_title: string | null;
  published_excerpt: string | null;
  published_body: string | null;
  published_updated_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppRelease {
  id: string;
  platform: "ios";
  latest_version: string;
  title_en: string;
  message_en: string;
  app_store_url: string;
  scheduled_at: string | null;
  published_at: string | null;
  published_latest_version: string | null;
  published_title: string | null;
  published_message: string | null;
  published_app_store_url: string | null;
  published_updated_at: string | null;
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

export function toUtcDateTimeInput(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return date.toISOString().slice(0, 16);
}
