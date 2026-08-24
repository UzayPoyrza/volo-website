import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ArrowLeft, ExternalLink, Eye, Pencil, Send, Trash2 } from "lucide-react";
import { archiveRelease, deleteRelease, publishRelease } from "@/app/dashboard/content-actions";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";
import { ContentStatusBadge } from "@/components/content-status";
import { DashboardShell } from "@/components/dashboard-shell";
import { DashboardSubmitButton } from "@/components/dashboard-submit-button";
import { requireContentAdmin } from "@/lib/content/auth";
import { readFlashError } from "@/lib/content/flash";
import { formatEasternDateTime } from "@/lib/content/time";
import type { AppRelease } from "@/lib/content/types";

interface ReleasePreviewPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ archived?: string; error?: string; published?: string; saved?: string }>;
}

export const metadata = {
  title: "App update preview — Volo",
};

function publicationLabel(value: string | null) {
  if (!value) return "Immediately when published";
  return formatEasternDateTime(value);
}

export default async function ReleasePreviewPage({ params, searchParams }: ReleasePreviewPageProps) {
  const { id } = await params;
  const state = await searchParams;
  const error = await readFlashError(state.error);
  const { supabase, user } = await requireContentAdmin();
  const { data } = await supabase.from("app_releases").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const release = data as AppRelease;

  return (
    <DashboardShell email={user.email ?? "Approved team member"} section="updates">
      <Link href="/dashboard#updates" className="inline-flex min-h-11 items-center gap-2 px-1 text-[12px] text-text-secondary transition-colors hover:text-foreground">
        <ArrowLeft size={14} /> Back to app updates
      </Link>

      <header className="mt-8 flex flex-col gap-5 border-b border-border-custom/50 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-cyan">Private preview</p>
            <ContentStatusBadge status={release.status} />
          </div>
          <h1 className="mt-3 text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">Volo {release.latest_version}</h1>
          <p className="mt-4 text-[12px] text-text-dim">Planned publication: {publicationLabel(release.scheduled_at)}</p>
        </div>
        <Link href={`/dashboard/updates/${release.id}`} className="inline-flex h-11 shrink-0 items-center gap-2 border border-border-custom px-4 text-[12px] text-text-secondary transition-colors hover:border-text-secondary hover:text-foreground">
          <Pencil size={13} /> Edit draft
        </Link>
      </header>

      {state.saved === "1" ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Draft saved. Review it below before publishing.</p> : null}
      {state.published === "1" ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Published update snapshot changed successfully.</p> : null}
      {state.archived === "1" ? <p role="status" className="mt-6 border border-accent-amber/30 bg-accent-amber/8 px-4 py-3 text-[13px] text-amber-200">Update notice archived. The app will no longer receive it.</p> : null}
      {error ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">{error}</p> : null}

      <div className="mt-8 flex items-start gap-3 border border-accent-cyan/25 bg-accent-cyan/7 px-4 py-4">
        <Eye size={17} className="mt-0.5 shrink-0 text-accent-cyan" />
        <p className="text-[12px] leading-5 text-text-secondary">
          This is the dashboard preview for the future app row. The app keeps its previous published copy until you press Publish below.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {[{ label: "Light", background: "#e8edf2" }, { label: "Dark", background: "#080c16" }].map((theme) => (
          <div key={theme.label} className="min-w-0">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.15em] text-text-dim">{theme.label} app preview</p>
            <div className="rounded-[34px] border-[8px] border-[#20252d] p-4 shadow-xl shadow-black/20" style={{ background: theme.background }}>
              <div className="mb-4 h-16 rounded-2xl border border-white/5 bg-white/5" />
              <div className="flex min-h-12 items-center rounded-xl bg-gradient-to-r from-[#0891b2] to-[#06b6d4] px-4 text-white">
                <span className="mr-2 text-[18px]">↥</span>
                <strong className="min-w-0 flex-1 truncate text-[12px]">Volo v{release.latest_version} is ready · Update in the App Store</strong>
                <span aria-label="Dismiss" className="ml-3 text-[18px]">×</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="h-28 rounded-2xl border border-cyan-400/15 bg-white/5" />
                <div className="h-28 rounded-2xl border border-cyan-400/15 bg-white/5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <a href={release.app_store_url} target="_blank" rel="noreferrer" className="mx-auto mt-5 flex min-h-11 w-fit items-center gap-2 px-2 text-[12px] text-text-secondary transition-colors hover:text-accent-cyan">
        Verify App Store link <ExternalLink size={13} />
      </a>

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-border-custom/50 pt-7">
        <form action={publishRelease}>
          <input type="hidden" name="id" value={release.id} />
          <DashboardSubmitButton
            pendingLabel="Publishing update..."
            className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Send size={14} /> {release.status === "published" ? "Publish draft changes" : "Publish update"}
          </DashboardSubmitButton>
        </form>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {release.status === "published" ? (
            <form action={archiveRelease}>
              <input type="hidden" name="id" value={release.id} />
              <DashboardSubmitButton
                pendingLabel="Archiving..."
                confirmMessage="Archive this update notice? The app will stop receiving it."
                className="inline-flex h-11 items-center gap-2 px-3 text-[12px] text-text-dim transition-colors hover:text-red-300"
              >
                <Archive size={14} /> Archive
              </DashboardSubmitButton>
            </form>
          ) : null}
          <form action={deleteRelease}>
            <input type="hidden" name="id" value={release.id} />
            <ConfirmSubmitButton
              confirmation={`Permanently delete Volo ${release.latest_version}? This removes the draft and any published copy. It cannot be restored.`}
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
