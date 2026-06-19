const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

export type IssuePriority = "low" | "medium" | "high";

export type Issue = {
  id: number;
  title: string;
  description: string;
  priority: IssuePriority;
  column: number;
  column_title: string;
  created_at: string;
  updated_at: string;
  card_id: number | null;
};

export type CreateIssueInput = {
  title: string;
  description?: string;
  priority: IssuePriority;
  column: number;
};

export type UpdateIssueInput = Partial<CreateIssueInput>;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (options?.body) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...headers, ...(options?.headers as Record<string, string>) },
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const message =
      typeof data === "object" && data !== null
        ? JSON.stringify(data)
        : text || res.statusText;
    throw new Error(message);
  }

  return data as T;
}

export function createIssue(input: CreateIssueInput): Promise<Issue> {
  return request<Issue>("/issues/", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateIssue(id: number, input: UpdateIssueInput): Promise<Issue> {
  return request<Issue>(`/issues/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export const PRIORITY_LABELS: Record<IssuePriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
