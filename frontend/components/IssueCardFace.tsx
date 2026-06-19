"use client";

import { PRIORITY_LABELS, type IssuePriority } from "@/lib/issues";
import type { Card } from "@/lib/api";

type IssueCardFaceProps = {
  card: Card;
  className?: string;
};

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function StatusIcon({ columnTitle }: { columnTitle: string }) {
  const key = columnTitle.toLowerCase();
  if (key.includes("done")) {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-ink-subtle">
        <circle cx="7" cy="7" r="5.5" stroke="currentColor" />
        <path d="M4.5 7l2 2 3.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key.includes("progress")) {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-ink-subtle">
        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeDasharray="2.5 2.5" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-ink-subtle">
      <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeDasharray="2 2" />
    </svg>
  );
}

function PriorityIcon() {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface-3">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="text-ink-subtle" aria-hidden>
        <rect x="1" y="7" width="2" height="4" rx="0.5" opacity="0.45" />
        <rect x="5" y="4" width="2" height="7" rx="0.5" opacity="0.7" />
        <rect x="9" y="1" width="2" height="10" rx="0.5" />
      </svg>
    </span>
  );
}

function CubeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden className="text-ink-subtle">
      <path d="M6 1.5L10.5 4v4L6 10.5 1.5 8V4L6 1.5z" />
      <path d="M6 1.5v9M1.5 4l4.5 2.5L10.5 4" />
    </svg>
  );
}

function priorityDotClass(priority: string | null): string {
  if (priority === "high") return "bg-red-500";
  if (priority === "medium") return "bg-amber-400";
  if (priority === "low") return "bg-ink-subtle";
  return "bg-ink-subtle";
}

function AssigneePlaceholder() {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-3 ring-1 ring-hairline">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" className="text-ink-subtle" aria-hidden>
        <circle cx="7" cy="5" r="2.5" />
        <path d="M2.5 12.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4" opacity="0.8" />
      </svg>
    </span>
  );
}

const pillClass =
  "inline-flex items-center gap-1.5 rounded-full border border-hairline px-2 py-0.5 text-[11px] text-ink-muted";

export function IssueCardFace({ card, className = "" }: IssueCardFaceProps) {
  const priority = card.priority as IssuePriority | null;
  const priorityLabel = priority ? PRIORITY_LABELS[priority] : null;

  return (
    <div className={`flex flex-col gap-3 p-4 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-medium tracking-wide text-ink-subtle">
          {card.issue_key ?? `CARD-${card.id}`}
        </span>
        <AssigneePlaceholder />
      </div>

      <div className="flex items-start gap-2">
        <span className="mt-0.5">
          <StatusIcon columnTitle={card.column_title} />
        </span>
        <p className="text-sm font-medium leading-snug text-ink">{card.title}</p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {priority && <PriorityIcon />}
        {card.board_title && (
          <span className={pillClass}>
            <CubeIcon />
            {card.board_title}
          </span>
        )}
        {priorityLabel && (
          <span className={pillClass}>
            <span className={`h-2 w-2 rounded-full ${priorityDotClass(priority)}`} />
            {priorityLabel}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-subtle">
        <span>Created {formatShortDate(card.created_at)}</span>
        <span>Updated {formatShortDate(card.updated_at)}</span>
      </div>
    </div>
  );
}
