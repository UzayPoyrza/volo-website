import type { ContentStatus } from "@/lib/content/types";
import { displayStatus } from "@/lib/content/types";

interface ContentStatusBadgeProps {
  status: ContentStatus;
}

const styles = {
  Draft: "border-border-custom bg-panel text-text-secondary",
  Published: "border-accent-green/30 bg-accent-green/8 text-green-300",
  Archived: "border-border-custom/60 bg-background text-text-dim",
};

export function ContentStatusBadge({ status }: ContentStatusBadgeProps) {
  const label = displayStatus(status);
  return (
    <span className={`inline-flex border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${styles[label]}`}>
      {label}
    </span>
  );
}
