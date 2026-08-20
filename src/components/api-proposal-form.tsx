"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";

const DIRTY_EVENT = "volo-api-proposal-dirty";

export function markApiProposalDirty() {
  window.dispatchEvent(new Event(DIRTY_EVENT));
}

export function ApiProposalForm({ action, children, className }: { action: (formData: FormData) => void | Promise<void>; children: React.ReactNode; className?: string }) {
  return <form action={action} className={className} onChange={markApiProposalDirty}>{children}</form>;
}

export function ApplyTestedButton({ initiallyAllowed }: { initiallyAllowed: boolean }) {
  const { pending } = useFormStatus();
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    const markDirty = () => setDirty(true);
    window.addEventListener(DIRTY_EVENT, markDirty);
    return () => window.removeEventListener(DIRTY_EVENT, markDirty);
  }, []);
  const disabled = pending || dirty || !initiallyAllowed;
  return (
    <button type="submit" disabled={disabled} className="inline-flex h-11 items-center gap-2 bg-accent-green px-5 text-[12px] font-semibold text-background disabled:cursor-not-allowed disabled:opacity-35">
      {pending ? "Applying..." : dirty ? "Test changes first" : "Apply live"}
    </button>
  );
}
