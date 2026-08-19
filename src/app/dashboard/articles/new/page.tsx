import { ArticleEditor } from "@/components/article-editor";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireContentAdmin } from "@/lib/content/auth";

interface NewArticlePageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function NewArticlePage({ searchParams }: NewArticlePageProps) {
  const { user } = await requireContentAdmin();
  const { error } = await searchParams;

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="articles">
      <ArticleEditor error={error} />
    </DashboardShell>
  );
}
