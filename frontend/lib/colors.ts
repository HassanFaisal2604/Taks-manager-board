import type { CSSProperties } from "react";

export const COLUMN_COLORS = [
  "#5e6ad2",
  "#828fff",
  "#7a7fad",
  "#27a644",
  "#e8b339",
  "#e5484d",
  "#9b8afb",
  "#3ecf8e",
] as const;

export const CARD_COLORS = [
  "",
  "#5e6ad2",
  "#828fff",
  "#27a644",
  "#e8b339",
  "#e5484d",
  "#9b8afb",
  "#3ecf8e",
] as const;

export function colorStyle(hex: string | undefined): CSSProperties {
  if (!hex) return {};
  return {
    borderLeftColor: hex,
    borderLeftWidth: "3px",
  };
}

export function columnAccentStyle(hex: string): CSSProperties {
  return {
    boxShadow: `inset 0 3px 0 0 ${hex}`,
  };
}
