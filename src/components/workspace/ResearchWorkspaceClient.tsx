"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Edit3,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { Badge } from "@/components/ui/Badge";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { WorkflowTimeline } from "@/components/workspace/WorkflowTimeline";
import { AIActivityFeed } from "@/components/workspace/AIActivityFeed";
import { CriteriaEditor } from "@/components/research/CriteriaEditor";
import { evaluateExpertsForCriteria } from "@/lib/matching";
import type { ResearchCriteria } from "@/types/scout";

export function ResearchWorkspaceClient({ projectId }: { projectId: string }) {
  const {
    projects,
    experts,
    shortlist,
    outreachDrafts,
    activeProviderLabel,
    runLiveDiscoveryForProject,
    pauseWorkflow,
    resumeWorkflow,
    cancelResearch,
    retryFailedStep,
    simulateStepFailure,
    advanceWorkflowStep,
    resolveClarification,
    updateProjectCriteria,
    setInspectedExpertId,
    isShortlisted,
    addToShortlist,
    removeFromShortlist,
  } = useScout();

  const project = projects.find((p) => p.id === projectId);
  const discoveryTriggeredRef = useRef(false);

  const [selectedClarOption, setSelectedClarOption] = useState<string>("balanced");
  const [customClarText, setCustomClarText] = useState("");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [editingCriteria, setEditingCriteria] = useState(false);
  const [draftCriteria, setDraftCriteria] = useState<ResearchCriteria | null>(null);

  // Trigger real AI discovery once when a new project has no discovered experts yet
  useEffect(() => {
    if (
      project &&
      project.status === "running" &&
      project.expertIds.length === 0 &&
      !discoveryTriggeredRef.current
    ) {
      discoveryTriggeredRef.current = true;
      void runLiveDiscoveryForProject(project.id);
    }
  }, [project, runLiveDiscoveryForProject]);

  // Sequential progression for remaining steps once experts are discovered
  useEffect(() => {
    if (!project || project.status !== "running" || project.expertIds.length === 0) return;
    const timer = setInterval(() => {
      advanceWorkflowStep(project.id);
    }, 1800);
    return () => clearInterval(timer);
  }, [project, advanceWorkflowStep]);

  const rankedProjectExperts = useMemo(() => {
    if (!project) return [];
    if (project.expertIds.length === 0) return [];
    const basePool = experts.filter((e) => project.expertIds.includes(e.id));
    return evaluateExpertsForCriteria(basePool, project.criteria, {
      inclusionPreference:
        (project.clarification?.selectedOptionId as
          | "balanced"
          | "strict_inclusion"
          | "broad_digital"
          | undefined) ?? "balanced",
    });
  }, [project, experts]);

  if (!project) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Research project not found"
        description="This workspace may have been removed or reset."
        action={
          <Link
            href="/projects"
            className="rounded-lg bg-[var(--action-primary)] px-4 py-2 text-[13px] font-medium text-[var(--action-primary-text)]"
          >
            Back to research projects
          </Link>
        }
      />
    );
  }

  const hasFailedStep = project.workflowSteps.some((s) => s.status === "failed");
  const projectShortlists = shortlist.filter((s) => s.projectId === project.id);
  const projectPendingOutreach = outreachDrafts.filter(
    (d) => d.projectId === project.id && d.status !== "approved"
  ).length;

  const statusBadge =
    project.status === "completed"
      ? { label: "Completed", variant: "success" as const }
      : project.status === "needs_attention"
        ? { label: "Needs attention", variant: "warning" as const }
        : project.status === "paused"
          ? { label: "Paused", variant: "outline" as const }
          : project.status === "cancelled"
            ? { label: "Cancelled", variant: "danger" as const }
            : { label: "Running", variant: "neutral" as const };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Workspace Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-5 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-2xl">
              {project.title}
            </h1>
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            <Badge variant="outline">
              {project.aiProviderUsed || activeProviderLabel}
            </Badge>
          </div>
          <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
            {project.description}
          </p>
        </div>

        {/* Human control toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {hasFailedStep ? (
            <button
              type="button"
              onClick={() => retryFailedStep(project.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry failed task</span>
            </button>
          ) : null}

          {project.status === "running" || project.status === "needs_attention" ? (
            <button
              type="button"
              onClick={() => pauseWorkflow(project.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              <Pause className="h-3.5 w-3.5" />
              <span>Pause workflow</span>
            </button>
          ) : null}

          {project.status === "paused" ? (
            <button
              type="button"
              onClick={() => resumeWorkflow(project.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Resume workflow</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => {
              setDraftCriteria(structuredClone(project.criteria));
              setEditingCriteria(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit criteria</span>
          </button>

          {project.status !== "completed" && project.status !== "cancelled" && !hasFailedStep ? (
            <button
              type="button"
              onClick={() => simulateStepFailure(project.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[12px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              title="Simulate a transient failure to verify recovery controls"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Test failure</span>
            </button>
          ) : null}

          {project.status !== "cancelled" && project.status !== "completed" ? (
            <button
              type="button"
              onClick={() => setCancelDialogOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--status-danger)] transition-colors hover:bg-[var(--status-danger-bg)]"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Cancel research</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Two-column workspace layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Contextual Clarification Request (Human-in-the-loop) */}
          {project.clarification && !project.clarification.resolved ? (
            <div className="rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-5 animate-fade-in">
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]"
                  strokeWidth={1.75}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--status-warning)]">
                      Clarification needed · Human decision required
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                      Step 04 paused
                    </span>
                  </div>
                  <p className="mt-2 text-[14px] font-medium leading-relaxed text-[var(--text-primary)]">
                    {project.clarification.prompt}
                  </p>
                  <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
                    {project.clarification.context}
                  </p>

                  <div className="mt-4 space-y-2">
                    {project.clarification.options.map((opt) => {
                      const active = selectedClarOption === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                            active
                              ? "border-[var(--text-primary)] bg-[var(--bg-surface)]"
                              : "border-[var(--border)] bg-[var(--bg-surface)]/70 hover:bg-[var(--bg-surface)]"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`clar-${project.id}`}
                            checked={active}
                            onChange={() => setSelectedClarOption(opt.id)}
                            className="mt-1 accent-[var(--action-primary)]"
                          />
                          <div>
                            <div className="text-[13px] font-medium text-[var(--text-primary)]">
                              {opt.label}
                            </div>
                            <div className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                              {opt.description}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  <div className="mt-3">
                    <input
                      type="text"
                      value={customClarText}
                      onChange={(e) => setCustomClarText(e.target.value)}
                      placeholder="Optional note or custom instruction for Scout..."
                      className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    />
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        resolveClarification(project.id, selectedClarOption, customClarText)
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-[var(--action-primary)] px-4 py-2 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Confirm &amp; continue workflow</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Workflow Progress */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Research progress
              </h2>
              <span className="font-mono text-[12px] text-[var(--text-secondary)]">
                {project.progress}% complete
              </span>
            </div>
            <WorkflowTimeline steps={project.workflowSteps} />
          </section>

          {/* AI Activity */}
          <section className="space-y-3">
            <AIActivityFeed items={project.activityLog} />
          </section>

          {/* Discovered Experts Preview */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
                  Top matched experts
                </h2>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  Click any candidate to inspect verified evidence, AI inferences, and information gaps.
                </p>
              </div>
              <Link
                href="/experts"
                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--text-primary)] hover:underline"
              >
                <span>View all experts ({rankedProjectExperts.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
              {rankedProjectExperts.length === 0 ? (
                <div className="space-y-3 p-5">
                  <div className="flex items-center gap-2.5 text-[13px] text-[var(--text-secondary)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--text-primary)] animate-pulse-dot" />
                    <span>
                      {project.status === "running"
                        ? `Generating and evaluating expert profiles via ${project.aiProviderUsed || activeProviderLabel}...`
                        : "No experts discovered for this workspace yet."}
                    </span>
                  </div>
                  {project.status === "running" ? (
                    <div className="space-y-2 pt-1">
                      <div className="h-10 animate-pulse rounded-lg bg-[var(--bg-secondary)]" />
                      <div className="h-10 animate-pulse rounded-lg bg-[var(--bg-secondary)]" />
                    </div>
                  ) : null}
                </div>
              ) : (
                rankedProjectExperts.slice(0, 6).map((expert) => {
                const shortlisted = isShortlisted(expert.id, project.id);
                return (
                  <div
                    key={expert.id}
                    className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-[var(--bg-subtle)]/60 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setInspectedExpertId(expert.id)}
                          className="text-left text-[14px] font-medium text-[var(--text-primary)] hover:underline"
                        >
                          {expert.name}
                        </button>
                        <span className="text-[12.5px] text-[var(--text-secondary)]">
                          {expert.title} · {expert.location}
                        </span>
                        {expert.sourceUrl ? (
                          <a
                            href={expert.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11.5px] font-medium text-[var(--status-success)] hover:underline"
                          >
                            Source ↗
                          </a>
                        ) : null}
                      </div>
                      <p className="mt-1 line-clamp-1 text-[12.5px] text-[var(--text-secondary)]">
                        {expert.oneLineSummary}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 font-mono text-[12px] font-medium text-[var(--text-primary)]">
                        {expert.matchScore}%
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          shortlisted
                            ? removeFromShortlist(expert.id, project.id)
                            : addToShortlist(expert.id, project.id)
                        }
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                      >
                        {shortlisted ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5 text-[var(--status-success)]" />
                            <span>Shortlisted</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                            <span>Shortlist</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectedExpertId(expert.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        <span>Why?</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
              )}
            </div>
          </section>

          {/* Emerging Research Findings */}
          {project.findingsSummary && project.findingsSummary.length > 0 ? (
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Preliminary research signals (Demo synthesis)</span>
              </div>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[var(--text-primary)]">
                {project.findingsSummary.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--text-muted)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        {/* Secondary Panel */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Actions requiring approval */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
            <h3 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Actions requiring approval
            </h3>
            <div className="mt-3 space-y-2.5">
              {project.clarification && !project.clarification.resolved ? (
                <div className="rounded-lg border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-3">
                  <p className="text-[12.5px] font-medium text-[var(--text-primary)]">
                    Scope clarification pending
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--text-secondary)]">
                    Confirm inclusion weighting to unlock final candidate ranking.
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
                  <p className="text-[12.5px] font-medium text-[var(--text-primary)]">
                    Criteria &amp; scope verified
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--text-secondary)]">
                    No blocking scope ambiguities open.
                  </p>
                </div>
              )}

              <Link
                href="/shortlists?tab=outreach"
                className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <div>
                  <p className="text-[12.5px] font-medium text-[var(--text-primary)]">
                    Review outreach drafts
                  </p>
                  <p className="text-[11.5px] text-[var(--text-secondary)]">
                    {projectPendingOutreach} draft{projectPendingOutreach === 1 ? "" : "s"} awaiting approval
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </Link>

              <Link
                href="/shortlists"
                className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <div>
                  <p className="text-[12.5px] font-medium text-[var(--text-primary)]">
                    Compare shortlisted experts
                  </p>
                  <p className="text-[11.5px] text-[var(--text-secondary)]">
                    {projectShortlists.length} shortlisted in workspace
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </Link>
            </div>
          </div>

          {/* Research Brief & Selected Criteria */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Confirmed research brief
              </h3>
              <button
                type="button"
                onClick={() => {
                  setDraftCriteria(structuredClone(project.criteria));
                  setEditingCriteria(true);
                }}
                className="text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Edit
              </button>
            </div>

            <div className="mt-4 space-y-4 text-[13px]">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  Objective
                </span>
                <p className="mt-1 leading-relaxed text-[var(--text-primary)]">
                  {project.criteria.objective}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-3">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Geography
                  </span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {project.criteria.geography}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Min. experience
                  </span>
                  <p className="mt-0.5 font-mono font-medium text-[var(--text-primary)]">
                    {project.criteria.minYearsExperience}+ years
                  </p>
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-3">
                <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  Industries
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {project.criteria.industries.map((ind) => (
                    <Badge key={ind} variant="neutral">
                      {ind}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-3">
                <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  Target expert profiles
                </span>
                <ul className="mt-1.5 space-y-1 text-[12.5px] text-[var(--text-secondary)]">
                  {project.criteria.targetProfiles.map((prof) => (
                    <li key={prof}>· {prof}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[var(--border)] pt-3">
                <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  Research questions
                </span>
                <ul className="mt-1.5 space-y-1.5 text-[12.5px] text-[var(--text-secondary)]">
                  {project.criteria.researchQuestions.map((q) => (
                    <li key={q}>· {q}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Edit criteria modal */}
      {editingCriteria && draftCriteria ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px] animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Edit research criteria"
          onClick={() => setEditingCriteria(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-main)] shadow-[var(--shadow-popover)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-surface)] px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Edit research criteria
                </h3>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  Changes immediately update candidate scoring and match explanations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCriteria(false)}
                className="rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <CriteriaEditor criteria={draftCriteria} onChange={setDraftCriteria} compact />
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--bg-surface)] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingCriteria(false)}
                className="rounded-lg border border-[var(--border)] px-3.5 py-2 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateProjectCriteria(project.id, draftCriteria);
                  setEditingCriteria(false);
                }}
                className="rounded-lg bg-[var(--action-primary)] px-4 py-2 text-[13px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
              >
                Save criteria
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmationDialog
        open={cancelDialogOpen}
        title="Cancel this research workflow?"
        description="Scout will halt automated discovery and evaluation for this project. Discovered experts and existing shortlists remain preserved."
        confirmLabel="Cancel research"
        destructive
        onCancel={() => setCancelDialogOpen(false)}
        onConfirm={() => {
          cancelResearch(project.id);
          setCancelDialogOpen(false);
        }}
      />
    </div>
  );
}
