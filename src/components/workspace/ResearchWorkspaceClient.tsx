"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Ban,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  Pause,
  Play,
  RefreshCw,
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
import { ExpertAvatar } from "@/components/experts/ExpertAvatar";
import {
  DISMISS_REASON_LABELS,
  evaluateExpertsForCriteria,
  getExpertCertaintySummary,
  getScorePillClasses,
} from "@/lib/matching";
import type { DismissReason, ResearchCriteria } from "@/types/scout";

export function ResearchWorkspaceClient({ projectId }: { projectId: string }) {
  const {
    projects,
    experts,
    shortlist,
    outreachDrafts,
    activeProviderLabel,
    runLiveDiscoveryForProject,
    rerunDiscoveryWithFeedback,
    dismissExpertFromProject,
    restoreExpertToProject,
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
    bulkAddToShortlist,
  } = useScout();

  const project = projects.find((p) => p.id === projectId);
  const discoveryTriggeredRef = useRef(false);

  const [selectedClarOption, setSelectedClarOption] = useState<string>("balanced");
  const [customClarText, setCustomClarText] = useState("");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [editingCriteria, setEditingCriteria] = useState(false);
  const [draftCriteria, setDraftCriteria] = useState<ResearchCriteria | null>(null);
  const [showFullBrief, setShowFullBrief] = useState(false);
  const [pipelineExpanded, setPipelineExpanded] = useState(false);
  const [dismissTargetId, setDismissTargetId] = useState<string | null>(null);
  const [dismissReason, setDismissReason] = useState<DismissReason>("wrong_subsector");
  const [dismissNote, setDismissNote] = useState("");
  const [dismissedTrayOpen, setDismissedTrayOpen] = useState(false);
  const [rerunningFeedback, setRerunningFeedback] = useState(false);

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
      learnedConstraints: project.learnedConstraints,
    });
  }, [project, experts]);

  const dismissedIdSet = useMemo(
    () => new Set(project?.dismissedExpertIds ?? []),
    [project?.dismissedExpertIds]
  );

  const activeProjectExperts = useMemo(
    () => rankedProjectExperts.filter((e) => !dismissedIdSet.has(e.id)),
    [rankedProjectExperts, dismissedIdSet]
  );

  const dismissedProjectExperts = useMemo(
    () => rankedProjectExperts.filter((e) => dismissedIdSet.has(e.id)),
    [rankedProjectExperts, dismissedIdSet]
  );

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
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            <Badge variant="outline">
              {project.aiProviderUsed || activeProviderLabel}
            </Badge>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Updated {project.updatedAt}
            </span>
          </div>
          <h1 className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[26px]">
            {project.title}
          </h1>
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
              className="inline-flex items-center gap-1.5 rounded-none border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              <Pause className="h-3.5 w-3.5" />
              <span>Pause workflow</span>
            </button>
          ) : null}

          {project.status === "paused" ? (
            <button
              type="button"
              onClick={() => resumeWorkflow(project.id)}
              className="inline-flex items-center gap-1.5 rounded-none bg-[var(--action-primary)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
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
            className="inline-flex items-center gap-1.5 rounded-none border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit criteria</span>
          </button>

          {project.status !== "completed" && project.status !== "cancelled" && !hasFailedStep ? (
            <button
              type="button"
              onClick={() => simulateStepFailure(project.id)}
              className="inline-flex items-center gap-1.5 rounded-none border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[12px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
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
              className="inline-flex items-center gap-1.5 rounded-none border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--status-danger)] transition-colors hover:bg-[var(--status-danger-bg)]"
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
                      className="inline-flex items-center gap-2 rounded-none bg-[var(--action-primary)] px-4 py-2 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Confirm &amp; continue workflow</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* GUIDED NEXT STEPS WHEN WORKFLOW IS COMPLETE (makes post-step-06 unmistakable) */}
          {project.status === "completed" && activeProjectExperts.length > 0 ? (
            <section className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)]/70 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" />
                  <h2 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                    Discovery complete — what&apos;s next
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {projectShortlists.length === 0 ? (
                    <button
                      type="button"
                      onClick={() =>
                        bulkAddToShortlist(
                          activeProjectExperts.slice(0, 3).map((e) => e.id),
                          project.id
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-none bg-[var(--action-primary)] px-3 py-1.5 text-[12px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>Shortlist top 3 matches</span>
                    </button>
                  ) : (
                    <Link
                      href="/shortlists"
                      className="inline-flex items-center gap-1.5 rounded-none bg-[var(--action-primary)] px-3 py-1.5 text-[12px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
                    >
                      <span>Compare in Shortlists ({projectShortlists.length})</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}

                  <Link
                    href="/shortlists?tab=outreach"
                    className="inline-flex items-center gap-1.5 rounded-none border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  >
                    <span>Review &amp; approve outreach</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 divide-y divide-[var(--border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="p-4">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Step 1 · Inspect evidence
                  </span>
                  <p className="mt-1 text-[12.5px] font-medium text-[var(--text-primary)]">
                    Verify why each expert matched
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--text-secondary)]">
                    Click any candidate or &ldquo;Why?&rdquo; below to see evidence vs. screening gaps.
                  </p>
                </div>

                <div className="p-4">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Step 2 · Shortlist ({projectShortlists.length})
                  </span>
                  <p className="mt-1 text-[12.5px] font-medium text-[var(--text-primary)]">
                    Select top candidates to interview
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--text-secondary)]">
                    Click &ldquo;Shortlist&rdquo; on strong fits to unlock side-by-side comparison.
                  </p>
                </div>

                <div className="p-4">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Step 3 · Outreach ({projectPendingOutreach} pending)
                  </span>
                  <p className="mt-1 text-[12.5px] font-medium text-[var(--text-primary)]">
                    Approve invitations before sending
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--text-secondary)]">
                    Drafts wait in Shortlists → Outreach until you explicitly approve them.
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {/* 01 · Key Research Signals (elevated above candidates when available) */}
          {project.findingsSummary && project.findingsSummary.length > 0 ? (
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/55 p-5">
              <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--scout-emerald-deep)]" />
                <span>Key research signals &amp; findings</span>
              </div>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[var(--text-primary)]">
                {project.findingsSummary.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--scout-emerald)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* 02 · Discovered Experts Preview */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                    01
                  </span>
                  <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                    Top matched experts
                  </h2>
                </div>
                <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                  Click any candidate to inspect point breakdown, certainty gaps, or challenge Scout&apos;s reasoning.
                </p>
              </div>
              <Link
                href="/experts"
                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--text-primary)] hover:underline"
              >
                <span>View all experts ({activeProjectExperts.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Project-Level Learning Loop Banner (shows whenever user dismissed/challenged matches) */}
            {(project.learnedConstraints && project.learnedConstraints.length > 0) ||
            (project.feedbackLog && project.feedbackLog.length > 0) ? (
              <div className="flex flex-col justify-between gap-3 border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)]/70 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--status-warning)]">
                      Project learning active
                    </span>
                    <span className="text-[12px] font-medium text-[var(--text-primary)]">
                      {project.learnedConstraints?.length ?? 0} exclusion rules ·{" "}
                      {project.feedbackLog?.length ?? 0} reviewer corrections applied
                    </span>
                  </div>
                  {project.learnedConstraints && project.learnedConstraints.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {project.learnedConstraints.map((rule) => (
                        <span
                          key={rule}
                          className="border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]"
                        >
                          {rule}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <button
                  type="button"
                  disabled={rerunningFeedback}
                  onClick={async () => {
                    setRerunningFeedback(true);
                    await rerunDiscoveryWithFeedback(project.id);
                    setRerunningFeedback(false);
                  }}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none bg-[var(--action-primary)] px-3 py-1.5 text-[12px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${rerunningFeedback ? "animate-spin" : ""}`} />
                  <span>
                    {rerunningFeedback ? "Refining pool..." : "Find refined experts"}
                  </span>
                </button>
              </div>
            ) : null}

            <div className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
              {activeProjectExperts.length === 0 ? (
                <div className="divide-y divide-[var(--border)]">
                  <div className="flex items-center justify-between gap-3 bg-[var(--bg-subtle)]/60 px-5 py-3.5">
                    <div className="flex items-center gap-2.5 text-[12.5px] font-medium text-[var(--text-primary)]">
                      <span className="relative flex h-2 w-2">
                        {project.status === "running" ? (
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--scout-emerald)] opacity-75" />
                        ) : null}
                        <span
                          className={`relative inline-flex h-2 w-2 rounded-full ${
                            project.status === "running"
                              ? "bg-[var(--scout-emerald)]"
                              : "bg-[var(--text-muted)]"
                          }`}
                        />
                      </span>
                      <span>
                        {project.status === "running"
                          ? `Discovering & evaluating candidates via ${project.aiProviderUsed || activeProviderLabel}...`
                          : "No experts discovered for this workspace yet."}
                      </span>
                    </div>
                    {project.status === "running" ? (
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        Live search
                      </span>
                    ) : null}
                  </div>

                  {project.status === "running"
                    ? [0, 1, 2].map((row) => (
                        <div
                          key={row}
                          className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3.5">
                            <div className="h-10 w-10 shrink-0 rounded-xl ghost-bar" />
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex items-center gap-2">
                                <div className="h-3.5 w-36 rounded ghost-bar" />
                                <div className="h-3 w-28 rounded ghost-bar" />
                              </div>
                              <div className="h-3 w-4/5 rounded ghost-bar" />
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 pl-13 sm:pl-0">
                            <div className="h-7 w-12 rounded-md ghost-bar" />
                            <div className="h-8 w-20 rounded-lg ghost-bar" />
                            <div className="h-8 w-16 rounded-lg ghost-bar" />
                          </div>
                        </div>
                      ))
                    : null}
                </div>
              ) : (
                activeProjectExperts.slice(0, 6).map((expert) => {
                  const shortlisted = isShortlisted(expert.id, project.id);
                  const certainty = getExpertCertaintySummary(expert);
                  const isDismissing = dismissTargetId === expert.id;
                  const topBreakdownSummary = expert.whyMatch.criteriaBreakdown
                    .slice(0, 3)
                    .map((c) => `${c.score ?? 0}/${c.maxScore ?? 25}`)
                    .join(" · ");

                  return (
                    <div key={expert.id} className="transition-colors hover:bg-[var(--bg-subtle)]/50">
                      <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 flex-1 items-start gap-3.5">
                          <ExpertAvatar
                            name={expert.name}
                            imageUrl={expert.imageUrl}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setInspectedExpertId(expert.id)}
                                className="text-left text-[14px] font-semibold text-[var(--text-primary)] hover:underline"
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
                                  className="inline-flex items-center gap-0.5 border border-[var(--status-success-border)] bg-[var(--status-success-bg)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--status-success)] hover:underline"
                                >
                                  Source-cited ↗
                                </a>
                              ) : (
                                <span className="border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                                  {certainty.provenance.shortLabel}
                                </span>
                              )}
                              {certainty.uncertaintyItems > 0 ? (
                                <span className="font-mono text-[10.5px] text-[var(--status-warning)]">
                                  {certainty.uncertaintyItems} unverified/missing
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 line-clamp-1 text-[12.5px] text-[var(--text-secondary)]">
                              {expert.oneLineSummary}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 pl-13 sm:pl-0">
                          <button
                            type="button"
                            onClick={() => setInspectedExpertId(expert.id)}
                            title={`Score breakdown: ${topBreakdownSummary}. Click to inspect or challenge.`}
                            className={`cursor-pointer px-2 py-1 font-mono text-[12px] font-semibold tabular-nums ${getScorePillClasses(expert.matchScore)}`}
                          >
                            {expert.matchScore}%
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              shortlisted
                                ? removeFromShortlist(expert.id, project.id)
                                : addToShortlist(expert.id, project.id)
                            }
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-none border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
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
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-none border border-[var(--border)] px-2.5 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            <span>Why?</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDismissTargetId(isDismissing ? null : expert.id);
                              setDismissReason("wrong_subsector");
                              setDismissNote("");
                            }}
                            title="Mark as not relevant so Scout learns within this project"
                            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-none border transition-colors ${
                              isDismissing
                                ? "border-[var(--status-danger)] bg-[var(--status-danger-bg)] text-[var(--status-danger)]"
                                : "border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--status-danger-border)] hover:text-[var(--status-danger)]"
                            }`}
                            aria-label={`Mark ${expert.name} as not relevant`}
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Quick Inline Feedback / Dismissal Row */}
                      {isDismissing ? (
                        <div className="border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 animate-fade-in">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--status-danger)]">
                              Mark {expert.name} not relevant · teaches Scout within this project
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {(
                                [
                                  "wrong_subsector",
                                  "too_junior",
                                  "lacks_operator_depth",
                                  "geography_mismatch",
                                  "conflict_or_competitor",
                                ] as DismissReason[]
                              ).map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() => setDismissReason(r)}
                                  className={`cursor-pointer border px-2 py-0.5 text-[11px] ${
                                    dismissReason === r
                                      ? "border-[var(--status-danger)] bg-[var(--status-danger-bg)] font-medium text-[var(--status-danger)]"
                                      : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                                  }`}
                                >
                                  {DISMISS_REASON_LABELS[r]}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                            <input
                              type="text"
                              value={dismissNote}
                              onChange={(e) => setDismissNote(e.target.value)}
                              placeholder="Optional note / rule (e.g. Exclude compliance officers; need commercial leads)"
                              className="h-8 flex-1 border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] text-[var(--text-primary)] focus:outline-none"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setDismissTargetId(null)}
                                className="h-8 cursor-pointer border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[11.5px] text-[var(--text-secondary)]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  dismissExpertFromProject({
                                    projectId: project.id,
                                    expertId: expert.id,
                                    reason: dismissReason,
                                    note: dismissNote,
                                  });
                                  setDismissTargetId(null);
                                }}
                                className="h-8 cursor-pointer bg-[var(--status-danger)] px-3 text-[11.5px] font-medium text-white hover:opacity-90"
                              >
                                Dismiss &amp; apply rule
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>

            {/* Dismissed / Challenged Candidates Tray with Undo */}
            {dismissedProjectExperts.length > 0 ? (
              <div className="border border-[var(--border)] bg-[var(--bg-surface)]">
                <button
                  type="button"
                  onClick={() => setDismissedTrayOpen((v) => !v)}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-[12px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  <span className="flex items-center gap-2 font-mono text-[11px]">
                    <Ban className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                    <span>
                      {dismissedProjectExperts.length} dismissed by reviewer (excluded from shortlist)
                    </span>
                  </span>
                  <span className="font-mono text-[11px]">
                    {dismissedTrayOpen ? "Hide" : "Review / undo"}
                  </span>
                </button>
                {dismissedTrayOpen ? (
                  <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                    {dismissedProjectExperts.map((exp) => {
                      const feedback = project.feedbackLog?.find(
                        (f) => f.expertId === exp.id && f.kind === "dismissed"
                      );
                      return (
                        <div
                          key={exp.id}
                          className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[12px]"
                        >
                          <div className="min-w-0">
                            <span className="font-medium text-[var(--text-primary)]">{exp.name}</span>
                            <span className="ml-2 text-[var(--text-secondary)]">
                              · {feedback?.note || "Marked not relevant"}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => restoreExpertToProject(project.id, exp.id)}
                            className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Restore</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          {/* 02 · Execution Pipeline & Visible AI Activity Log */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                  02
                </span>
                <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                  Execution pipeline &amp; AI activity
                </h2>
              </div>
              <span className="font-mono text-[12px] font-medium text-[var(--text-secondary)]">
                {project.progress}% complete
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
              <div className="h-1 w-full bg-[var(--bg-secondary)]">
                <div
                  className="h-full bg-[var(--scout-emerald)] transition-all duration-500"
                  style={{ width: `${project.progress}%` }}
                />
              </div>

              {project.status === "completed" && !pipelineExpanded ? (
                <button
                  type="button"
                  onClick={() => setPipelineExpanded(true)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-subtle)]"
                >
                  <div className="flex items-center gap-2 text-[12.5px]">
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                    <span className="font-medium text-[var(--text-primary)]">
                      All {project.workflowSteps.length} discovery &amp; scoring steps completed
                    </span>
                  </div>
                  <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                    Show steps
                  </span>
                </button>
              ) : (
                <div>
                  {project.status === "completed" ? (
                    <button
                      type="button"
                      onClick={() => setPipelineExpanded(false)}
                      className="flex w-full items-center justify-between border-b border-[var(--border)] px-4 py-2.5 text-left text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <ChevronDown className="h-3.5 w-3.5" />
                        Workflow steps
                      </span>
                      <span>Hide steps</span>
                    </button>
                  ) : null}
                  <WorkflowTimeline steps={project.workflowSteps} embedded />
                </div>
              )}

              <AIActivityFeed items={project.activityLog} embedded />
            </div>
          </section>
        </div>

        {/* Secondary Rail (Grouped Actions + Recessed Brief Summary) */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Actions requiring approval */}
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
            <div className="border-b border-[var(--border)] px-5 py-3.5">
              <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Human review &amp; approvals
              </h3>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {project.clarification && !project.clarification.resolved ? (
                <div className="bg-[var(--status-warning-bg)] px-5 py-3.5">
                  <p className="text-[12.5px] font-semibold text-[var(--status-warning)]">
                    Scope clarification pending
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--text-secondary)]">
                    Confirm inclusion weighting to unlock final candidate ranking.
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between px-5 py-3.5">
                  <div>
                    <p className="text-[12.5px] font-medium text-[var(--text-primary)]">
                      Criteria &amp; scope verified
                    </p>
                    <p className="text-[11.5px] text-[var(--text-secondary)]">
                      No blocking ambiguities open
                    </p>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-[var(--status-success)]" />
                </div>
              )}

              <Link
                href="/shortlists?tab=outreach"
                className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-[var(--bg-subtle)]"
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
                className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-[var(--bg-subtle)]"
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

          {/* Recessed Confirmed Research Brief (less boxy, collapsible lists) */}
          <div className="rounded-2xl bg-[var(--bg-subtle)]/75 p-5 ring-1 ring-inset ring-[var(--border)]">
            <div className="flex items-center justify-between">
              <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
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
                  Target expert profiles ({project.criteria.targetProfiles.length})
                </span>
                <ul className="mt-1.5 space-y-1 text-[12.5px] text-[var(--text-secondary)]">
                  {(showFullBrief
                    ? project.criteria.targetProfiles
                    : project.criteria.targetProfiles.slice(0, 3)
                  ).map((prof) => (
                    <li key={prof}>· {prof}</li>
                  ))}
                </ul>
              </div>

              {showFullBrief ? (
                <div className="border-t border-[var(--border)] pt-3">
                  <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Research questions ({project.criteria.researchQuestions.length})
                  </span>
                  <ul className="mt-1.5 space-y-1.5 text-[12.5px] text-[var(--text-secondary)]">
                    {project.criteria.researchQuestions.map((q) => (
                      <li key={q}>· {q}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {project.criteria.targetProfiles.length > 3 ||
              project.criteria.researchQuestions.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowFullBrief((v) => !v)}
                  className="text-[12px] font-medium text-[var(--text-primary)] underline underline-offset-2 hover:text-[var(--text-secondary)]"
                >
                  {showFullBrief
                    ? "Show compact brief"
                    : `Show all criteria & ${project.criteria.researchQuestions.length} questions`}
                </button>
              ) : null}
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
