"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ColorPicker, COLUMN_COLORS } from "@/components/ColorPicker";
import { createColumn } from "@/lib/api";

type AddStatusColumnProps = {
  onCreated: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
};

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M7 2.5v9M2.5 7h9" />
    </svg>
  );
}

export function AddStatusColumn({
  onCreated,
  onSuccess,
  onError,
}: AddStatusColumnProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [color, setColor] = useState<string>(COLUMN_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  function cancel() {
    setEditing(false);
    setTitle("");
    setColor(COLUMN_COLORS[0]);
  }

  async function handleSubmit() {
    const name = title.trim();
    if (!name) return;

    setSubmitting(true);
    try {
      await createColumn(name, color);
      cancel();
      onCreated();
      onSuccess(`Status "${name}" created`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to create status.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="flex h-10 w-72 shrink-0 items-center gap-2 rounded-lg px-3 text-sm text-ink-subtle transition-colors hover:bg-surface-1 hover:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
      >
        <PlusIcon />
        New status
      </button>
    );
  }

  return (
    <div className="w-72 shrink-0 rounded-lg border border-hairline bg-surface-1 p-3">
      <Input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Status name"
        maxLength={80}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleSubmit();
          }
          if (e.key === "Escape") cancel();
        }}
      />
      <div className="mt-3">
        <p className="mb-1.5 text-xs text-ink-subtle">Color</p>
        <ColorPicker value={color} palette={COLUMN_COLORS} onChange={setColor} />
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          className="px-3 py-1.5 text-xs"
          disabled={submitting || !title.trim()}
          onClick={handleSubmit}
        >
          {submitting ? "Adding…" : "Add status"}
        </Button>
        <Button type="button" variant="ghost" className="px-3 py-1.5 text-xs" onClick={cancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
