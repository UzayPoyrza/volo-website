import { notFound } from "next/navigation";
import { ApiConnectionEditor } from "@/components/api-connection-editor";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";
import type { ApiConnection, ApiConnectionChange, ApiConnectionVersion, ApiHealthCheck, ApiProviderTarget } from "@/lib/content/types";

interface ApiConnectionPageProps {
  params: Promise<{ key: string }>;
  searchParams: Promise<{ error?: string; tested?: "working" | "down"; applied?: string; restored?: string; health?: string; enabled?: "0" | "1" }>;
}

export const metadata = {
  title: "Edit API connection — Volo",
};

export default async function ApiConnectionPage({ params, searchParams }: ApiConnectionPageProps) {
  const { key } = await params;
  const { error: errorMarker, tested, applied, restored, enabled } = await searchParams;
  const error = await readFlashError(errorMarker);
  const { supabase, user } = await requireContentAdmin();
  const [connectionResult, changesResult, versionsResult, healthResult, targetsResult] = await Promise.all([
    supabase.from("api_connections").select("*").eq("key", key).maybeSingle(),
    supabase.from("api_connection_changes").select("*").eq("connection_key", key).order("changed_at", { ascending: false }).limit(8),
    supabase.from("api_connection_versions").select("*").eq("connection_key", key).order("changed_at", { ascending: false }).limit(8),
    supabase.from("api_health_checks").select("*").eq("connection_key", key).order("checked_at", { ascending: false }).limit(20),
    supabase.from("api_provider_targets").select("*").eq("connection_key", key).neq("state", "archived").order("priority"),
  ]);
  if (!connectionResult.data) notFound();

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="apis">
      <ApiConnectionEditor
        connection={connectionResult.data as ApiConnection}
        changes={(changesResult.data ?? []) as ApiConnectionChange[]}
        versions={(versionsResult.data ?? []) as ApiConnectionVersion[]}
        healthChecks={(healthResult.data ?? []) as ApiHealthCheck[]}
        providerTargets={(targetsResult.data ?? []) as ApiProviderTarget[]}
        error={error}
        tested={tested}
        applied={applied === "1"}
        restored={restored === "1"}
        enabledChanged={enabled}
      />
    </DashboardShell>
  );
}
