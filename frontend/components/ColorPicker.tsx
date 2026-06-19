"use client";

import { CARD_COLORS, COLUMN_COLORS } from "@/lib/colors";

const swatchFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus";

type ColorPickerProps = {
  value: string;
  onChange: (color: string) => void;
  palette?: readonly string[];
  allowNone?: boolean;
};

export function ColorPicker({
  value,
  onChange,
  palette = COLUMN_COLORS,
  allowNone = false,
}: ColorPickerProps) {
  const colors = allowNone ? palette : palette.filter(Boolean);

  return (
    <div className="flex flex-wrap gap-2" role="listbox" aria-label="Choose color">
      {colors.map((color) => (
        <button
          key={color || "none"}
          type="button"
          role="option"
          aria-selected={value === color}
          title={color || "Default"}
          onClick={() => onChange(color)}
          className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${swatchFocus} ${
            value === color
              ? "border-ink ring-2 ring-primary/50"
              : "border-hairline"
          } ${!color ? "bg-surface-3" : ""}`}
          style={color ? { backgroundColor: color } : undefined}
        >
          {!color && (
            <span className="text-[10px] text-ink-subtle">—</span>
          )}
        </button>
      ))}
    </div>
  );
}

export { CARD_COLORS, COLUMN_COLORS };
