import { DashboardShell } from "@/components/dashboard-shell";
import { ReleaseEditor } from "@/components/release-editor";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";

interface NewReleasePageProps {
  searchParams: Promise<{ error?: string }>;
}

export const metadata = {
  title: "New app update — Volo",
};

export default async function NewReleasePage({ searchParams }: NewReleasePageProps) {
  const { user } = await requireContentAdmin();
  const { error: errorMarker } = await searchParams;
  const error = await readFlashError(errorMarker);

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="updates">
      <ReleaseEditor error={error} />
    </DashboardShell>
  );
}
