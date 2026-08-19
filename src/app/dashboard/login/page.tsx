import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { readFlashError } from "@/lib/content/flash";
import { sendMagicLink, signInWithGoogle, signInWithPassword, signOut } from "../auth-actions";

interface LoginPageProps {
  searchParams: Promise<{ error?: string; sent?: string }>;
}

export const metadata = {
  title: "Team sign in — Volo",
  robots: { index: false, follow: false },
};

export default async function DashboardLoginPage({ searchParams }: LoginPageProps) {
  const { error: errorMarker, sent } = await searchParams;
  const error = await readFlashError(errorMarker);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let unapprovedEmail: string | null = null;

  if (user) {
    const { data: isAdmin } = await supabase.rpc("is_content_admin");
    if (isAdmin) redirect("/dashboard");
    unapprovedEmail = user.email ?? "this account";
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-24">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/3 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-cyan/[0.035] blur-[150px]" />
      </div>

      <section className="relative z-10 w-full max-w-[420px]">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent-cyan/25 bg-accent-cyan/8 text-accent-cyan">
            <LockKeyhole size={18} strokeWidth={1.8} />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent-cyan">
              Internal access
            </p>
            <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.025em]">
              Volo publishing
            </h1>
          </div>
        </div>

        <div className="border-y border-border-custom/70 py-8">
          <p className="mb-7 text-[14px] leading-6 text-text-secondary">
            Sign in with an approved team account to manage content, app updates, and API connections.
          </p>

          {error ? (
            <p role="alert" className="mb-5 border border-accent-red/30 bg-accent-red/8 px-4 py-3 text-[13px] leading-5 text-red-200">
              {error}
            </p>
          ) : null}

          {sent ? (
            <p role="status" className="mb-5 border border-accent-green/30 bg-accent-green/8 px-4 py-3 text-[13px] leading-5 text-green-300">
              Check your email and open the secure Volo sign-in link.
            </p>
          ) : null}

          {unapprovedEmail ? (
            <div className="mb-5 border border-accent-amber/30 bg-accent-amber/8 px-4 py-3 text-[13px] leading-5 text-amber-100">
              <p>{unapprovedEmail} is signed in but is not on the dashboard admin list.</p>
              <form action={signOut} className="mt-2">
                <button type="submit" className="text-[12px] font-semibold text-amber-200 underline underline-offset-4">Sign out this account</button>
              </form>
            </div>
          ) : null}

          <form action={signInWithGoogle}>
            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-3 bg-foreground px-5 text-[14px] font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cyan"
            >
              Continue with Google
            </button>
          </form>

          <div className="my-6 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-border-custom/70" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-text-dim">or use email</span>
            <span className="h-px flex-1 bg-border-custom/70" />
          </div>

          <form action={sendMagicLink} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-[12px] font-medium text-text-secondary">Email</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                className="h-12 w-full border border-border-custom bg-panel/70 px-4 text-[14px] outline-none transition-colors placeholder:text-text-dim focus:border-accent-cyan/70"
                placeholder="name@company.com"
              />
            </label>
            <button
              type="submit"
              className="h-12 w-full border border-accent-cyan/45 bg-accent-cyan/10 px-5 text-[14px] font-semibold text-accent-cyan transition-colors hover:bg-accent-cyan/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cyan"
            >
              Email me a secure sign-in link
            </button>
          </form>

          <div className="my-6 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-border-custom/70" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-text-dim">or use a password</span>
            <span className="h-px flex-1 bg-border-custom/70" />
          </div>

          <form action={signInWithPassword} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-[12px] font-medium text-text-secondary">Email</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                className="h-12 w-full border border-border-custom bg-panel/70 px-4 text-[14px] outline-none transition-colors placeholder:text-text-dim focus:border-accent-cyan/70"
                placeholder="name@company.com"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[12px] font-medium text-text-secondary">Password</span>
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="h-12 w-full border border-border-custom bg-panel/70 px-4 text-[14px] outline-none transition-colors focus:border-accent-cyan/70"
              />
            </label>
            <button
              type="submit"
              className="h-12 w-full border border-accent-cyan/45 bg-accent-cyan/10 px-5 text-[14px] font-semibold text-accent-cyan transition-colors hover:bg-accent-cyan/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cyan"
            >
              Sign in with email
            </button>
          </form>
        </div>

        <p className="mt-6 text-[12px] leading-5 text-text-dim">
          Access is controlled by Volo&apos;s Supabase admin list. There is no public sign-up.
        </p>
      </section>
    </main>
  );
}
