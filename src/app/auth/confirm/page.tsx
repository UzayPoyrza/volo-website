"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function safeDestination(value: string | null): string {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export default function AuthConfirmPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function completeSignIn() {
      const url = new URL(window.location.href);
      const destination = safeDestination(url.searchParams.get("next"));
      const code = url.searchParams.get("code");
      const fragment = new URLSearchParams(url.hash.slice(1));
      const accessToken = fragment.get("access_token");
      const refreshToken = fragment.get("refresh_token");
      const supabase = createClient();

      const { error } = code
        ? await supabase.auth.exchangeCodeForSession(code)
        : accessToken && refreshToken
          ? await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
          : { error: new Error("Missing sign-in credentials") };

      if (!active) return;
      router.replace(error
        ? "/dashboard/login?error=Sign-in%20could%20not%20be%20completed."
        : destination);
    }

    void completeSignIn();
    return () => { active = false; };
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <p role="status" className="font-mono text-[11px] uppercase tracking-[0.18em] text-text-secondary">
        Completing secure sign-in…
      </p>
    </main>
  );
}
