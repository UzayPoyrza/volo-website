import { ArticleEditor } from "@/components/article-editor";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";

interface NewArticlePageProps {
  searchParams: Promise<{ error?: string }>;
}

export const metadata = {
  title: "New article — Volo",
};

export default async function NewArticlePage({ searchParams }: NewArticlePageProps) {
  const { user } = await requireContentAdmin();
  const { error: errorMarker } = await searchParams;
  const error = await readFlashError(errorMarker);

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="articles">
      <ArticleEditor error={error} />
    </DashboardShell>
  );
}
