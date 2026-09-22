"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

interface CopyTextButtonProps {
  value: string;
}

export function CopyTextButton({ value }: CopyTextButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timeout = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(timeout);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("error");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 shrink-0 items-center gap-2 border border-border-custom px-3 text-[11px] font-medium text-text-secondary transition-colors hover:border-text-secondary hover:text-foreground"
      aria-live="polite"
    >
      {state === "copied" ? <Check size={13} className="text-green-300" aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      {state === "copied" ? "Copied" : state === "error" ? "Copy failed" : "Copy address"}
    </button>
  );
}
