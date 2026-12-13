"use client";

import React, { useState } from "react";
import {
  ArrowLeftRight,
  Bookmark,
  Loader2,
  Mail,
  MessageSquarePlus,
  Trash2,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { Badge } from "@/components/ui/Badge";
import { getScoreVariant } from "@/lib/matching";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import type { ScreeningStatus } from "@/types/scout";

interface ShortlistTableProps {
  projectIdFilter: string;
  compareIds: string[];
  onToggleCompare: (expertId: string) => void;
  onGoToCompare: () => void;
  onMoveToOutreach: (expertId: string, projectId: string) => void;
}

const STATUS_LABELS: Record<ScreeningStatus, string> = {
  to_screen: "To screen",
  questions_ready: "Questions ready",
  approved_for_outreach: "Approved for outreach",
  scheduled: "Scheduled",
};

export function ShortlistTable({
  projectIdFilter,
  compareIds,
  onToggleCompare,
  onGoToCompare,
  onMoveToOutreach,
}: ShortlistTableProps) {
  const {
    shortlist,
    experts,
    projects,
    activeByok,
    updateShortlistEntry,
    removeFromShortlist,
    setInspectedExpertId,
    saveExpertScreeningQuestions,
    pushToast,
  } = useScout();

  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<{
    expertId: string;
    projectId: string;
    name: string;
  } | null>(null);

  const entries = shortlist.filter(
    (s) => projectIdFilter === "all" || s.projectId === projectIdFilter
  );

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No shortlisted experts yet"
        description="Explore discovered experts and shortlist the strongest candidates to compare backgrounds, add notes, and prepare outreach."
      />
    );
  }

  const handleGenerateQuestions = async (expertId: string, projectId: string) => {
    const expert = experts.find((e) => e.id === expertId);
    const project = projects.find((p) => p.id === projectId);
    if (!expert) return;
    setGeneratingId(expertId);
    try {
      const res = await fetch("/api/ai/screening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertName: expert.name,
          expertTitle: expert.title,
          expertCompany: expert.company,
          researchObjective:
            project?.criteria.objective ?? "Understand digital banking adoption.",
          informationGaps: expert.informationGaps,
          byok: activeByok,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      saveExpertScreeningQuestions(expert.id, data.questions, projectId);
    } catch {
      pushToast({
        title: "Could not regenerate questions",
        variant: "error",
      });
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {compareIds.length >= 2 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 animate-fade-in">
          <span className="text-[13px] text-[var(--text-primary)]">
            <strong className="font-mono">{compareIds.length}</strong> experts selected for
            side-by-side comparison.
          </span>
          <button
            type="button"
            onClick={onGoToCompare}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>Compare selected</span>
          </button>
        </div>
      ) : null}

      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
        {entries.map((entry) => {
          const expert = experts.find((e) => e.id === entry.expertId);
          if (!expert) return null;
          const isCompared = compareIds.includes(expert.id);

          return (
            <div key={entry.id} className="p-5 transition-colors hover:bg-[var(--bg-subtle)]/40">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                {/* Left summary */}
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                      <input
                        type="checkbox"
                        checked={isCompared}
                        onChange={() => onToggleCompare(expert.id)}
                        className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--action-primary)]"
                        aria-label={`Compare ${expert.name}`}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setInspectedExpertId(expert.id)}
                      className="text-left text-[15px] font-semibold text-[var(--text-primary)] hover:underline"
                    >
                      {expert.name}
                    </button>
                    <Badge variant={getScoreVariant(expert.matchScore)}>
                      <span className="font-mono">{expert.matchScore}%</span>
                    </Badge>
                    <span className="text-[12.5px] text-[var(--text-secondary)]">
                      {expert.title} · {expert.company} · {expert.location}
                    </span>
                  </div>

                  <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-medium text-[var(--text-primary)]">Relevance: </span>
                    {expert.researchRelevance}
                  </p>

                  {/* Consultant notes */}
                  <div className="pt-1">
                    <label className="sr-only" htmlFor={`notes-${entry.id}`}>
                      Notes for {expert.name}
                    </label>
                    <input
                      id={`notes-${entry.id}`}
                      type="text"
                      value={entry.notes}
                      onChange={(e) =>
                        updateShortlistEntry(entry.id, { notes: e.target.value })
                      }
                      placeholder="Add team notes, conflict checks, or scheduling context..."
                      className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Right controls */}
                <div className="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                  <select
                    value={entry.screeningStatus}
                    onChange={(e) =>
                      updateShortlistEntry(entry.id, {
                        screeningStatus: e.target.value as ScreeningStatus,
                      })
                    }
                    aria-label={`Screening status for ${expert.name}`}
                    className="h-8 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] focus:outline-none"
                  >
                    {Object.entries(STATUS_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleGenerateQuestions(expert.id, entry.projectId)}
                      disabled={generatingId === expert.id}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                    >
                      {generatingId === expert.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <MessageSquarePlus className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                      )}
                      <span>Questions ({entry.screeningQuestions.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onMoveToOutreach(expert.id, entry.projectId)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-2.5 text-[12px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Outreach</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmRemove({
                          expertId: expert.id,
                          projectId: entry.projectId,
                          name: expert.name,
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition-colors hover:border-[var(--status-danger-border)] hover:text-[var(--status-danger)]"
                      aria-label={`Remove ${expert.name} from shortlist`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Screening questions preview */}
              {entry.screeningQuestions.length > 0 ? (
                <div className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Screening questions
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[12px] text-[var(--text-secondary)]">
                    {entry.screeningQuestions.slice(0, 2).map((q, idx) => (
                      <li key={idx}>· {q}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <ConfirmationDialog
        open={Boolean(confirmRemove)}
        title="Remove expert from shortlist?"
        description={
          confirmRemove
            ? `Remove ${confirmRemove.name} from this shortlist? You can always re-add them from Expert Discovery.`
            : ""
        }
        confirmLabel="Remove"
        destructive
        onCancel={() => setConfirmRemove(null)}
        onConfirm={() => {
          if (confirmRemove) {
            removeFromShortlist(confirmRemove.expertId, confirmRemove.projectId);
          }
          setConfirmRemove(null);
        }}
      />
    </div>
  );
}
