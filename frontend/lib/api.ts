const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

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

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (options?.body) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options?.headers as Record<string, string>),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export function fetchBoard(): Promise<Board> {
  return request<Board>("/board/");
}

export function createCard(data: {
  column: number;
  title: string;
  description?: string;
  color?: string;
}): Promise<Card> {
  return request<Card>("/cards/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function createColumn(title: string, color?: string): Promise<Column> {
  return request<Column>("/columns/", {
    method: "POST",
    body: JSON.stringify(color ? { title, color } : { title }),
  });
}

export function updateCard(
  id: number,
  data: Partial<Pick<Card, "title" | "description" | "column" | "position" | "color">>
): Promise<Card> {
  return request<Card>(`/cards/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function updateColumn(
  id: number,
  data: Partial<Pick<Column, "title" | "position" | "color">>
): Promise<Column> {
  return request<Column>(`/columns/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteCard(id: number): Promise<void> {
  return request<void>(`/cards/${id}/`, { method: "DELETE" });
}

export function fetchComments(cardId: number): Promise<Comment[]> {
  return request<Comment[]>(`/cards/${cardId}/comments/`);
}

export function createComment(cardId: number, body: string): Promise<Comment> {
  return request<Comment>(`/cards/${cardId}/comments/`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}
