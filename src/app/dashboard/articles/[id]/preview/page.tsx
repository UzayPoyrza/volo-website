import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ArrowLeft, Eye, Pencil, Send } from "lucide-react";
import { archiveArticle, publishArticle } from "@/app/dashboard/content-actions";
import { ContentStatusBadge } from "@/components/content-status";
import { DashboardShell } from "@/components/dashboard-shell";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";
import type { NewsArticle } from "@/lib/content/types";

interface ArticlePreviewPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ archived?: string; error?: string; published?: string; saved?: string }>;
}

export const metadata = {
  title: "Article preview — Volo",
};

function publicationLabel(value: string | null) {
  if (!value) return "Immediately after approval";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value)) + " UTC";
}

export default async function ArticlePreviewPage({ params, searchParams }: ArticlePreviewPageProps) {
  const { id } = await params;
  const state = await searchParams;
  const error = await readFlashError(state.error);
  const { supabase, user } = await requireContentAdmin();
  const { data } = await supabase.from("news_articles").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const article = data as NewsArticle;

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="articles">
      <Link href="/dashboard#articles" className="inline-flex min-h-11 items-center gap-2 px-1 text-[12px] text-text-secondary transition-colors hover:text-foreground">
        <ArrowLeft size={14} /> Back to articles
      </Link>

      <header className="mt-8 flex flex-col gap-5 border-b border-border-custom/50 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-cyan">Private preview</p>
            <ContentStatusBadge status={article.status} />
          </div>
          <h1 className="mt-3 break-words text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.04em]">{article.title_en}</h1>
          <p className="mt-4 text-[12px] text-text-dim">Planned publication: {publicationLabel(article.scheduled_at)}</p>
        </div>
        <Link href={`/dashboard/articles/${article.id}`} className="inline-flex h-11 shrink-0 items-center gap-2 border border-border-custom px-4 text-[12px] text-text-secondary transition-colors hover:border-text-secondary hover:text-foreground">
          <Pencil size={13} /> Edit draft
        </Link>
      </header>

      {state.saved === "1" ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Draft saved. Review it below before publishing.</p> : null}
      {state.published === "1" ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Published snapshot updated successfully.</p> : null}
      {state.archived === "1" ? <p role="status" className="mt-6 border border-accent-amber/30 bg-accent-amber/8 px-4 py-3 text-[13px] text-amber-200">Article archived. The app will no longer receive it.</p> : null}
      {error ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">{error}</p> : null}

      <div className="mt-8 flex items-start gap-3 border border-accent-cyan/25 bg-accent-cyan/7 px-4 py-4">
        <Eye size={17} className="mt-0.5 shrink-0 text-accent-cyan" />
        <p className="text-[12px] leading-5 text-text-secondary">
          This preview uses the saved draft. The app keeps its previous published copy until you press Publish below.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-[760px] overflow-hidden rounded-[28px] border-[8px] border-[#20252d] bg-[#f5f6f8] text-[#111827] shadow-2xl shadow-black/25">
        <div className="flex items-center justify-between border-b border-black/8 bg-white px-6 py-4 text-[12px]">
          <span className="font-semibold">Volo News</span>
          <span className="text-[#6b7280]">Preview</span>
        </div>
        <article className="px-7 py-10 sm:px-12 sm:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3d6f87]">Latest from Volo</p>
          <h2 className="mt-4 text-[clamp(2rem,6vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.045em]">{article.title_en}</h2>
          {article.excerpt_en ? <p className="mt-6 text-[17px] leading-7 text-[#4b5563]">{article.excerpt_en}</p> : null}
          <div className="mt-9 border-t border-black/10 pt-8 whitespace-pre-wrap text-[15px] leading-7 text-[#27303f]">{article.body_en}</div>
        </article>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-border-custom/50 pt-7">
        <form action={publishArticle}>
          <input type="hidden" name="id" value={article.id} />
          <DashboardSubmitButton
            pendingLabel="Publishing article..."
            className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Send size={14} /> {article.status === "published" ? "Publish draft changes" : "Publish article"}
          </DashboardSubmitButton>
        </form>
        {article.status === "published" ? (
          <form action={archiveArticle} className="ml-auto">
            <input type="hidden" name="id" value={article.id} />
            <DashboardSubmitButton
              pendingLabel="Archiving..."
              confirmMessage="Archive this article? The app will stop receiving it."
              className="inline-flex h-11 items-center gap-2 px-3 text-[12px] text-text-dim transition-colors hover:text-red-300"
            >
              <Archive size={14} /> Archive
            </DashboardSubmitButton>
          </form>
        ) : null}
      </div>
    </DashboardShell>
  );
}
