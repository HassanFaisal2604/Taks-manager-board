import { apiRequest } from "@/lib/api-request";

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

export function createIssue(input: CreateIssueInput): Promise<Issue> {
  return apiRequest<Issue>("/issues", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateIssue(id: number, input: UpdateIssueInput): Promise<Issue> {
  return apiRequest<Issue>(`/issues/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export const PRIORITY_LABELS: Record<IssuePriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
