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
  fallback_provider_name: string | null;
  fallback_upstream_base_url: string | null;
  fallback_upstream_path: string | null;
  fallback_timeout_ms: number | null;
  fallback_cache_ttl_seconds: number | null;
  draft_config: Record<string, unknown> | null;
  draft_test_hash: string | null;
  draft_tested_at: string | null;
  draft_test_status: "not_tested" | "working" | "down";
  archived_at: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiConnectionVersion {
  id: number;
  connection_key: string;
  config: Record<string, unknown>;
  event_type: "created" | "applied" | "restored" | "paused" | "resumed" | "archived";
  changed_by: string | null;
  changed_at: string;
}

export interface ApiProviderTarget {
  id: string;
  connection_key: string;
  provider_name: string;
  priority: number;
  adapter_key: ApiAdapterKey;
  upstream_base_url: string;
  upstream_path: string;
  http_method: "GET" | "POST";
  timeout_ms: number;
  cache_ttl_seconds: number;
  credential_secret_name: string | null;
  state: "draft" | "active" | "paused" | "archived";
  created_at: string;
  updated_at: string;
}

export interface ApiHealthCheck {
  id: number;
  connection_key: string;
  provider_target_id: string | null;
  provider_role: "primary" | "fallback";
  status: "working" | "down";
  http_status: number | null;
  latency_ms: number | null;
  output_valid: boolean;
  error_message: string | null;
  checked_at: string;
}

export interface ApiHealthAlert {
  id: number;
  connection_key: string;
  provider_target_id: string | null;
  provider_role: "primary" | "fallback";
  transition: "down" | "recovered";
  message: string;
  email_status: "pending" | "sent" | "failed" | "not_configured";
  email_error: string | null;
  created_at: string;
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
