"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  MessageSquareWarning,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  getExpertCertaintySummary,
  getScorePillClasses,
  matchStrengthLabel,
  splitCriterionEvidence,
} from "@/lib/matching";
import type { CriterionEvaluation, ExpertProfile, MatchStrength } from "@/types/scout";

function strengthVariant(strength: MatchStrength) {
  switch (strength) {
    case "strong":
      return "success" as const;
    case "good":
      return "info" as const;
    case "partial":
      return "warning" as const;
    case "gap":
      return "danger" as const;
  }
}

interface MatchExplanationProps {
  expert: ExpertProfile;
  onChallengeCriterion?: (input: {
    criterionName: string;
    status: "confirmed" | "challenged";
    adjustedScore?: number;
    note?: string;
    learnedRule?: string;
  }) => void;
}

export function MatchExplanation({ expert, onChallengeCriterion }: MatchExplanationProps) {
  const certainty = getExpertCertaintySummary(expert);
  const { provenance } = certainty;
  const [editingCriterion, setEditingCriterion] = useState<string | null>(null);
  const [draftScore, setDraftScore] = useState<number>(0);
  const [draftNote, setDraftNote] = useState("");
  const [draftRule, setDraftRule] = useState("");

  const totalMax =
    expert.whyMatch.criteriaBreakdown.reduce((acc, c) => acc + (c.maxScore ?? 25), 0) || 100;
  const totalEarned = expert.whyMatch.criteriaBreakdown.reduce(
    (acc, c) => acc + (c.score ?? 0),
    0
  );

  const openChallenge = (item: CriterionEvaluation) => {
    setEditingCriterion(item.criterion);
    setDraftScore(item.score ?? Math.round((item.maxScore ?? 25) * 0.7));
    setDraftNote(item.userOverride?.note ?? "");
    setDraftRule("");
  };

  return (
    <div className="space-y-6">
      {/* Honest Provenance Disclaimer */}
      <div
        className={`flex items-start gap-2.5 border p-3.5 text-[12px] ${
          provenance.kind === "exa" || provenance.kind === "firecrawl"
            ? "border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--text-primary)]"
            : "border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--text-primary)]"
        }`}
      >
        {provenance.kind === "exa" || provenance.kind === "firecrawl" ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" />
        ) : (
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em]">
              {provenance.shortLabel}
            </span>
            {expert.sourceUrl ? (
              <a
                href={expert.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--status-success)] hover:underline"
              >
                <span>Open source URL</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
          </div>
          <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
            {provenance.disclaimer}
          </p>
        </div>
      </div>

      {/* Transparent Score Formula + Uncertainty Breakdown Card */}
      <div className="border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
              Inspectable scoring math
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className={`px-2 py-0.5 font-mono text-[14px] font-bold tabular-nums ${getScorePillClasses(expert.matchScore)}`}
              >
                {totalEarned} / {totalMax} pts ({expert.matchScore}%)
              </span>
              <span className="text-[12px] text-[var(--text-secondary)]">
                Sum of weighted criteria below
              </span>
            </div>
          </div>

          {/* 4-Category Epistemic Count Summary */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
            <span className="border border-[var(--status-success-border)] bg-[var(--status-success-bg)] px-2 py-0.5 text-[var(--status-success)]">
              {certainty.citedCount} {provenance.isSample ? "sample" : "cited"}
            </span>
            <span className="border border-blue-200/90 bg-blue-50 px-2 py-0.5 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
              {certainty.inferredCount} inferred
            </span>
            <span className="border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] px-2 py-0.5 text-[var(--status-warning)]">
              {certainty.unverifiedCount} unverified
            </span>
            <span className="border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-2 py-0.5 text-[var(--status-danger)]">
              {certainty.missingCount} missing
            </span>
          </div>
        </div>

        {/* Mini visual criterion point distribution */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-3 sm:grid-cols-4">
          {expert.whyMatch.criteriaBreakdown.map((item) => {
            const earned = item.score ?? 0;
            const max = item.maxScore ?? 25;
            const pct = max > 0 ? Math.round((earned / max) * 100) : 0;
            return (
              <div key={item.criterion} className="min-w-0">
                <div className="flex items-baseline justify-between gap-1 text-[11px]">
                  <span className="truncate text-[var(--text-secondary)]" title={item.criterion}>
                    {item.criterion}
                  </span>
                  <span className="shrink-0 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {earned}/{max}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden bg-[var(--bg-secondary)]">
                  <div
                    className={`h-full transition-all ${
                      pct >= 85
                        ? "bg-[var(--status-success)]"
                        : pct >= 70
                          ? "bg-blue-500"
                          : pct >= 45
                            ? "bg-[var(--status-warning)]"
                            : "bg-[var(--status-danger)]"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Recommendation callout */}
      <div className="border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.05em] text-[var(--text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--scout-emerald-deep)]" strokeWidth={1.75} />
            <span>AI evaluation summary</span>
          </div>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">Decision support</span>
        </div>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--text-primary)]">
          “{expert.whyMatch.recommendation}”
        </p>
        <p className="mt-2.5 border-t border-[var(--border)] pt-2.5 text-[12px] leading-relaxed text-[var(--text-secondary)]">
          <strong className="font-medium text-[var(--text-primary)]">Uncertainty note: </strong>
          {expert.whyMatch.uncertaintyNote}
        </p>
      </div>

      {/* Criterion-by-criterion breakdown with 4-way uncertainty + Challenge action */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Criterion-by-criterion evidence &amp; challenges
          </h4>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            Click &ldquo;Challenge&rdquo; on any score Scout got wrong
          </span>
        </div>

        <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--bg-surface)]">
          {expert.whyMatch.criteriaBreakdown.map((item) => {
            const buckets = splitCriterionEvidence(item);
            const earned = item.score ?? 0;
            const max = item.maxScore ?? 25;
            const isEditing = editingCriterion === item.criterion;

            return (
              <div key={item.criterion} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {item.criterion}
                    </span>
                    <span className="border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11.5px] font-semibold tabular-nums text-[var(--text-primary)]">
                      {earned} / {max} pts
                    </span>
                    <Badge variant={strengthVariant(item.strength)}>
                      {matchStrengthLabel(item.strength)}
                    </Badge>
                    {item.userOverride ? (
                      <Badge
                        variant={
                          item.userOverride.status === "challenged" ? "warning" : "success"
                        }
                      >
                        {item.userOverride.status === "challenged"
                          ? "Challenged by you"
                          : "Confirmed by you"}
                      </Badge>
                    ) : null}
                  </div>

                  {onChallengeCriterion ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onChallengeCriterion({
                            criterionName: item.criterion,
                            status: "confirmed",
                            adjustedScore: earned,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                        title="Confirm this criterion evaluation as accurate"
                      >
                        <Check className="h-3 w-3 text-[var(--status-success)]" />
                        <span>Confirm</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditingCriterion(null) : openChallenge(item)
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--status-warning-border)] hover:text-[var(--status-warning)]"
                      >
                        <MessageSquareWarning className="h-3 w-3" />
                        <span>{isEditing ? "Close" : "Challenge"}</span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {item.userOverride?.note ? (
                  <div className="mt-2 border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] px-3 py-1.5 text-[12px] text-[var(--text-primary)]">
                    <span className="font-mono text-[10.5px] font-semibold uppercase text-[var(--status-warning)]">
                      Reviewer correction:{" "}
                    </span>
                    {item.userOverride.note}
                  </div>
                ) : null}

                {/* Inline Challenge / Correction Editor */}
                {isEditing && onChallengeCriterion ? (
                  <div className="mt-3 space-y-3 border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3.5 animate-fade-in">
                    <div>
                      <div className="flex items-center justify-between text-[12px]">
                        <label
                          htmlFor={`challenge-score-${item.criterion}`}
                          className="font-medium text-[var(--text-primary)]"
                        >
                          Adjust criterion score
                        </label>
                        <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                          {draftScore} / {max} pts
                        </span>
                      </div>
                      <input
                        id={`challenge-score-${item.criterion}`}
                        type="range"
                        min={0}
                        max={max}
                        value={draftScore}
                        onChange={(e) => setDraftScore(Number(e.target.value))}
                        className="mt-1.5 w-full accent-[var(--scout-emerald-deep)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--text-secondary)]">
                        Why is the AI score off?
                      </label>
                      <input
                        type="text"
                        value={draftNote}
                        onChange={(e) => setDraftNote(e.target.value)}
                        placeholder="e.g. Focused on consumer retail apps rather than B2B SME acquiring"
                        className="mt-1 h-8 w-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--text-secondary)]">
                        Optional rule to apply across this project
                      </label>
                      <input
                        type="text"
                        value={draftRule}
                        onChange={(e) => setDraftRule(e.target.value)}
                        placeholder="e.g. Avoid pure B2C consumer wallet designers"
                        className="mt-1 h-8 w-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCriterion(null)}
                        className="cursor-pointer border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1 text-[11.5px] text-[var(--text-secondary)]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onChallengeCriterion({
                            criterionName: item.criterion,
                            status: "challenged",
                            adjustedScore: draftScore,
                            note: draftNote,
                            learnedRule: draftRule,
                          });
                          setEditingCriterion(null);
                        }}
                        className="cursor-pointer bg-[var(--action-primary)] px-3 py-1 text-[11.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
                      >
                        Save override &amp; recalculate
                      </button>
                    </div>
                  </div>
                ) : null}

                <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {item.summary}
                </p>

                {/* 4 Distinct Uncertainty Buckets */}
                <div className="mt-3 space-y-2">
                  {buckets.sourceCited.length > 0 ? (
                    <div className="border border-[var(--status-success-border)]/70 bg-[var(--status-success-bg)]/60 px-3 py-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--status-success)]">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{provenance.evidenceHeading}</span>
                      </div>
                      <ul className="mt-1 space-y-0.5 text-[12px] text-[var(--text-primary)]">
                        {buckets.sourceCited.map((ev) => (
                          <li key={ev}>· {ev}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {buckets.aiInferred.length > 0 ? (
                    <div className="border border-blue-200/80 bg-blue-50/50 px-3 py-2 dark:border-blue-500/25 dark:bg-blue-500/10">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-blue-700 dark:text-blue-300">
                        <Sparkles className="h-3 w-3" />
                        <span>AI-inferred information</span>
                      </div>
                      <ul className="mt-1 space-y-0.5 text-[12px] text-[var(--text-secondary)]">
                        {buckets.aiInferred.map((inf) => (
                          <li key={inf}>· {inf}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {buckets.unverified.length > 0 ? (
                    <div className="border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] px-3 py-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--status-warning)]">
                        <HelpCircle className="h-3 w-3" />
                        <span>Unverified claims (claimed, not independently confirmed)</span>
                      </div>
                      <ul className="mt-1 space-y-0.5 text-[12px] text-[var(--text-primary)]">
                        {buckets.unverified.map((uv) => (
                          <li key={uv}>· {uv}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {buckets.missing.length > 0 ? (
                    <div className="border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3 py-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--status-danger)]">
                        <AlertTriangle className="h-3 w-3" />
                        <span>Missing information (absent from profile — probe in screening)</span>
                      </div>
                      <ul className="mt-1 space-y-0.5 text-[12px] text-[var(--text-primary)]">
                        {buckets.missing.map((gap) => (
                          <li key={gap}>· {gap}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overall information gaps */}
      {expert.informationGaps.length > 0 ? (
        <div className="border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h4 className="flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            <AlertCircle className="h-3.5 w-3.5 text-[var(--status-warning)]" />
            <span>Key unknowns to probe before outreach</span>
          </h4>
          <ul className="mt-2.5 space-y-1.5 text-[13px] text-[var(--text-secondary)]">
            {expert.informationGaps.map((gap) => (
              <li key={gap} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--status-warning)]" />
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
