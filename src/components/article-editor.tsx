import Link from "next/link";
import { ArrowLeft, Eye } from "lucide-react";
import { saveArticle } from "@/app/dashboard/content-actions";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";
import { PublicationScheduleField } from "@/components/publication-schedule-field";
import type { NewsArticle } from "@/lib/content/types";

interface ArticleEditorProps {
  article?: NewsArticle;
  error?: string;
  saved?: boolean;
}

const fieldClass = "mt-2 min-h-12 w-full border border-border-custom bg-panel/60 px-4 py-3 text-[14px] leading-6 text-foreground outline-none transition-[border-color,box-shadow,background-color] placeholder:text-text-dim hover:border-text-dim focus:border-accent-cyan/70 focus:bg-panel focus:ring-3 focus:ring-accent-cyan/10";
const labelClass = "block text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary";

export function ArticleEditor({ article, error, saved }: ArticleEditorProps) {
  return (
    <div>
      <Link href="/dashboard#articles" className="inline-flex min-h-11 items-center gap-2 px-1 text-[12px] text-text-secondary transition-colors hover:text-foreground">
        <ArrowLeft size={14} /> Back to articles
      </Link>

      <div className="mt-8 border-b border-border-custom/50 pb-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-cyan">
          {article ? "Edit article" : "New article"}
        </p>
        <h1 className="mt-3 text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">
          {article?.title_en ?? "Untitled draft"}
        </h1>
        <p className="mt-4 max-w-2xl text-[13px] leading-6 text-text-secondary">
          Saving opens a private preview. Nothing changes in the app until you publish from that preview.
        </p>
      </div>

      {saved ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Saved successfully.</p> : null}
      {error ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">{error}</p> : null}

      <form action={saveArticle} className="mt-9">
        {article ? <input type="hidden" name="id" value={article.id} /> : null}

        <div className="max-w-4xl">
          <section className="space-y-6">
            <label className={labelClass}>Title
              <input className={fieldClass} name="title_en" maxLength={160} required defaultValue={article?.title_en ?? ""} placeholder="What pilots will see" />
            </label>
            <label className={labelClass}>Short summary
              <textarea className={`${fieldClass} min-h-24 resize-y`} name="excerpt_en" maxLength={320} defaultValue={article?.excerpt_en ?? ""} placeholder="One or two sentences for the article list" />
            </label>
            <label className={labelClass}>Article
              <textarea className={`${fieldClass} min-h-[360px] resize-y`} name="body_en" maxLength={50000} required defaultValue={article?.body_en ?? ""} placeholder="Write the full article here" />
            </label>
          </section>
        </div>

        <section className="mt-10 grid gap-6 border-y border-border-custom/50 py-7 md:grid-cols-2">
          <label className={labelClass}>Article address
            <div className="mt-2 flex min-h-12 border border-border-custom bg-panel/60 transition-[border-color,box-shadow,background-color] hover:border-text-dim focus-within:border-accent-cyan/70 focus-within:bg-panel focus-within:ring-3 focus-within:ring-accent-cyan/10">
              <span className="flex items-center border-r border-border-custom px-3 font-mono text-[11px] text-text-dim">/news/</span>
              <input className="min-w-0 flex-1 bg-transparent px-3 py-3 font-mono text-[12px] outline-none" name="slug" defaultValue={article?.slug ?? ""} placeholder="created-from-title" />
            </div>
          </label>
          <PublicationScheduleField initialValue={article?.scheduled_at} />
        </section>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <DashboardSubmitButton
            pendingLabel="Saving draft..."
            className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Eye size={14} /> Save and preview
          </DashboardSubmitButton>
        </div>
      </form>
    </div>
  );
}
