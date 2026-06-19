"use client";

import { useEffect, useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IssueCardFace } from "@/components/IssueCardFace";
import type { Card } from "@/lib/api";

type CardTileProps = {
  card: Card;
  onClick: (e: React.MouseEvent<HTMLElement>) => void;
};

export function CardTile({ card, onClick }: CardTileProps) {
  const suppressClick = useRef(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `card-${card.id}`, data: { type: "card", card } });

  useEffect(() => {
    if (isDragging) suppressClick.current = true;
  }, [isDragging]);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? "transform 200ms cubic-bezier(0.25, 1, 0.5, 1)",
    opacity: isDragging ? 0.35 : 1,
  };

  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    onClick(e);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={handleClick}
      className={`cursor-grab touch-none rounded-xl border border-transparent bg-surface-2 text-left transition-all duration-200 hover:border-hairline hover:bg-surface-3 hover:shadow-md active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus ${
        isDragging ? "z-10 border-primary/40 shadow-xl ring-1 ring-primary/30" : ""
      }`}
    >
      <IssueCardFace card={card} />
    </div>
  );
}
