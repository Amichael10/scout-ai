"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { AIActivityItem } from "@/types/scout";

export function AIActivityFeed({
  items,
  embedded = false,
}: {
  items: AIActivityItem[];
  embedded?: boolean;
}) {
  const [expanded, setExpanded] = useState(true);
  const [openDetails, setOpenDetails] = useState<Record<string, boolean>>({});
  const latestItem = items[items.length - 1];

  const toggleDetail = (id: string) => {
    setOpenDetails((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className={
        embedded
          ? "border-t border-[var(--border)] bg-[var(--bg-subtle)]/40"
          : "rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]"
      }
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-subtle)]"
        aria-expanded={expanded}
      >
        <div className="flex min-w-0 items-center gap-2">
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
          )}
          <span className="shrink-0 text-[12.5px] font-medium text-[var(--text-primary)]">
            AI activity log
          </span>
          {!expanded && latestItem ? (
            <span className="truncate text-[12px] text-[var(--text-muted)]">
              · {latestItem.message}
            </span>
          ) : null}
        </div>
        <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
          {items.length} entries
        </span>
      </button>

      {expanded ? (
        <div className="max-h-80 divide-y divide-[var(--border)] overflow-y-auto border-t border-[var(--border)]">
          {items.map((item) => {
            const hasDetail = Boolean(item.detail);
            const isOpen = Boolean(openDetails[item.id]);
            return (
              <div key={item.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span className="mt-0.5 shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
                      [{item.stepNumber}]
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-[13px] leading-snug ${
                          item.kind === "error"
                            ? "text-[var(--status-danger)]"
                            : item.kind === "warning"
                              ? "text-[var(--status-warning)]"
                              : "text-[var(--text-primary)]"
                        }`}
                      >
                        {item.message}
                      </p>
                      {hasDetail && isOpen ? (
                        <p className="mt-1.5 rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1.5 text-[12px] text-[var(--text-secondary)]">
                          {item.detail}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {hasDetail ? (
                      <button
                        type="button"
                        onClick={() => toggleDetail(item.id)}
                        className="text-[11px] text-[var(--text-secondary)] underline-offset-2 hover:text-[var(--text-primary)] hover:underline"
                      >
                        {isOpen ? "Hide" : "Details"}
                      </button>
                    ) : null}
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {item.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
