import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ArrowLeft, Eye, Pencil, Send, Trash2 } from "lucide-react";
import { archiveArticle, deleteArticle, publishArticle } from "@/app/dashboard/content-actions";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";
import { ContentStatusBadge } from "@/components/content-status";
import { DashboardShell } from "@/components/dashboard-shell";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";
import { formatEasternDateTime } from "@/lib/content/time";
import type { NewsArticle } from "@/lib/content/types";

interface ArticlePreviewPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ archived?: string; error?: string; published?: string; saved?: string }>;
}

export const metadata = {
  title: "Article preview — Volo",
};

function publicationLabel(value: string | null) {
  if (!value) return "Immediately when published";
  return formatEasternDateTime(value);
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

      <div className="mt-10 grid gap-7 lg:grid-cols-2">
        {[
          { label: "Light", bg: "#e8edf2", card: "#f0f3f7", text: "#0f172a", dim: "#334155", border: "rgba(3,105,161,.3)" },
          { label: "Dark", bg: "#080c16", card: "rgba(15,23,41,.95)", text: "#e2e8f0", dim: "#94a3b8", border: "rgba(0,212,255,.2)" },
        ].map((theme) => (
          <div key={theme.label} className="mx-auto w-full max-w-[430px] min-w-0">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.15em] text-text-dim">{theme.label} app preview</p>
            <div className="overflow-hidden rounded-[34px] border-[8px] border-[#20252d] shadow-xl shadow-black/20" style={{ background: theme.bg, color: theme.text }}>
              <div className="flex h-14 items-center border-b px-5" style={{ borderColor: theme.border }}>
                <span className="text-[16px]">‹</span><strong className="mx-auto text-[15px]">News</strong><span className="w-2" />
              </div>
              <div className="p-4">
                <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                  <strong className="block text-[16px] leading-5">{article.title_en}</strong>
                  {article.excerpt_en ? <p className="mt-1 line-clamp-2 text-[13px] leading-[18px]" style={{ color: theme.dim }}>{article.excerpt_en}</p> : null}
                  <p className="mt-3 font-mono text-[10px]" style={{ color: theme.dim }}>{publicationLabel(article.scheduled_at)}</p>
                </div>
                <article className="mt-6 px-1 pb-7">
                  <p className="font-mono text-[10px] uppercase tracking-[.1em] text-[#00a9cf]">{publicationLabel(article.scheduled_at)}</p>
                  <h2 className="mt-3 text-[28px] font-semibold leading-[34px] tracking-[-.02em]">{article.title_en}</h2>
                  {article.excerpt_en ? <p className="mt-3 text-[16px] leading-6" style={{ color: theme.dim }}>{article.excerpt_en}</p> : null}
                  <div className="my-5 h-px" style={{ background: theme.border }} />
                  <div className="max-h-56 overflow-hidden whitespace-pre-wrap text-[16px] leading-[26px]">{article.body_en}</div>
                </article>
              </div>
            </div>
          </div>
        ))}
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
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {article.status === "published" ? (
            <form action={archiveArticle}>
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
          <form action={deleteArticle}>
            <input type="hidden" name="id" value={article.id} />
            <ConfirmSubmitButton
              confirmation={`Permanently delete "${article.title_en}"? This removes the draft and any published copy. It cannot be restored.`}
              pendingLabel="Deleting..."
              className="inline-flex min-h-11 items-center gap-2 border border-accent-red/30 px-3 text-[12px] text-red-200 transition-colors hover:bg-accent-red/10 disabled:opacity-50"
            >
              <Trash2 size={14} /> Delete permanently
            </ConfirmSubmitButton>
          </form>
        </div>
      </div>
    </DashboardShell>
  );
}
