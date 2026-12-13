"use client";

import React from "react";

type BadgeVariant = "neutral" | "outline" | "success" | "info" | "warning" | "danger";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    "bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-transparent",
  outline:
    "bg-transparent text-[var(--text-secondary)] border border-[var(--border)]",
  success:
    "bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)]",
  info:
    "border border-blue-200/90 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  warning:
    "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border border-[var(--status-warning-border)]",
  danger:
    "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)]",
};

export function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium tracking-[0.01em] whitespace-nowrap ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
