import Link from "next/link";
import { ArrowLeft, Archive, Save, Send } from "lucide-react";
import { saveArticle } from "@/app/dashboard/content-actions";
import type { NewsArticle } from "@/lib/content/types";
import { toUtcDateTimeInput } from "@/lib/content/types";

interface ArticleEditorProps {
  article?: NewsArticle;
  error?: string;
  saved?: boolean;
}

const fieldClass = "mt-2 w-full border border-border-custom bg-panel/60 px-4 py-3 text-[14px] leading-6 text-foreground outline-none transition-colors placeholder:text-text-dim focus:border-accent-cyan/70";
const labelClass = "block text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary";

export function ArticleEditor({ article, error, saved }: ArticleEditorProps) {
  return (
    <div>
      <Link href="/dashboard#articles" className="inline-flex items-center gap-2 text-[12px] text-text-secondary transition-colors hover:text-foreground">
        <ArrowLeft size={14} /> Back to articles
      </Link>

      <div className="mt-8 border-b border-border-custom/50 pb-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-cyan">
          {article ? "Edit article" : "New article"}
        </p>
        <h1 className="mt-3 text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">
          {article?.title_en ?? "Untitled draft"}
        </h1>
      </div>

      {saved ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Saved successfully.</p> : null}
      {error ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">{error}</p> : null}

      <form action={saveArticle} className="mt-9">
        {article ? <input type="hidden" name="id" value={article.id} /> : null}

        <div className="grid gap-x-8 gap-y-7 xl:grid-cols-2">
          <section className="space-y-6">
            <div className="border-b border-border-custom/40 pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-dim">English · required</span>
            </div>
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

          <section className="space-y-6">
            <div className="border-b border-border-custom/40 pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-dim">Turkish · optional fallback to English</span>
            </div>
            <label className={labelClass}>Başlık
              <input className={fieldClass} name="title_tr" maxLength={160} defaultValue={article?.title_tr ?? ""} placeholder="Türkçe başlık" />
            </label>
            <label className={labelClass}>Kısa özet
              <textarea className={`${fieldClass} min-h-24 resize-y`} name="excerpt_tr" maxLength={320} defaultValue={article?.excerpt_tr ?? ""} placeholder="Liste için kısa açıklama" />
            </label>
            <label className={labelClass}>Makale
              <textarea className={`${fieldClass} min-h-[360px] resize-y`} name="body_tr" maxLength={50000} defaultValue={article?.body_tr ?? ""} placeholder="Türkçe içerik" />
            </label>
          </section>
        </div>

        <section className="mt-10 grid gap-6 border-y border-border-custom/50 py-7 md:grid-cols-2">
          <label className={labelClass}>Article address
            <div className="mt-2 flex border border-border-custom bg-panel/60 focus-within:border-accent-cyan/70">
              <span className="flex items-center border-r border-border-custom px-3 font-mono text-[11px] text-text-dim">/news/</span>
              <input className="min-w-0 flex-1 bg-transparent px-3 py-3 font-mono text-[12px] outline-none" name="slug" defaultValue={article?.slug ?? ""} placeholder="created-from-title" />
            </div>
          </label>
          <label className={labelClass}>Publication time (UTC)
            <input className={fieldClass} type="datetime-local" name="published_at" defaultValue={toUtcDateTimeInput(article?.published_at ?? null)} />
            <span className="mt-2 block normal-case tracking-normal text-[11px] leading-5 text-text-dim">Times are stored and shown in UTC. Leave empty to publish immediately when you choose Publish.</span>
          </label>
        </section>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button type="submit" name="intent" value="draft" className="inline-flex h-11 items-center gap-2 border border-border-custom px-5 text-[12px] font-semibold text-text-secondary transition-colors hover:border-text-secondary hover:text-foreground">
            <Save size={14} /> Save draft
          </button>
          <button type="submit" name="intent" value="publish" className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90">
            <Send size={14} /> {article?.status === "published" ? "Save published" : "Publish"}
          </button>
          {article ? (
            <button type="submit" name="intent" value="archive" className="ml-auto inline-flex h-11 items-center gap-2 px-3 text-[12px] text-text-dim transition-colors hover:text-red-300">
              <Archive size={14} /> Archive
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
