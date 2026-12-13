"use client";

import React from "react";
import { AlertCircle, CheckCircle2, HelpCircle, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { matchStrengthLabel } from "@/lib/matching";
import type { ExpertProfile, MatchStrength } from "@/types/scout";

function strengthVariant(strength: MatchStrength) {
  switch (strength) {
    case "strong":
      return "success" as const;
    case "good":
      return "neutral" as const;
    case "partial":
      return "warning" as const;
    case "gap":
      return "danger" as const;
  }
}

export function MatchExplanation({ expert }: { expert: ExpertProfile }) {
  return (
    <div className="space-y-6">
      {/* AI Recommendation callout */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.05em] text-[var(--text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--text-primary)]" strokeWidth={1.75} />
            <span>AI recommendation</span>
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">Decision support</span>
        </div>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--text-primary)]">
          “{expert.whyMatch.recommendation}”
        </p>
        <p className="mt-2.5 border-t border-[var(--border)] pt-2.5 text-[12px] leading-relaxed text-[var(--text-secondary)]">
          {expert.whyMatch.uncertaintyNote}
        </p>
      </div>

      {/* Criterion-by-criterion breakdown */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Why Scout selected this expert
          </h4>
          <span className="text-[11px] text-[var(--text-muted)]">
            Illustrative score · not a guarantee
          </span>
        </div>

        <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
          {expert.whyMatch.criteriaBreakdown.map((item) => (
            <div key={item.criterion} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13.5px] font-medium text-[var(--text-primary)]">
                  {item.criterion}
                </span>
                <Badge variant={strengthVariant(item.strength)}>
                  {matchStrengthLabel(item.strength)}
                </Badge>
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {item.summary}
              </p>

              {/* Evidence vs Inference vs Gaps */}
              <div className="mt-3 space-y-2">
                {item.verifiedEvidence.length > 0 ? (
                  <div className="rounded-lg bg-[var(--bg-subtle)] px-3 py-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      <CheckCircle2 className="h-3 w-3 text-[var(--status-success)]" />
                      <span>Verified profile data (Demo record)</span>
                    </div>
                    <ul className="mt-1 space-y-0.5 text-[12px] text-[var(--text-primary)]">
                      {item.verifiedEvidence.map((ev) => (
                        <li key={ev}>· {ev}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {item.aiInferred.length > 0 ? (
                  <div className="rounded-lg border border-[var(--border)] px-3 py-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      <HelpCircle className="h-3 w-3 text-[var(--text-secondary)]" />
                      <span>AI-inferred assessment</span>
                    </div>
                    <ul className="mt-1 space-y-0.5 text-[12px] text-[var(--text-secondary)]">
                      {item.aiInferred.map((inf) => (
                        <li key={inf}>· {inf}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {item.missingOrUnverified.length > 0 ? (
                  <div className="rounded-lg border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] px-3 py-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--status-warning)]">
                      <AlertCircle className="h-3 w-3" />
                      <span>Missing / needs verification in screening</span>
                    </div>
                    <ul className="mt-1 space-y-0.5 text-[12px] text-[var(--text-primary)]">
                      {item.missingOrUnverified.map((gap) => (
                        <li key={gap}>· {gap}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Overall information gaps */}
      {expert.informationGaps.length > 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h4 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Key unknowns to verify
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
