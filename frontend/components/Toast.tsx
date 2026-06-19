"use client";

import { useEffect } from "react";

export type ToastMessage = {
  id: number;
  text: string;
  type?: "success" | "error";
};

type ToastProps = {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
};

export function ToastContainer({ toasts, onDismiss }: ToastProps) {
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: number) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      className={`toast-enter pointer-events-auto flex items-center gap-2 rounded-lg border px-4 py-3 text-sm shadow-lg ${
        toast.type === "error"
          ? "border-red-500/40 bg-surface-2 text-ink"
          : "border-success/40 bg-surface-2 text-ink"
      }`}
      role="status"
    >
      {toast.type !== "error" && (
        <span className="text-success" aria-hidden>
          ✓
        </span>
      )}
      {toast.text}
    </div>
  );
}
