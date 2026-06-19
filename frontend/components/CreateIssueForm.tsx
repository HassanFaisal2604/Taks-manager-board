"use client";

import {
  FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/Button";
import { createColumn, type Column } from "@/lib/api";
import {
  PRIORITY_LABELS,
  createIssue,
  type IssuePriority,
} from "@/lib/issues";

const PRIORITIES: IssuePriority[] = ["low", "medium", "high"];

type CreateIssueFormProps = {
  columns: Column[];
  boardTitle?: string;
  onCreated: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultColumnId?: number;
  showTrigger?: boolean;
};

function findBacklogColumn(columns: Column[]): Column | undefined {
  return (
    columns.find((c) => c.title.toLowerCase() === "backlog") ?? columns[0]
  );
}

function StatusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeDasharray="2 2" />
    </svg>
  );
}

function PriorityIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden>
      <rect x="2" y="9" width="10" height="1.5" rx="0.5" opacity="0.4" />
      <rect x="2" y="6.25" width="10" height="1.5" rx="0.5" opacity="0.7" />
      <rect x="2" y="3.5" width="10" height="1.5" rx="0.5" />
    </svg>
  );
}

type PillMenuProps = {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
  extra?: ReactNode;
};

function PillMenu({ label, icon, value, options, onChange, extra }: PillMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.id === value);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-hairline bg-surface-3 px-3 py-1.5 text-xs text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        {icon}
        <span>{selected?.label ?? label}</span>
      </button>
      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-50 mt-1 min-w-[10rem] overflow-hidden rounded-lg border border-hairline bg-surface-2 py-1 shadow-xl"
        >
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="option"
              aria-selected={opt.id === value}
              className={`w-full px-3 py-1.5 text-left text-xs transition-colors hover:bg-surface-3 ${
                opt.id === value ? "text-ink" : "text-ink-muted"
              }`}
              onClick={() => {
                onChange(opt.id);
                setOpen(false);
              }}
            >
              {opt.label}
            </button>
          ))}
          {extra}
        </div>
      )}
    </div>
  );
}

