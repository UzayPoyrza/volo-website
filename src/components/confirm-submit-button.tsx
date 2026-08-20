"use client";

import { useFormStatus } from "react-dom";

interface ConfirmSubmitButtonProps {
  children: React.ReactNode;
  confirmation: string;
  pendingLabel: string;
  className?: string;
}

export function ConfirmSubmitButton({ children, confirmation, pendingLabel, className }: ConfirmSubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(event) => {
        if (!window.confirm(confirmation)) event.preventDefault();
      }}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
