"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { useCallback, useEffect, useRef, useState } from "react";
import { BoardSkeleton } from "@/components/BoardSkeleton";
import { AddStatusColumn } from "@/components/AddStatusColumn";
import { CreateIssueForm } from "@/components/CreateIssueForm";
import { CardPanel } from "@/components/CardPanel";
import { Column } from "@/components/Column";
import { ToastContainer, type ToastMessage } from "@/components/Toast";
import { IssueCardFace } from "@/components/IssueCardFace";
import { Button } from "@/components/ui/Button";
import {
  fetchBoard,
  updateCard,
  updateColumn,
  type Board,
  type Card,
  type Column as ColumnType,
} from "@/lib/api";

function parseCardId(id: string | number): number | null {
  const str = String(id);
  if (!str.startsWith("card-")) return null;
  return Number(str.replace("card-", ""));
}

function parseColumnId(id: string | number): number | null {
  const str = String(id);
  if (!str.startsWith("column-")) return null;
  return Number(str.replace("column-", ""));
}

function findCardColumnId(board: Board, cardId: number): number | null {
  for (const col of board.columns) {
    if (col.cards.some((c) => c.id === cardId)) return col.id;
  }
  return null;
}

export function BoardPage() {
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [createIssueOpen, setCreateIssueOpen] = useState(false);
  const [createIssueColumnId, setCreateIssueColumnId] = useState<number | undefined>();
  const toastId = useRef(0);
  const cardTriggerRef = useRef<HTMLElement | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const showToast = useCallback((text: string, type: "success" | "error" = "success") => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, text, type }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openCreateIssue = useCallback((columnId?: number) => {
    setCreateIssueColumnId(columnId);
    setCreateIssueOpen(true);
  }, []);

  const loadBoard = useCallback(() => {
    setLoading(true);
    fetchBoard()
      .then(setBoard)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  useEffect(() => {
    if (!board || !selectedCard) return;
    for (const col of board.columns) {
      const fresh = col.cards.find((c) => c.id === selectedCard.id);
      if (fresh) {
        setSelectedCard(fresh);
        return;
      }
    }
  }, [board, selectedCard?.id]);

  function findCard(cardId: number): { card: Card; columnId: number } | null {
    if (!board) return null;
    for (const col of board.columns) {
      const card = col.cards.find((c) => c.id === cardId);
      if (card) return { card, columnId: col.id };
    }
    return null;
  }

  async function handleUpdateColumn(updated: ColumnType) {
    const saved = await updateColumn(updated.id, {
      title: updated.title,
      color: updated.color,
    });
    setBoard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === saved.id ? { ...col, ...saved, cards: col.cards } : col
        ),
      };
    });
    showToast(`Column "${saved.title}" updated`);
  }

  function handleDragStart(event: DragStartEvent) {
    const cardId = parseCardId(event.active.id);
    if (cardId === null) return;
    const found = findCard(cardId);
    if (found) setActiveCard(found.card);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over || !board) return;

    const activeCardId = parseCardId(active.id);
    if (activeCardId === null) return;

    const activeColumnId = findCardColumnId(board, activeCardId);
    if (activeColumnId === null) return;

    const overCardId = parseCardId(over.id);
    let overColumnId = parseColumnId(over.id);

    if (overCardId !== null) {
      overColumnId = findCardColumnId(board, overCardId);
    }

    if (overColumnId === null) return;

    if (activeColumnId === overColumnId) {
      if (overCardId === null || overCardId === activeCardId) return;
      setBoard((prev) => {
        if (!prev) return prev;
        const colIndex = prev.columns.findIndex((c) => c.id === activeColumnId);
        const col = prev.columns[colIndex];
        const activeIndex = col.cards.findIndex((c) => c.id === activeCardId);
        const overIndex = col.cards.findIndex((c) => c.id === overCardId);
        if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) {
          return prev;
        }
        const columns = [...prev.columns];
        columns[colIndex] = {
          ...col,
          cards: arrayMove(col.cards, activeIndex, overIndex),
        };
        return { ...prev, columns };
      });
      return;
    }

    setBoard((prev) => {
      if (!prev) return prev;
      const columns = prev.columns.map((col) => ({
        ...col,
        cards: [...col.cards],
      }));
      const fromCol = columns.find((c) => c.id === activeColumnId)!;
      const toCol = columns.find((c) => c.id === overColumnId)!;
      const cardIndex = fromCol.cards.findIndex((c) => c.id === activeCardId);
      if (cardIndex === -1) return prev;

      const [moved] = fromCol.cards.splice(cardIndex, 1);
      moved.column = overColumnId;

      let insertAt = toCol.cards.length;
      if (overCardId !== null) {
        const overIndex = toCol.cards.findIndex((c) => c.id === overCardId);
        if (overIndex >= 0) insertAt = overIndex;
      }

      toCol.cards.splice(insertAt, 0, moved);
      return { ...prev, columns };
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const dragged = activeCard;
    setActiveCard(null);

    if (!over || !board) return;

    const activeCardId = parseCardId(active.id);
    if (activeCardId === null) return;

    const sourceBefore = findCard(activeCardId);
    if (!sourceBefore) return;

    const targetColumnId =
      findCardColumnId(board, activeCardId) ?? sourceBefore.columnId;
    const targetColumn = board.columns.find((c) => c.id === targetColumnId);
    if (!targetColumn) return;

    const newIndex = targetColumn.cards.findIndex((c) => c.id === activeCardId);
    if (newIndex === -1) return;

    const movedAcross = sourceBefore.columnId !== targetColumnId;
    const columnTitle = targetColumn.title;

    try {
      await updateCard(activeCardId, {
        column: targetColumnId,
        position: newIndex,
      });

      if (movedAcross && dragged) {
        showToast(`"${dragged.title}" moved to ${columnTitle}`);
      } else if (dragged) {
        showToast(`"${dragged.title}" reordered`);
      }
    } catch {
      loadBoard();
      showToast("Failed to move card", "error");
    }
  }

  function handleCardUpdate(updated: Card) {
    setBoard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        columns: prev.columns.map((col) => ({
          ...col,
          cards: col.cards.map((c) =>
            c.id === updated.id ? { ...c, ...updated } : c
          ),
        })),
      };
    });
    setSelectedCard((prev) =>
      prev?.id === updated.id ? { ...prev, ...updated } : prev
    );
  }

  function handleCardClick(card: Card, trigger: HTMLButtonElement) {
    cardTriggerRef.current = trigger;
    setSelectedCard(card);
  }

  function handleCardDelete(cardId: number) {
    setBoard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        columns: prev.columns.map((col) => ({
          ...col,
          cards: col.cards.filter((c) => c.id !== cardId),
        })),
      };
    });
    setSelectedCard(null);
    showToast("Card deleted");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-1 flex-col bg-canvas">
        <header className="flex h-14 shrink-0 items-center border-b border-hairline px-6">
          <div className="h-4 w-40 animate-pulse rounded bg-surface-2" />
        </header>
        <BoardSkeleton />
      </div>
    );
  }

  if (error || !board) {
    return (
      <div className="flex min-h-screen flex-1 items-center justify-center bg-canvas text-ink-muted">
        {error ?? "Failed to load board. Is the API running?"}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-canvas">
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-hairline px-6">
        <h1 className="text-sm font-semibold text-ink">{board.title}</h1>
        <Button onClick={() => openCreateIssue()}>+ New issue</Button>
      </header>

      <CreateIssueForm
        columns={board.columns}
        boardTitle={board.title}
        open={createIssueOpen}
        onOpenChange={setCreateIssueOpen}
        defaultColumnId={createIssueColumnId}
        onCreated={loadBoard}
        onSuccess={showToast}
        onError={(msg) => showToast(msg, "error")}
        showTrigger={false}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <main className="flex-1 overflow-x-auto p-6">
          <div className="flex gap-4">
            {board.columns.map((column) => (
              <Column
                key={column.id}
                column={column}
                onAddIssue={() => openCreateIssue(column.id)}
                onCardClick={handleCardClick}
                onUpdateColumn={handleUpdateColumn}
              />
            ))}
            <AddStatusColumn
              onCreated={loadBoard}
              onSuccess={showToast}
              onError={(msg) => showToast(msg, "error")}
            />
          </div>
        </main>

        <DragOverlay
          dropAnimation={{
            sideEffects: defaultDropAnimationSideEffects({
              styles: { active: { opacity: "0.4" } },
            }),
            duration: 250,
            easing: "cubic-bezier(0.18, 0.67, 0.6, 1)",
          }}
        >
          {activeCard ? (
            <div className="w-72 rotate-1 scale-[1.02] rounded-xl bg-surface-2 shadow-2xl ring-1 ring-primary/30">
              <IssueCardFace card={activeCard} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {selectedCard && board && (
        <CardPanel
          card={selectedCard}
          columns={board.columns}
          onClose={() => setSelectedCard(null)}
          onUpdate={handleCardUpdate}
          onDelete={handleCardDelete}
          onSuccess={showToast}
          onError={(msg) => showToast(msg, "error")}
          onRefresh={loadBoard}
          returnFocusRef={cardTriggerRef}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
