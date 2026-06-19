"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IssueCardFace } from "@/components/IssueCardFace";
import type { Card } from "@/lib/api";

type CardTileProps = {
  card: Card;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
};

export function CardTile({ card, onClick }: CardTileProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `card-${card.id}`, data: { type: "card", card } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? "transform 200ms cubic-bezier(0.25, 1, 0.5, 1)",
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-xl bg-surface-2 transition-shadow hover:shadow-md ${
        isDragging ? "z-10 shadow-xl ring-1 ring-primary/30" : ""
      }`}
      {...attributes}
      {...listeners}
    >
      <button
        type="button"
        className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        onClick={onClick}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <IssueCardFace card={card} />
      </button>
    </div>
  );
}
