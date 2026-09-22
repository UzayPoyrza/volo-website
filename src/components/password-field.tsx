"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

export function PasswordField() {
  const [visible, setVisible] = useState(false);
  const inputId = useId();

  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-[12px] font-medium text-text-secondary">Password</label>
      <span className="relative block">
        <input
          id={inputId}
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          required
          className="h-12 w-full border border-border-custom bg-panel/70 px-4 pr-12 text-[14px] outline-none transition-[border-color,box-shadow,background-color] hover:border-text-dim focus:border-accent-cyan/70 focus:bg-panel focus:ring-3 focus:ring-accent-cyan/10"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-text-dim transition-colors hover:text-foreground"
        >
          {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      </span>
    </div>
  );
}
