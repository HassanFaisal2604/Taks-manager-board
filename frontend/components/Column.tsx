"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useState } from "react";
import { CardTile } from "@/components/CardTile";
import { ColorPicker } from "@/components/ColorPicker";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { columnAccentStyle } from "@/lib/colors";
import type { Card, Column as ColumnType } from "@/lib/api";

type ColumnProps = {
  column: ColumnType;
  onAddIssue: () => void;
  onCardClick: (card: Card, trigger: HTMLButtonElement) => void;
  onUpdateColumn: (column: ColumnType) => void;
};

const iconBtn =
  "rounded p-1.5 text-ink-subtle transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus";

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M7 2.5v9M2.5 7h9" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M9.5 2.5l2 2L5 11H3v-2L9.5 2.5z" />
    </svg>
  );
}

export function Column({
  column,
  onAddIssue,
  onCardClick,
  onUpdateColumn,
}: ColumnProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(column.title);

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.id}`,
    data: { type: "column", columnId: column.id },
  });

  const cardIds = column.cards.map((c) => `card-${c.id}`);

  function saveColumn(updates: Partial<ColumnType>) {
    onUpdateColumn({ ...column, ...updates });
    if (updates.title !== undefined) setTitle(updates.title);
  }

  return (
    <div
      className={`flex w-72 shrink-0 flex-col rounded-lg border bg-surface-1 transition-all duration-200 ${
        isOver
          ? "border-primary scale-[1.01] shadow-lg shadow-primary/10"
          : "border-hairline"
      }`}
      style={columnAccentStyle(column.color)}
    >
      <div className="border-b border-hairline px-3 py-3">
        {editing ? (
          <div className="space-y-2">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                if (title.trim() && title !== column.title) {
                  saveColumn({ title: title.trim() });
                }
                setEditing(false);
              }}
              autoFocus
            />
            <div>
              <p className="mb-1 text-xs text-ink-subtle">Column color</p>
              <ColorPicker
                value={column.color}
                onChange={(color) => saveColumn({ color })}
              />
            </div>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Done
            </Button>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: column.color }}
                />
                <h2 className="text-sm font-medium text-ink">{column.title}</h2>
              </div>
              <p className="mt-0.5 text-xs text-ink-subtle">
                {column.cards.length} cards
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                className={iconBtn}
                aria-label="New issue"
                onClick={onAddIssue}
              >
                <PlusIcon />
              </button>
              <button
                type="button"
                className={iconBtn}
                aria-label="Edit column"
                onClick={() => {
                  setTitle(column.title);
                  setEditing(true);
                }}
              >
                <PencilIcon />
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`flex min-h-[140px] flex-1 flex-col gap-3 p-2 transition-colors duration-200 ${
          isOver ? "bg-surface-2/50" : ""
        }`}
      >
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {column.cards.length === 0 && (
            <p
              className={`py-6 text-center text-xs transition-colors ${
                isOver ? "text-primary" : "text-ink-subtle"
              }`}
            >
              {isOver ? "Drop card here" : "No issues yet"}
            </p>
          )}
          {column.cards.map((card) => (
            <CardTile
              key={card.id}
              card={card}
              onClick={(e) => onCardClick(card, e.currentTarget)}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
