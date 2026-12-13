"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Check,
  ExternalLink,
  Flag,
  Globe,
  Loader2,
  Mail,
  MapPin,
  MessageSquarePlus,
  RefreshCw,
  X,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { Badge } from "@/components/ui/Badge";
import { ExpertAvatar } from "@/components/experts/ExpertAvatar";
import { MatchExplanation } from "@/components/experts/MatchExplanation";
import { getScorePillClasses } from "@/lib/matching";
import type { ExpertProfile } from "@/types/scout";

export function ExpertProfilePanel() {
  const { inspectedExpertId, setInspectedExpertId, experts } = useScout();
  const expert = experts.find((e) => e.id === inspectedExpertId) ?? null;

  useEffect(() => {
    if (!inspectedExpertId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectedExpertId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectedExpertId, setInspectedExpertId]);

  if (!expert) return null;

  return <ExpertProfilePanelBody key={expert.id} expert={expert} />;
}

function ExpertProfilePanelBody({ expert }: { expert: ExpertProfile }) {
  const router = useRouter();
  const {
    setInspectedExpertId,
    projects,
    activeByok,
    aiStatus,
    isShortlisted,
    addToShortlist,
    removeFromShortlist,
    toggleExpertFlag,
    updateExpertEnrichment,
    saveExpertScreeningQuestions,
    ensureOutreachDraft,
    pushToast,
  } = useScout();

  const [activeTab, setActiveTab] = useState<"why" | "profile" | "screening">("why");
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [questions, setQuestions] = useState<string[]>(expert.defaultScreeningQuestions);
  const [questionsError, setQuestionsError] = useState<string | null>(null);

  const shortlisted = isShortlisted(expert.id);
  const primaryProject = projects[0];

  const handleGenerateQuestions = async () => {
    setGeneratingQuestions(true);
    setQuestionsError(null);
    setActiveTab("screening");
    try {
      const res = await fetch("/api/ai/screening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertName: expert.name,
          expertTitle: expert.title,
          expertCompany: expert.company,
          researchObjective:
            primaryProject?.criteria.objective ??
            "Understand digital banking adoption and payment dynamics.",
          informationGaps: expert.informationGaps,
          byok: activeByok,
        }),
      });
      if (!res.ok) throw new Error("Failed to generate screening questions.");
      const data = await res.json();
      setQuestions(data.questions);
      saveExpertScreeningQuestions(expert.id, data.questions);
    } catch (err) {
      setQuestionsError(err instanceof Error ? err.message : "Could not generate questions.");
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const handlePrepareOutreach = () => {
    if (!shortlisted) {
      addToShortlist(expert.id);
    }
    ensureOutreachDraft(expert.id);
    setInspectedExpertId(null);
    router.push("/shortlists?tab=outreach");
  };

  const handleEnrichSource = async () => {
    if (!expert.sourceUrl) return;
    setEnriching(true);
    setActiveTab("profile");
    try {
      const res = await fetch("/api/search/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: expert.sourceUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Firecrawl enrichment failed.");
      updateExpertEnrichment(expert.id, data.markdown, data.imageUrl);
    } catch (err) {
      pushToast({
        title: "Could not scrape source URL",
        description: err instanceof Error ? err.message : "Target site may restrict scraping.",
        variant: "warning",
      });
    } finally {
      setEnriching(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`Expert profile: ${expert.name}`}
      onClick={() => setInspectedExpertId(null)}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-[var(--border-strong)] bg-[var(--bg-main)] shadow-[var(--shadow-popover)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-[var(--border)] bg-[var(--bg-surface)] px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3.5">
              <ExpertAvatar name={expert.name} imageUrl={expert.imageUrl} size="lg" />
              <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  {expert.name}
                </h2>
                {expert.flaggedForReview ? <Badge variant="warning">Flagged for review</Badge> : null}
              </div>
              <p className="mt-0.5 text-[13.5px] text-[var(--text-secondary)]">
                {expert.title} · {expert.company}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[12px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  {expert.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  {expert.yearsExperience} years experience
                </span>
                {expert.sourceUrl ? (
                  <a
                    href={expert.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--status-success)] hover:underline"
                  >
                    <span>View source profile</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className={`rounded-lg px-3 py-1.5 text-right ${getScorePillClasses(expert.matchScore)}`}>
                <div className="font-mono text-base font-semibold">
                  {expert.matchScore}%
                </div>
                <div className="text-[10.5px] opacity-85">
                  {expert.matchLabel}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedExpertId(null)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Close profile panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Action bar */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                shortlisted ? removeFromShortlist(expert.id) : addToShortlist(expert.id)
              }
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                shortlisted
                  ? "border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  : "bg-[var(--action-primary)] text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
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
                  <span>Add to shortlist</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleGenerateQuestions}
              disabled={generatingQuestions}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:opacity-50"
            >
              {generatingQuestions ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <MessageSquarePlus className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              )}
              <span>Generate screening questions</span>
            </button>

            <button
              type="button"
              onClick={handlePrepareOutreach}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              <Mail className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>Prepare outreach</span>
            </button>

            {expert.sourceUrl && aiStatus.firecrawlAvailable ? (
              <button
                type="button"
                onClick={handleEnrichSource}
                disabled={enriching}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:opacity-50"
              >
                {enriching ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Globe className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                )}
                <span>Enrich via Firecrawl</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => toggleExpertFlag(expert.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12.5px] transition-colors ${
                expert.flaggedForReview
                  ? "border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning)]"
                  : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
              title="Flag for human review"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{expert.flaggedForReview ? "Flagged" : "Flag"}</span>
            </button>
          </div>

          {/* Sub-navigation */}
          <div className="mt-4 flex gap-1 border-t border-[var(--border)] pt-3">
            {(
              [
                { id: "why", label: "Why this match?" },
                { id: "profile", label: "Full profile" },
                { id: "screening", label: `Screening (${questions.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === "why" ? <MatchExplanation expert={expert} /> : null}

          {activeTab === "profile" ? (
            <div className="space-y-6">
              <div>
                <h4 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Executive summary
                </h4>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                  {expert.bio}
                </p>
              </div>

              {expert.enrichedSummary ? (
                <div className="rounded-xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-4">
                  <h4 className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--status-success)]">
                    Live Firecrawl page extract
                  </h4>
                  <pre className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap font-sans text-[12.5px] leading-relaxed text-[var(--text-primary)]">
                    {expert.enrichedSummary}
                  </pre>
                </div>
              ) : null}

              <div>
                <h4 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Career history
                </h4>
                <div className="mt-3 space-y-3">
                  {expert.careerHistory.map((item) => (
                    <div
                      key={`${item.role}-${item.company}`}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[13.5px] font-medium text-[var(--text-primary)]">
                          {item.role}
                        </span>
                        <span className="font-mono text-[11.5px] text-[var(--text-muted)]">
                          {item.period}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                        {item.company} · {item.location}
                      </p>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                        {item.highlight}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
                  <h4 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Industries
                  </h4>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {expert.industries.map((ind) => (
                      <Badge key={ind} variant="outline">
                        {ind}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
                  <h4 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Verified skills
                  </h4>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {expert.skills.map((skill) => (
                      <Badge key={skill} variant="neutral">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "screening" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-[13.5px] font-medium text-[var(--text-primary)]">
                    Tailored screening questions
                  </h4>
                  <p className="text-[12px] text-[var(--text-secondary)]">
                    Designed to validate fit and resolve identified information gaps before scheduling.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateQuestions}
                  disabled={generatingQuestions}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                >
                  <RefreshCw className={`h-3 w-3 ${generatingQuestions ? "animate-spin" : ""}`} />
                  <span>Regenerate</span>
                </button>
              </div>

              {questionsError ? (
                <div className="rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3.5 py-2.5 text-[12.5px] text-[var(--status-danger)]">
                  {questionsError}
                </div>
              ) : null}

              <div className="space-y-2.5">
                {questions.map((q, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <textarea
                        value={q}
                        onChange={(e) => {
                          const next = [...questions];
                          next[idx] = e.target.value;
                          setQuestions(next);
                        }}
                        rows={2}
                        className="w-full resize-none bg-transparent text-[13px] leading-relaxed text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setQuestions((prev) => [...prev, ""])}
                  className="text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  + Add custom question
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveExpertScreeningQuestions(
                      expert.id,
                      questions.filter((q) => q.trim().length > 0)
                    );
                    pushToast({ title: "Questions saved to expert profile", variant: "success" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Save questions</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
