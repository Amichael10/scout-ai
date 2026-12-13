"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { WorkflowStep, WorkflowStepStatus } from "@/types/scout";

function stepStatusMeta(status: WorkflowStepStatus) {
  switch (status) {
    case "completed":
      return {
        label: "Completed",
        variant: "success" as const,
        Icon: CheckCircle2,
        iconClass: "text-[var(--status-success)]",
      };
    case "in_progress":
      return {
        label: "In progress",
        variant: "neutral" as const,
        Icon: Loader2,
        iconClass: "text-[var(--text-primary)] animate-spin",
      };
    case "needs_attention":
      return {
        label: "Needs attention",
        variant: "warning" as const,
        Icon: AlertCircle,
        iconClass: "text-[var(--status-warning)]",
      };
    case "failed":
      return {
        label: "Failed",
        variant: "danger" as const,
        Icon: XCircle,
        iconClass: "text-[var(--status-danger)]",
      };
    default:
      return {
        label: "Pending",
        variant: "outline" as const,
        Icon: Circle,
        iconClass: "text-[var(--text-muted)]",
      };
  }
}

export function WorkflowTimeline({
  steps,
  embedded = false,
}: {
  steps: WorkflowStep[];
  embedded?: boolean;
}) {
  return (
    <div
      className={`divide-y divide-[var(--border)] ${
        embedded
          ? ""
          : "rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]"
      }`}
    >
      {steps.map((step) => {
        const meta = stepStatusMeta(step.status);
        const Icon = meta.Icon;
        return (
          <div
            key={step.id}
            className={`flex items-start justify-between gap-4 px-4 py-3.5 transition-colors ${
              step.status === "in_progress" || step.status === "needs_attention"
                ? "bg-[var(--bg-subtle)]/70"
                : ""
            }`}
          >
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 font-mono text-[11px] font-medium text-[var(--text-muted)]">
                {step.number}
              </span>
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${meta.iconClass}`} strokeWidth={1.75} />
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                  {step.title}
                </p>
                <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                  {step.detail || step.description}
                </p>
              </div>
            </div>

            <Badge variant={meta.variant} className="shrink-0">
              {meta.label}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}
