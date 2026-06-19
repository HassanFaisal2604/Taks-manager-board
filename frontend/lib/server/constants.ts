export const PRIORITY_COLORS: Record<string, string> = {
  high: "#e5484d",
  medium: "#5e6ad2",
  low: "#8a8f98",
};

export const VALID_PRIORITIES = new Set(["low", "medium", "high"]);

export const DEFAULT_COLUMNS = [
  ["Backlog", "#5e6ad2"],
  ["In Progress", "#828fff"],
  ["Review", "#7a7fad"],
  ["Done", "#27a644"],
] as const;
