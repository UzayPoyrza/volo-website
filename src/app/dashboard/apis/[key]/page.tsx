import { notFound } from "next/navigation";
import { ApiConnectionEditor } from "@/components/api-connection-editor";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";
import type { ApiConnection, ApiConnectionChange } from "@/lib/content/types";

interface ApiConnectionPageProps {
  params: Promise<{ key: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}

export const metadata = {
  title: "Edit API connection — Volo",
};

export default async function ApiConnectionPage({ params, searchParams }: ApiConnectionPageProps) {
  const { key } = await params;
  const { error: errorMarker, saved } = await searchParams;
  const error = await readFlashError(errorMarker);
  const { supabase, user } = await requireContentAdmin();
  const [connectionResult, changesResult] = await Promise.all([
    supabase.from("api_connections").select("*").eq("key", key).maybeSingle(),
    supabase.from("api_connection_changes").select("*").eq("connection_key", key).order("changed_at", { ascending: false }).limit(8),
  ]);
  if (!connectionResult.data) notFound();

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="apis">
      <ApiConnectionEditor
        connection={connectionResult.data as ApiConnection}
        changes={(changesResult.data ?? []) as ApiConnectionChange[]}
        error={error}
        saved={saved === "1"}
      />
    </DashboardShell>
  );
}