export function CreateIssueForm({
  columns,
  boardTitle = "Board",
  onCreated,
  onSuccess,
  onError,
  open: controlledOpen,
  onOpenChange,
  defaultColumnId,
  showTrigger = true,
}: CreateIssueFormProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const modalOpen = controlledOpen ?? internalOpen;
  const setModalOpen = onOpenChange ?? setInternalOpen;
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<IssuePriority>("medium");
  const [columnId, setColumnId] = useState(0);
  const [createMore, setCreateMore] = useState(false);
  const [newColumnName, setNewColumnName] = useState("");
  const [addingColumn, setAddingColumn] = useState(false);

  const dialogId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!modalOpen) return;
    if (defaultColumnId) {
      setColumnId(defaultColumnId);
    } else {
      const backlog = findBacklogColumn(columns);
      if (backlog) setColumnId(backlog.id);
      else if (columns[0]) setColumnId(columns[0].id);
    }
    titleRef.current?.focus();
  }, [modalOpen, defaultColumnId, columns]);

  useEffect(() => {
    if (!modalOpen) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      }
      if (e.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const list = Array.from(focusable).filter((el) => !el.hasAttribute("disabled"));
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  function closeModal() {
    setModalOpen(false);
    setFormError(null);
    if (showTrigger) triggerRef.current?.focus();
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    const backlog = findBacklogColumn(columns);
    setColumnId(backlog?.id ?? columns[0]?.id ?? 0);
    setNewColumnName("");
    setFormError(null);
  }

  function validate(): string | null {
    if (!title.trim()) return "Title is required.";
    if (title.trim().length > 200) return "Title must be 200 characters or fewer.";
    if (!columnId) return "Select a status.";
    return null;
  }

  async function handleAddColumn() {
    const name = newColumnName.trim();
    if (!name) return;
    setAddingColumn(true);
    try {
      const col = await createColumn(name);
      setColumnId(col.id);
      setNewColumnName("");
      onCreated();
      onSuccess(`Column "${name}" created`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to create column.");
    } finally {
      setAddingColumn(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError(null);
    setSubmitting(true);
    const savedTitle = title.trim();
    try {
      await createIssue({
        title: savedTitle,
        description: description.trim(),
        priority,
        column: columnId,
      });
      onCreated();
      onSuccess(`Issue "${savedTitle}" created`);
      resetForm();
      if (!createMore) closeModal();
      else titleRef.current?.focus();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create issue.";
      setFormError(message);
      onError(message);
    } finally {
      setSubmitting(false);
    }
  }

  const columnOptions = columns.map((c) => ({
    id: String(c.id),
    label: c.title,
  }));

  const priorityOptions = PRIORITIES.map((p) => ({
    id: p,
    label: PRIORITY_LABELS[p],
  }));

  const boardShort = boardTitle.slice(0, 3).toUpperCase();

  return (
    <>
      {showTrigger && (
        <Button ref={triggerRef} onClick={() => setModalOpen(true)}>
          + New issue
        </Button>
      )}

      {modalOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px]"
            onClick={closeModal}
            aria-hidden="true"
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-[12vh] sm:p-6">
            <div
              ref={modalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              id={dialogId}
              className="w-full max-w-xl rounded-xl border border-hairline bg-surface-2 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs text-ink-subtle">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-success/30 text-[10px] font-semibold text-green-300">
                    {boardShort}
                  </span>
                  <span className="text-ink-tertiary">›</span>
                  <span id={titleId} className="text-ink-muted">
                    New issue
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="rounded p-1.5 text-ink-subtle hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
                    aria-label="Close"
                    onClick={closeModal}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 3l8 8M11 3L3 11" />
                    </svg>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Title & description */}
                <div className="space-y-1 px-5 pt-4 pb-3">
                  <textarea
                    ref={titleRef}
                    rows={1}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Issue title"
                    maxLength={200}
                    className="w-full resize-none border-0 bg-transparent text-lg font-medium leading-snug tracking-tight text-ink placeholder:text-ink-subtle focus:outline-none focus-visible:ring-0"
                    aria-label="Issue title"
                    onInput={(e) => {
                      const t = e.currentTarget;
                      t.style.height = "auto";
                      t.style.height = `${t.scrollHeight}px`;
                    }}
                  />
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add description…"
                    className="w-full resize-none border-0 bg-transparent text-sm leading-relaxed text-ink placeholder:text-ink-subtle focus:outline-none"
                    aria-label="Description"
                  />
                </div>

                {/* Property pills */}
                <div className="flex flex-wrap items-center gap-2 px-5 pb-4">
                  <PillMenu
                    label="Status"
                    icon={<StatusIcon />}
                    value={String(columnId)}
                    options={columnOptions}
                    onChange={(id) => setColumnId(Number(id))}
                    extra={
                      <div className="border-t border-hairline p-2">
                        <div className="flex gap-1">
                          <input
                            type="text"
                            value={newColumnName}
                            onChange={(e) => setNewColumnName(e.target.value)}
                            placeholder="New column"
                            className="min-w-0 flex-1 rounded border border-hairline bg-surface-3 px-2 py-1 text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus-visible:outline-2 focus-visible:outline-primary-focus"
                            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddColumn())}
                          />
                          <button
                            type="button"
                            disabled={addingColumn || !newColumnName.trim()}
                            onClick={handleAddColumn}
                            className="rounded px-2 py-1 text-xs text-primary hover:bg-surface-3 disabled:opacity-50"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    }
                  />
                  <PillMenu
                    label="Priority"
                    icon={<PriorityIcon />}
                    value={priority}
                    options={priorityOptions}
                    onChange={(id) => setPriority(id as IssuePriority)}
                  />
                </div>

                {formError && (
                  <p className="px-5 pb-2 text-xs text-red-400" role="alert">
                    {formError}
                  </p>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-hairline px-4 py-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-subtle">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={createMore}
                      onClick={() => setCreateMore((v) => !v)}
                      className={`relative h-5 w-9 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus ${
                        createMore ? "bg-primary" : "bg-surface-3"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                          createMore ? "translate-x-4" : ""
                        }`}
                      />
                    </button>
                    Create more
                  </label>
                  <Button type="submit" disabled={submitting} className="px-4">
                    {submitting ? "Creating…" : "Create issue"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </>
  );
}
