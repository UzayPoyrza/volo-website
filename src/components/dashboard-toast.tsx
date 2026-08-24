"use client";

import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { useEffect, useState } from "react";

interface DashboardToastProps {
  kind: "success" | "error";
  message: string;
}

export function DashboardToast({ kind, message }: DashboardToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("deleted");
    url.searchParams.delete("error");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);

    const timer = window.setTimeout(() => setVisible(false), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const success = kind === "success";
  return (
    <div
      role={success ? "status" : "alert"}
      aria-live={success ? "polite" : "assertive"}
      className={`fixed right-4 top-4 z-50 flex w-[min(390px,calc(100vw-2rem))] items-start gap-3 border px-4 py-4 shadow-2xl shadow-black/30 sm:right-6 sm:top-6 ${
        success
          ? "border-accent-green/40 bg-[#0d1d22] text-green-200"
          : "border-accent-red/40 bg-[#22131a] text-red-100"
      }`}
    >
      {success
        ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-300" aria-hidden="true" />
        : <CircleAlert size={18} className="mt-0.5 shrink-0 text-red-300" aria-hidden="true" />}
      <div className="min-w-0 flex-1">
        <strong className="block text-[13px] font-medium">{success ? "Deletion confirmed" : "Deletion not confirmed"}</strong>
        <p className="mt-1 text-[12px] leading-5 opacity-85">{message}</p>
      </div>
      <button
        type="button"
        aria-label="Dismiss message"
        onClick={() => setVisible(false)}
        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center text-current opacity-70 transition-opacity hover:opacity-100"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
