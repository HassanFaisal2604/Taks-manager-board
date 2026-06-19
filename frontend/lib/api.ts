import { apiRequest } from "@/lib/api-request";

export type Comment = {
  id: number;
  body: string;
  created_at: string;
};

export type Card = {
  id: number;
  column: number;
  title: string;
  description: string;
  position: number;
  color: string;
  created_at: string;
  updated_at: string;
  comment_count: number;
  issue_id: number | null;
  issue_key: string | null;
  priority: string | null;
  column_title: string;
  board_title: string;
};

export type Column = {
  id: number;
  board: number;
  title: string;
  position: number;
  color: string;
  cards: Card[];
};

export type Board = {
  id: number;
  title: string;
  created_at: string;
  columns: Column[];
};

export function fetchBoard(): Promise<Board> {
  return apiRequest<Board>("/board");
}

export function createCard(data: {
  column: number;
  title: string;
  description?: string;
  color?: string;
}): Promise<Card> {
  return apiRequest<Card>("/cards", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function createColumn(title: string, color?: string): Promise<Column> {
  return apiRequest<Column>("/columns", {
    method: "POST",
    body: JSON.stringify(color ? { title, color } : { title }),
  });
}

export function updateCard(
  id: number,
  data: Partial<Pick<Card, "title" | "description" | "column" | "position" | "color">>
): Promise<Card> {
  return apiRequest<Card>(`/cards/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function updateColumn(
  id: number,
  data: Partial<Pick<Column, "title" | "position" | "color">>
): Promise<Column> {
  return apiRequest<Column>(`/columns/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteCard(id: number): Promise<void> {
  return apiRequest<void>(`/cards/${id}`, { method: "DELETE" });
}

export function fetchComments(cardId: number): Promise<Comment[]> {
  return apiRequest<Comment[]>(`/cards/${cardId}/comments`);
}

export function createComment(cardId: number, body: string): Promise<Comment> {
  return apiRequest<Comment>(`/cards/${cardId}/comments`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}
