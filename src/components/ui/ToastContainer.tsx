"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useScout } from "@/context/ScoutContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useScout();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === "success"
            ? CheckCircle2
            : toast.variant === "error" || toast.variant === "warning"
              ? AlertCircle
              : Info;

        const iconColor =
          toast.variant === "success"
            ? "text-[var(--status-success)]"
            : toast.variant === "error"
              ? "text-[var(--status-danger)]"
              : toast.variant === "warning"
                ? "text-[var(--status-warning)]"
                : "text-[var(--text-secondary)]";

        return (
          <div
            key={toast.id}
            className="flex items-start gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--shadow-popover)] animate-fade-in"
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-[var(--text-primary)]">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                  {toast.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
