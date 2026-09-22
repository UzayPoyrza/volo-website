import Link from "next/link";
import { ArrowRight, BookOpenText, Cable, Plus, RefreshCw } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ContentStatusBadge } from "@/components/content-status";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";
import { formatEasternDateTime } from "@/lib/content/time";
import type { ApiConnection, AppRelease, NewsArticle } from "@/lib/content/types";
import { DashboardToast } from "@/components/dashboard-toast";

export const metadata = {
  title: "Publishing dashboard — Volo",
  robots: { index: false, follow: false },
};

function readableDate(value: string | null) {
  if (!value) return "Not scheduled";
  return formatEasternDateTime(value);
}

interface DashboardPageProps {
  searchParams: Promise<{ deleted?: string; error?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const state = await searchParams;
  const deletionError = await readFlashError(state.error);
  const { supabase, user } = await requireContentAdmin();
  const [articlesResult, releasesResult, connectionsResult] = await Promise.all([
    supabase.from("news_articles").select("*").order("updated_at", { ascending: false }),
    supabase.from("app_releases").select("*").order("updated_at", { ascending: false }),
    supabase.from("api_connections").select("*").order("display_name"),
  ]);

  const articles = (articlesResult.data ?? []) as NewsArticle[];
  const releases = (releasesResult.data ?? []) as AppRelease[];
  const connections = (connectionsResult.data ?? []) as ApiConnection[];
  const publishedArticles = articles.filter((article) => article.status === "published").length;
  const enabledConnections = connections.filter((connection) => connection.enabled).length;

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="overview">
      {deletionError ? <DashboardToast kind="error" message={deletionError} /> : null}
      {state.deleted === "article" ? <DashboardToast kind="success" message="The article is no longer in the database or the app's News response." /> : null}
      {state.deleted === "update" ? <DashboardToast kind="success" message="The app update is no longer in the database or the update response." /> : null}

      <header className="flex flex-col gap-6 border-b border-border-custom/50 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent-cyan">
            Content control
          </p>
          <h1 className="mt-3 text-[clamp(2rem,5vw,3.7rem)] font-semibold leading-none tracking-[-0.045em]">
            Publishing board
          </h1>
          <p className="mt-4 max-w-[620px] text-[14px] leading-6 text-text-secondary">
            Draft, schedule, publish, and archive the content Volo reads from Supabase.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-text-dim">
          <span><b className="mr-1 text-foreground">{publishedArticles}</b> published articles</span>
          <span><b className="mr-1 text-foreground">{releases.length}</b> releases</span>
          <span><b className="mr-1 text-foreground">{enabledConnections}</b> APIs enabled</span>
        </div>
      </header>

      <section id="articles" className="scroll-mt-6 pt-12">
        <div className="mb-6 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-accent-cyan">
              <BookOpenText size={16} />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">Newsletter</span>
            </div>
            <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.025em]">Articles</h2>
          </div>
          <Link
            href="/dashboard/articles/new"
            className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-4 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Plus size={14} /> New article
          </Link>
        </div>

        <div className="border-t border-border-custom/60">
          {articles.length ? articles.map((article) => (
            <Link
              key={article.id}
              href={`/dashboard/articles/${article.id}/preview`}
              className="group grid gap-3 border-b border-border-custom/40 py-5 transition-colors hover:bg-panel/35 focus-visible:bg-panel/35 sm:grid-cols-[minmax(0,1fr)_140px_170px_18px] sm:items-center sm:px-3"
            >
              <div className="min-w-0">
                <strong className="block truncate text-[15px] font-medium group-hover:text-accent-cyan">
                  {article.title_en}
                </strong>
              </div>
              <ContentStatusBadge status={article.status} />
              <span className="text-[11px] text-text-dim">{readableDate(article.status === "published" ? article.published_at : article.scheduled_at)}</span>
              <ArrowRight size={14} className="hidden text-text-dim transition-transform group-hover:translate-x-1 group-hover:text-accent-cyan sm:block" />
            </Link>
          )) : (
            <div className="border-b border-border-custom/40 py-12">
              <p className="text-[14px] text-text-secondary">No articles yet.</p>
              <p className="mt-2 text-[12px] text-text-dim">Create the first draft; nothing reaches the app until you publish it.</p>
            </div>
          )}
        </div>
      </section>

