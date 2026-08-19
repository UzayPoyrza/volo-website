import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { ReleaseEditor } from "@/components/release-editor";
import { requireContentAdmin } from "@/lib/content/auth";
import type { AppRelease } from "@/lib/content/types";

interface ReleasePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}

export default async function ReleasePage({ params, searchParams }: ReleasePageProps) {
  const { id } = await params;
  const { error, saved } = await searchParams;
  const { supabase, user } = await requireContentAdmin();
  const { data } = await supabase.from("app_releases").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="updates">
      <ReleaseEditor release={data as AppRelease} error={error} saved={saved === "1"} />
    </DashboardShell>
  );
}
