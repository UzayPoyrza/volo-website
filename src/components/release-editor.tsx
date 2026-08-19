import Link from "next/link";
import { ArrowLeft, Archive, Save, Send, ShieldCheck } from "lucide-react";
import { saveRelease } from "@/app/dashboard/content-actions";
import type { AppRelease } from "@/lib/content/types";
import { toUtcDateTimeInput } from "@/lib/content/types";

interface ReleaseEditorProps {
  release?: AppRelease;
  error?: string;
  saved?: boolean;
}

const fieldClass = "mt-2 w-full border border-border-custom bg-panel/60 px-4 py-3 text-[14px] leading-6 text-foreground outline-none transition-colors placeholder:text-text-dim focus:border-accent-cyan/70";
const labelClass = "block text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary";

export function ReleaseEditor({ release, error, saved }: ReleaseEditorProps) {
  return (
    <div>
      <Link href="/dashboard#updates" className="inline-flex items-center gap-2 text-[12px] text-text-secondary transition-colors hover:text-foreground">
        <ArrowLeft size={14} /> Back to app updates
      </Link>

      <div className="mt-8 border-b border-border-custom/50 pb-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-cyan">
          {release ? "Edit iOS version" : "New iOS version"}
        </p>
        <h1 className="mt-3 text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">
          {release ? `Volo ${release.latest_version}` : "Update availability"}
        </h1>
      </div>

      <div className="mt-6 flex items-start gap-3 border border-accent-green/25 bg-accent-green/7 px-4 py-4">
        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-green-300" />
        <div>
          <strong className="text-[13px] font-medium text-green-200">Optional-only safety rule</strong>
          <p className="mt-1 text-[12px] leading-5 text-text-secondary">This dashboard cannot force an update or block app startup. Required updates need a separate future policy.</p>
        </div>
      </div>

      {saved ? <p role="status" className="mt-6 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] text-green-300">Saved successfully.</p> : null}
      {error ? <p role="alert" className="mt-6 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] text-red-200">{error}</p> : null}

      <form action={saveRelease} className="mt-9">
        {release ? <input type="hidden" name="id" value={release.id} /> : null}

        <div className="grid gap-x-8 gap-y-7 xl:grid-cols-2">
          <section className="space-y-6">
            <div className="border-b border-border-custom/40 pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-dim">English · required</span>
            </div>
            <label className={labelClass}>Update title
              <input className={fieldClass} name="title_en" maxLength={120} required defaultValue={release?.title_en ?? "A new Volo update is available"} />
            </label>
            <label className={labelClass}>Update message
              <textarea className={`${fieldClass} min-h-32 resize-y`} name="message_en" maxLength={500} required defaultValue={release?.message_en ?? "Update in the App Store when convenient."} />
            </label>
          </section>

          <section className="space-y-6">
            <div className="border-b border-border-custom/40 pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-dim">Turkish · optional fallback to English</span>
            </div>
            <label className={labelClass}>Güncelleme başlığı
              <input className={fieldClass} name="title_tr" maxLength={120} defaultValue={release?.title_tr ?? ""} placeholder="Yeni Volo güncellemesi mevcut" />
            </label>
            <label className={labelClass}>Güncelleme mesajı
              <textarea className={`${fieldClass} min-h-32 resize-y`} name="message_tr" maxLength={500} defaultValue={release?.message_tr ?? ""} placeholder="Uygun olduğunuzda App Store'dan güncelleyebilirsiniz." />
            </label>
          </section>
        </div>

        <section className="mt-10 grid gap-6 border-y border-border-custom/50 py-7 md:grid-cols-2">
          <label className={labelClass}>Latest iOS version
            <input
              className={fieldClass}
              name="latest_version"
              required
              maxLength={32}
              pattern="[0-9]+(\.[0-9]+){1,3}"
              title="Use a version such as 1.6 or 1.6.1."
              defaultValue={release?.latest_version ?? ""}
              placeholder="1.6.0"
              inputMode="decimal"
            />
          </label>
          <label className={labelClass}>Publication time (UTC)
            <input className={fieldClass} type="datetime-local" name="published_at" defaultValue={toUtcDateTimeInput(release?.published_at ?? null)} />
            <span className="mt-2 block normal-case tracking-normal text-[11px] leading-5 text-text-dim">Times are stored and shown in UTC. Leave empty to publish immediately when you choose Publish.</span>
          </label>
          <label className={`${labelClass} md:col-span-2`}>App Store URL
            <input
              className={fieldClass}
              name="app_store_url"
              type="url"
              required
              maxLength={500}
              pattern="https://apps\.apple\.com/.*"
              title="Use a full https://apps.apple.com link."
              defaultValue={release?.app_store_url ?? ""}
              placeholder="https://apps.apple.com/app/id…"
            />
          </label>
        </section>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button type="submit" name="intent" value="draft" className="inline-flex h-11 items-center gap-2 border border-border-custom px-5 text-[12px] font-semibold text-text-secondary transition-colors hover:border-text-secondary hover:text-foreground">
            <Save size={14} /> Save draft
          </button>
          <button type="submit" name="intent" value="publish" className="inline-flex h-11 items-center gap-2 bg-accent-cyan px-5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90">
            <Send size={14} /> {release?.status === "published" ? "Save published" : "Publish"}
          </button>
          {release ? (
            <button type="submit" name="intent" value="archive" className="ml-auto inline-flex h-11 items-center gap-2 px-3 text-[12px] text-text-dim transition-colors hover:text-red-300">
              <Archive size={14} /> Archive
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
