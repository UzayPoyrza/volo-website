import { DashboardShell } from "@/components/dashboard-shell";
import { ReleaseEditor } from "@/components/release-editor";
import { requireContentAdmin } from "@/lib/content/auth";

interface NewReleasePageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function NewReleasePage({ searchParams }: NewReleasePageProps) {
  const { user } = await requireContentAdmin();
  const { error } = await searchParams;

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="updates">
      <ReleaseEditor error={error} />
    </DashboardShell>
  );
}
