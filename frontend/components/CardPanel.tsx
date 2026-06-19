"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ColorPicker, CARD_COLORS } from "@/components/ColorPicker";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  createComment,
  deleteCard,
  fetchComments,
  updateCard,
  type Card,
  type Column,
  type Comment,
} from "@/lib/api";
import {
  PRIORITY_LABELS,
  updateIssue,
  type IssuePriority,
} from "@/lib/issues";

const selectClass =
  "w-full rounded-md border border-hairline bg-surface-2 px-3 py-2 text-sm text-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus";

const PRIORITIES: IssuePriority[] = ["low", "medium", "high"];

type CardPanelProps = {
  card: Card;
  columns: Column[];
  onClose: () => void;
  onUpdate: (card: Card) => void;
  onDelete: (cardId: number) => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  onRefresh: () => void;
  returnFocusRef: React.RefObject<HTMLElement | null>;
};

export function CardPanel({
  card,
  columns,
  onClose,
  onUpdate,
  onDelete,
  onSuccess,
  onError,
  onRefresh,
  returnFocusRef,
}: CardPanelProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const [color, setColor] = useState(card.color);
  const [priority, setPriority] = useState<IssuePriority | "">(
    (card.priority as IssuePriority) || ""
  );
  const [columnId, setColumnId] = useState(card.column);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setTitle(card.title);
    setDescription(card.description);
    setColor(card.color);
    setPriority((card.priority as IssuePriority) || "");
    setColumnId(card.column);
    setConfirmDelete(false);
    setLoading(true);
    fetchComments(card.id)
      .then(setComments)
      .finally(() => setLoading(false));
  }, [card]);

  useEffect(() => {
    titleInputRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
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

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    return () => {
      returnFocusRef.current?.focus();
    };
  }, [returnFocusRef]);

  async function saveCard(
    field: "title" | "description" | "color" | "column",
    value: string | number
  ) {
    if (field === "title" && typeof value === "string" && !value.trim()) {
      onError("Title cannot be empty.");
      setTitle(card.title);
      return;
    }
    try {
      const updated = await updateCard(card.id, { [field]: value });
      onUpdate(updated);
      if (card.issue_id) {
        const issuePatch: Record<string, unknown> = {};
        if (field === "title") issuePatch.title = value;
        if (field === "description") issuePatch.description = value;
        if (field === "column") issuePatch.column = value;
        if (Object.keys(issuePatch).length) {
          await updateIssue(card.issue_id, issuePatch);
          onRefresh();
        }
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save changes.");
      setTitle(card.title);
      setDescription(card.description);
      setColor(card.color);
      setColumnId(card.column);
    }
  }

  async function savePriority(value: IssuePriority) {
    if (!card.issue_id) return;
    try {
      await updateIssue(card.issue_id, { priority: value });
      onSuccess("Priority updated");
      onRefresh();
      setPriority(value);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update priority.");
      setPriority((card.priority as IssuePriority) || "");
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const comment = await createComment(card.id, newComment.trim());
      setComments((prev) => [...prev, comment]);
      setNewComment("");
      onUpdate({ ...card, comment_count: card.comment_count + 1 });
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to post feedback.");
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteCard(card.id);
      onDelete(card.id);
      onSuccess("Card deleted");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete card.");
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-hairline bg-surface-1 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
          <div>
            {card.issue_key && (
              <p className="text-[11px] font-medium text-ink-subtle">{card.issue_key}</p>
            )}
            <h2 id={titleId} className="text-sm font-medium text-ink">
              Edit issue
            </h2>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div>
            <label className="mb-1 block text-xs text-ink-subtle">Title</label>
            <Input
              ref={titleInputRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                const trimmed = title.trim();
                if (trimmed !== card.title) saveCard("title", trimmed);
              }}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-subtle">
              Description
            </label>
            <textarea
              className="w-full rounded-md border border-hairline bg-surface-2 px-3 py-2 text-sm text-ink focus:border-hairline-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() =>
                description !== card.description &&
                saveCard("description", description)
              }
            />
          </div>

          {card.issue_id && (
            <>
              <div>
                <label className="mb-1 block text-xs text-ink-subtle">
                  Priority
                </label>
                <select
                  className={selectClass}
                  value={priority}
                  onChange={(e) => {
                    const v = e.target.value as IssuePriority;
                    setPriority(v);
                    savePriority(v);
                  }}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-subtle">
                  Status
                </label>
                <select
                  className={selectClass}
                  value={columnId}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setColumnId(v);
                    saveCard("column", v);
                  }}
                >
                  {columns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="flex gap-4 text-xs text-ink-subtle">
            <span>
              Created{" "}
              {new Date(card.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span>
              Updated{" "}
              {new Date(card.updated_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          <div>
            <label className="mb-2 block text-xs text-ink-subtle">
              Accent color
            </label>
            <ColorPicker
              value={color}
              palette={CARD_COLORS}
              allowNone
              onChange={(c) => {
                setColor(c);
                if (c !== card.color) saveCard("color", c);
              }}
            />
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium text-ink">Feedback</h3>
            {loading ? (
              <p className="text-xs text-ink-subtle">Loading…</p>
            ) : comments.length === 0 ? (
              <p className="text-xs text-ink-subtle">No feedback yet.</p>
            ) : (
              <ul className="space-y-2">
                {comments.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-md border border-hairline bg-surface-2 p-3 text-sm text-ink"
                  >
                    {c.body}
                    <p className="mt-1 text-xs text-ink-subtle">
                      {new Date(c.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <form
          onSubmit={handleAddComment}
          className="space-y-2 border-t border-hairline p-4"
        >
          <Input
            placeholder="Add feedback…"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit">Post feedback</Button>
            {!confirmDelete ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={deleting}
                  onClick={handleDelete}
                >
                  {deleting ? "Deleting…" : "Confirm delete"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </>
            )}
          </div>
        </form>
      </aside>
    </>
  );
}
