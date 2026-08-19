import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/article-editor";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireContentAdmin } from "@/lib/content/auth";
import type { NewsArticle } from "@/lib/content/types";

interface ArticlePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}

export default async function ArticlePage({ params, searchParams }: ArticlePageProps) {
  const { id } = await params;
  const { error, saved } = await searchParams;
  const { supabase, user } = await requireContentAdmin();
  const { data } = await supabase.from("news_articles").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="articles">
      <ArticleEditor article={data as NewsArticle} error={error} saved={saved === "1"} />
    </DashboardShell>
  );
}
