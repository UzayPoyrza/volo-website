"use client";

import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

interface DashboardSubmitButtonProps {
  children: React.ReactNode;
  className: string;
  pendingLabel: string;
  confirmMessage?: string;
}

export function DashboardSubmitButton({
  children,
  className,
  pendingLabel,
  confirmMessage,
}: DashboardSubmitButtonProps) {
  const { pending } = useFormStatus();

  function confirmSubmission(event: React.MouseEvent<HTMLButtonElement>) {
    if (confirmMessage && !window.confirm(confirmMessage)) {
      event.preventDefault();
    }
  }

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      onClick={confirmSubmission}
      className={`${className} cursor-pointer disabled:cursor-wait disabled:opacity-60`}
    >
      {pending ? (
        <>
          <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : children}
    </button>
  );
}
