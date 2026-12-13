"use client";

import React from "react";
import { AlertCircle, ArrowUpRight, MapPin, Users } from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { getScorePillClasses } from "@/lib/matching";

interface ExpertComparisonProps {
  selectedExpertIds: string[];
  onToggleCompare: (expertId: string) => void;
}

export function ExpertComparison({
  selectedExpertIds,
  onToggleCompare,
}: ExpertComparisonProps) {
  const { shortlist, experts, setInspectedExpertId } = useScout();

  const shortlistedExperts = shortlist
    .map((s) => experts.find((e) => e.id === s.expertId))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  const uniqueShortlisted = Array.from(
    new Map(shortlistedExperts.map((e) => [e.id, e])).values()
  );

  const compared =
    selectedExpertIds.length >= 2
      ? uniqueShortlisted.filter((e) => selectedExpertIds.includes(e.id)).slice(0, 3)
      : uniqueShortlisted.slice(0, 3);

  if (compared.length < 2) {
    return (
      <EmptyState
        icon={Users}
        title="Select at least two experts to compare"
        description="Shortlist two or more experts to evaluate industry experience, job history, geography, and information gaps side by side."
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Selector strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-medium text-[var(--text-secondary)]">
          Comparing ({compared.length}/3):
        </span>
        {uniqueShortlisted.map((exp) => {
          const active = compared.some((c) => c.id === exp.id);
          return (
            <button
              key={exp.id}
              type="button"
              onClick={() => onToggleCompare(exp.id)}
              className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                active
                  ? "border-[var(--text-primary)] bg-[var(--action-primary)] text-[var(--action-primary-text)]"
                  : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {exp.name}
            </button>
          );
        })}
      </div>

      {/* Side-by-side comparison columns */}
      <div
        className={`grid gap-4 ${
          compared.length === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3"
        }`}
      >
        {compared.map((expert) => (
          <div
            key={expert.id}
            className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5"
          >
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-4">
                <div>
                  <button
                    type="button"
                    onClick={() => setInspectedExpertId(expert.id)}
                    className="inline-flex items-center gap-1 text-left text-[15.5px] font-semibold text-[var(--text-primary)] hover:underline"
                  >
                    <span>{expert.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </button>
                  <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                    {expert.title}
                  </p>
                  <p className="text-[12px] text-[var(--text-muted)]">{expert.company}</p>
                </div>
                <div className="text-right">
                  <div
                    className={`inline-block rounded-md px-2 py-0.5 font-mono text-sm font-semibold ${getScorePillClasses(expert.matchScore)}`}
                  >
                    {expert.matchScore}%
                  </div>
                  <div className="mt-1 text-[10.5px] text-[var(--text-muted)]">{expert.matchLabel}</div>
                </div>
              </div>

              {/* Geography */}
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Geography
                </div>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-[var(--text-primary)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  {expert.location}
                </p>
              </div>

              {/* Industry experience */}
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Industry experience ({expert.yearsExperience} yrs)
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {expert.industries.map((ind) => (
                    <Badge key={ind} variant="neutral">
                      {ind}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Relevant job history */}
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Relevant job history
                </div>
                <ul className="mt-1.5 space-y-2 text-[12.5px]">
                  {expert.careerHistory.slice(0, 2).map((job) => (
                    <li key={`${job.role}-${job.period}`}>
                      <div className="font-medium text-[var(--text-primary)]">{job.role}</div>
                      <div className="text-[12px] text-[var(--text-secondary)]">
                        {job.company} · <span className="font-mono">{job.period}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technical knowledge */}
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Technical knowledge
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {expert.skills.map((skill) => (
                    <Badge key={skill} variant="outline">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Research relevance */}
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Research relevance
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  {expert.researchRelevance}
                </p>
              </div>
            </div>

            {/* Information gaps */}
            <div className="mt-5 rounded-lg border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--status-warning)]">
                <AlertCircle className="h-3 w-3" />
                <span>Information gaps</span>
              </div>
              <ul className="mt-1.5 space-y-1 text-[12px] text-[var(--text-primary)]">
                {expert.informationGaps.map((gap) => (
                  <li key={gap}>· {gap}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
