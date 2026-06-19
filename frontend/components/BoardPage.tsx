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

type DragOrigin = {
  cardId: number;
  columnId: number;
  index: number;
};

function cloneBoard(board: Board): Board {
  return {
    ...board,
    columns: board.columns.map((col) => ({
      ...col,
      cards: col.cards.map((card) => ({ ...card })),
    })),
  };
}

function resolveDropTarget(
  board: Board,
  overId: string | number,
  activeCardId: number,
  origin: DragOrigin
): { columnId: number; index: number } | null {
  const overCardId = parseCardId(overId);
  const overColumnId = parseColumnId(overId);

  if (overCardId !== null) {
    if (overCardId === activeCardId) {
      return { columnId: origin.columnId, index: origin.index };
    }
    for (const col of board.columns) {
      const idx = col.cards.findIndex((c) => c.id === overCardId);
      if (idx !== -1) {
        return { columnId: col.id, index: idx };
      }
    }
    return null;
  }

  if (overColumnId !== null) {
    if (overColumnId === origin.columnId) {
      return { columnId: origin.columnId, index: origin.index };
    }
    const col = board.columns.find((c) => c.id === overColumnId);
    if (!col) return null;
    const withoutActive = col.cards.filter((c) => c.id !== activeCardId);
    return { columnId: overColumnId, index: withoutActive.length };
  }

  return null;
}

export function BoardPage() {
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [defaultColumnId, setDefaultColumnId] = useState<number | undefined>();
  const toastId = useRef(0);
  const cardTriggerRef = useRef<HTMLElement | null>(null);
  const dragOriginRef = useRef<DragOrigin | null>(null);
  const boardSnapshotRef = useRef<Board | null>(null);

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
    setEditingCard(null);
    setDefaultColumnId(columnId);
    setIssueModalOpen(true);
  }, []);

  const openEditIssue = useCallback((card: Card, trigger: HTMLElement) => {
    cardTriggerRef.current = trigger;
    setEditingCard(card);
    setDefaultColumnId(undefined);
    setIssueModalOpen(true);
  }, []);

  const handleIssueModalOpenChange = useCallback((open: boolean) => {
    setIssueModalOpen(open);
    if (!open) setEditingCard(null);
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
    if (cardId === null || !board) return;
    const found = findCard(cardId);
    if (!found) return;

    const col = board.columns.find((c) => c.id === found.columnId);
    const index = col?.cards.findIndex((c) => c.id === cardId) ?? 0;

    setActiveCard(found.card);
    dragOriginRef.current = { cardId, columnId: found.columnId, index };
    boardSnapshotRef.current = cloneBoard(board);
  }

  function revertDrag() {
    if (boardSnapshotRef.current) {
      setBoard(boardSnapshotRef.current);
    }
    boardSnapshotRef.current = null;
    dragOriginRef.current = null;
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
    const origin = dragOriginRef.current;
    setActiveCard(null);

    if (!board || !origin) {
      revertDrag();
      return;
    }

    const activeCardId = parseCardId(active.id);
    if (activeCardId === null || activeCardId !== origin.cardId) {
      revertDrag();
      return;
    }

    if (!over) {
      revertDrag();
      return;
    }

    const drop = resolveDropTarget(board, over.id, activeCardId, origin);
    if (!drop) {
      revertDrag();
      return;
    }

    const { columnId: targetColumnId, index: targetIndex } = drop;
    const columnUnchanged = origin.columnId === targetColumnId;
    const positionUnchanged = origin.index === targetIndex;

    if (columnUnchanged && positionUnchanged) {
      revertDrag();
      return;
    }

    boardSnapshotRef.current = null;
    dragOriginRef.current = null;

    const targetColumn = board.columns.find((c) => c.id === targetColumnId);
    if (!targetColumn) return;

    try {
      if (columnUnchanged) {
        await updateCard(activeCardId, { position: targetIndex });
        if (dragged) showToast(`"${dragged.title}" reordered`);
      } else {
        await updateCard(activeCardId, {
          column: targetColumnId,
          position: targetIndex,
        });
        if (dragged) {
          showToast(`"${dragged.title}" moved to ${targetColumn.title}`);
        }
      }
    } catch {
      loadBoard();
      showToast("Failed to move card", "error");
    }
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
  }

  function handleCardClick(card: Card, trigger: HTMLElement) {
    openEditIssue(card, trigger);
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
        open={issueModalOpen}
        onOpenChange={handleIssueModalOpenChange}
        defaultColumnId={defaultColumnId}
        editingCard={editingCard}
        onCreated={loadBoard}
        onSuccess={showToast}
        onError={(msg) => showToast(msg, "error")}
        onDeleted={handleCardDelete}
        returnFocusRef={cardTriggerRef}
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

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
