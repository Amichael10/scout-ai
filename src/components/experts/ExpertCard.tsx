"use client";

import React from "react";
import { ArrowUpRight, Bookmark, BookmarkCheck, Briefcase, ExternalLink, Flag, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ExpertAvatar } from "@/components/experts/ExpertAvatar";
import {
  getExpertCertaintySummary,
  getScorePillClasses,
  getScoreVariant,
} from "@/lib/matching";
import type { ExpertProfile } from "@/types/scout";

interface ExpertCardProps {
  expert: ExpertProfile;
  shortlisted: boolean;
  selected: boolean;
  viewMode: "grid" | "list";
  onToggleSelect: (id: string) => void;
  onToggleShortlist: (id: string) => void;
  onOpenProfile: (id: string) => void;
}

export function ExpertCard({
  expert,
  shortlisted,
  selected,
  viewMode,
  onToggleSelect,
  onToggleShortlist,
  onOpenProfile,
}: ExpertCardProps) {
  const scoreBadge = getScoreVariant(expert.matchScore);
  const certainty = getExpertCertaintySummary(expert);

  if (viewMode === "list") {
    return (
      <div
        className={`group flex flex-col gap-3 rounded-xl border bg-[var(--bg-surface)] px-4 py-3.5 transition-colors duration-150 hover:border-[var(--border-strong)] sm:flex-row sm:items-center sm:justify-between ${
          selected ? "border-[var(--text-primary)]" : "border-[var(--border)]"
        }`}
      >
        <div className="flex min-w-0 items-start gap-3">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect(expert.id)}
            aria-label={`Select ${expert.name}`}
            className="mt-2 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--action-primary)]"
          />
          <ExpertAvatar name={expert.name} imageUrl={expert.imageUrl} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenProfile(expert.id)}
                className="text-left text-[14px] font-medium text-[var(--text-primary)] hover:underline"
              >
                {expert.name}
              </button>
              <span className="text-[12.5px] text-[var(--text-secondary)]">
                {expert.title} · {expert.company}
              </span>
              {expert.flaggedForReview ? (
                <Flag className="h-3 w-3 text-[var(--status-warning)]" />
              ) : null}
            </div>
            <p className="mt-1 line-clamp-1 text-[12.5px] text-[var(--text-secondary)]">
              {expert.oneLineSummary}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11.5px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {expert.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3 w-3" />
                {expert.yearsExperience} yrs
              </span>
              <span className="font-mono text-[10.5px] text-[var(--text-secondary)]">
                {certainty.provenance.shortLabel}
              </span>
              {certainty.uncertaintyItems > 0 ? (
                <span className="font-mono text-[10.5px] text-[var(--status-warning)]">
                  · {certainty.uncertaintyItems} unverified/missing
                </span>
              ) : null}
              <span className="hidden sm:inline">· {expert.industries.slice(0, 3).join(", ")}</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
          <Badge variant={scoreBadge}>
            <span className="font-mono">{expert.matchScore}%</span>
            <span>{expert.matchLabel}</span>
          </Badge>

          <button
            type="button"
            onClick={() => onToggleShortlist(expert.id)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors ${
              shortlisted
                ? "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            }`}
          >
            {shortlisted ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5 text-[var(--status-success)]" />
                <span>Shortlisted</span>
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" />
                <span>Shortlist</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenProfile(expert.id)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
          >
            <span>Inspect</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border bg-[var(--bg-surface)] p-5 transition-colors duration-150 hover:border-[var(--border-strong)] ${
        selected ? "border-[var(--text-primary)]" : "border-[var(--border)]"
      }`}
    >
      <div>
        {/* Top row: selection + avatar + score */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect(expert.id)}
              aria-label={`Select ${expert.name}`}
              className="mt-1.5 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--action-primary)]"
            />
            <ExpertAvatar name={expert.name} imageUrl={expert.imageUrl} size="md" />
            <div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenProfile(expert.id)}
                  className="text-left text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] hover:underline"
                >
                  {expert.name}
                </button>
                {expert.flaggedForReview ? (
                  <Flag className="h-3 w-3 text-[var(--status-warning)]" />
                ) : null}
              </div>
              <p className="mt-0.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
                {expert.title}
              </p>
              <p className="text-[12px] text-[var(--text-muted)]">{expert.company}</p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <span
              className={`inline-block rounded-md px-2 py-0.5 font-mono text-[13px] font-semibold ${getScorePillClasses(expert.matchScore)}`}
            >
              {expert.matchScore}%
            </span>
            <div className="mt-1 text-[10.5px] text-[var(--text-muted)]">{expert.matchLabel}</div>
          </div>
        </div>

        {/* Metadata */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            {expert.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            {expert.yearsExperience} yrs exp
          </span>
        </div>

        {/* Summary */}
        <p className="mt-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {expert.oneLineSummary}
        </p>

        {/* Industries & Live Source */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          {expert.industries.slice(0, 3).map((ind) => (
            <Badge key={ind} variant="neutral">
              {ind}
            </Badge>
          ))}
          {expert.sourceUrl ? (
            <a
              href={expert.sourceUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--status-success-border)] bg-[var(--status-success-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-success)] hover:underline"
            >
              <span>{certainty.provenance.shortLabel}</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ) : (
            <Badge variant={certainty.provenance.isSample ? "outline" : "warning"}>
              {certainty.provenance.shortLabel}
            </Badge>
          )}
          {certainty.uncertaintyItems > 0 ? (
            <Badge variant="warning">
              {certainty.uncertaintyItems} unverified/missing
            </Badge>
          ) : null}
        </div>
      </div>

      {/* Footer actions */}
      <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3.5">
        <button
          type="button"
          onClick={() => onOpenProfile(expert.id)}
          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--text-secondary)]"
        >
          <span>Why this match?</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => onToggleShortlist(expert.id)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
            shortlisted
              ? "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          }`}
        >
          {shortlisted ? (
            <>
              <BookmarkCheck className="h-3.5 w-3.5 text-[var(--status-success)]" />
              <span>Shortlisted</span>
            </>
          ) : (
            <>
              <Bookmark className="h-3.5 w-3.5" />
              <span>Shortlist</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