      <section id="updates" className="scroll-mt-6 pt-16">
        <div className="mb-6 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-accent-cyan">
              <RefreshCw size={16} />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">iOS metadata</span>
            </div>
            <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.025em]">Update availability</h2>
          </div>
          <Link
            href="/dashboard/updates/new"
            className="inline-flex h-11 items-center gap-2 border border-accent-cyan/40 bg-accent-cyan/8 px-4 text-[12px] font-semibold text-accent-cyan transition-colors hover:bg-accent-cyan/14"
          >
            <Plus size={14} /> Add version
          </Link>
        </div>

        <div className="border-t border-border-custom/60">
          {releases.length ? releases.map((release) => (
            <Link
              key={release.id}
              href={`/dashboard/updates/${release.id}/preview`}
              className="group grid gap-3 border-b border-border-custom/40 py-5 transition-colors hover:bg-panel/35 focus-visible:bg-panel/35 sm:grid-cols-[90px_minmax(0,1fr)_140px_170px_18px] sm:items-center sm:px-3"
            >
              <span className="font-mono text-[13px] font-semibold text-foreground">v{release.latest_version}</span>
              <strong className="block truncate text-[14px] font-medium group-hover:text-accent-cyan">Volo v{release.latest_version} is ready</strong>
              <ContentStatusBadge status={release.status} />
              <span className="text-[11px] text-text-dim">{readableDate(release.status === "published" ? release.published_at : release.scheduled_at)}</span>
              <ArrowRight size={14} className="hidden text-text-dim transition-transform group-hover:translate-x-1 group-hover:text-accent-cyan sm:block" />
            </Link>
          )) : (
            <div className="border-b border-border-custom/40 py-12">
              <p className="text-[14px] text-text-secondary">No update metadata yet.</p>
              <p className="mt-2 text-[12px] text-text-dim">Add a draft only after verifying the App Store version.</p>
            </div>
          )}
        </div>

        <p className="mt-5 max-w-[700px] text-[12px] leading-5 text-text-dim">
          Update notices are optional-only. Publishing here cannot block app startup or force a pilot to update.
        </p>
      </section>

      <section id="apis" className="scroll-mt-6 pt-16">
        <div className="mb-6 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-accent-cyan">
              <Cable size={16} />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">Server routing</span>
            </div>
            <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.025em]">API connections</h2>
          </div>
          <Link
            href="/dashboard/apis"
            className="inline-flex h-11 items-center gap-2 border border-accent-cyan/40 bg-accent-cyan/8 px-4 text-[12px] font-semibold text-accent-cyan transition-colors hover:bg-accent-cyan/14"
          >
            Manage connections <ArrowRight size={14} />
          </Link>
        </div>

        <div className="border-t border-border-custom/60">
          {connections.length ? connections.map((connection) => (
            <Link
              key={connection.key}
              href={`/dashboard/apis/${connection.key}`}
              className="group grid min-w-0 gap-3 border-b border-border-custom/40 py-5 transition-colors hover:bg-panel/35 focus-visible:bg-panel/35 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_110px_18px] sm:items-center sm:px-3"
            >
              <div className="min-w-0">
                <strong className="block truncate text-[14px] font-medium group-hover:text-accent-cyan">{connection.display_name}</strong>
                <span className="mt-1 block truncate font-mono text-[10px] text-text-dim">/v1/{connection.key}</span>
              </div>
              <span className="truncate text-[12px] text-text-secondary">{connection.provider_name}</span>
              <span className={`w-fit border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.13em] ${
                connection.enabled
                  ? "border-accent-green/25 bg-accent-green/8 text-green-300"
                  : "border-accent-amber/25 bg-accent-amber/8 text-amber-200"
              }`}>
                {connection.enabled ? "Enabled" : "Paused"}
              </span>
              <ArrowRight size={14} className="hidden text-text-dim transition-transform group-hover:translate-x-1 group-hover:text-accent-cyan sm:block" />
            </Link>
          )) : (
            <div className="border-b border-border-custom/40 py-12">
              <p className="text-[14px] text-text-secondary">No API connections are configured.</p>
            </div>
          )}
        </div>
      </section>
    </DashboardShell>
  );
}
