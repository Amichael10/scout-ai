"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { OutreachTone } from "@/types/scout";

const TONES: Array<{ id: OutreachTone; label: string }> = [
  { id: "professional", label: "Professional" },
  { id: "friendly", label: "Friendly" },
  { id: "concise", label: "Concise" },
  { id: "formal", label: "Formal" },
];

export function OutreachEditor({
  initialDraftId,
  projectIdFilter = "all",
}: {
  initialDraftId?: string | null;
  projectIdFilter?: string;
}) {
  const {
    outreachDrafts,
    experts,
    projects,
    activeByok,
    updateOutreachDraft,
    approveOutreachDraft,
    pushToast,
  } = useScout();

  const filteredDrafts = useMemo(
    () =>
      outreachDrafts.filter(
        (d) => projectIdFilter === "all" || d.projectId === projectIdFilter
      ),
    [outreachDrafts, projectIdFilter]
  );

  const [selectedId, setSelectedId] = useState<string | null>(initialDraftId ?? null);
  const [regenerating, setRegenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeDraft =
    filteredDrafts.find((d) => d.id === selectedId) ??
    (initialDraftId ? filteredDrafts.find((d) => d.id === initialDraftId) : undefined) ??
    filteredDrafts[0] ??
    null;

  const activeExpert = activeDraft
    ? experts.find((e) => e.id === activeDraft.expertId)
    : null;
  const activeProject = activeDraft
    ? projects.find((p) => p.id === activeDraft.projectId)
    : null;

  if (filteredDrafts.length === 0 || !activeDraft || !activeExpert) {
    return (
      <EmptyState
        icon={Mail}
        title="No outreach drafts queued"
        description="Select shortlisted experts and click Outreach to generate personalised invitation drafts for human review."
      />
    );
  }

  const handleRegenerate = async (nextTone: OutreachTone) => {
    setRegenerating(true);
    try {
      const res = await fetch("/api/ai/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertName: activeExpert.name,
          expertTitle: activeExpert.title,
          expertCompany: activeExpert.company,
          expertLocation: activeExpert.location,
          relevantExperience: activeExpert.researchRelevance,
          researchObjective:
            activeProject?.criteria.objective ??
            "Understand digital banking adoption and payment dynamics.",
          tone: nextTone,
          byok: activeByok,
        }),
      });
      if (!res.ok) throw new Error("Failed to regenerate draft.");
      const data = await res.json();
      updateOutreachDraft(activeDraft.id, {
        subject: data.subject,
        body: data.body,
        tone: nextTone,
        rationale: data.rationale,
        status: "ready_for_review",
      });
      pushToast({
        title: `Updated draft (${nextTone})`,
        description: "Review and approve before sending.",
      });
    } catch {
      pushToast({ title: "Could not regenerate outreach draft", variant: "error" });
    } finally {
      setRegenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `Subject: ${activeDraft.subject}\n\n${activeDraft.body}`
      );
      setCopied(true);
      pushToast({ title: "Copied subject & message to clipboard", variant: "success" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      pushToast({ title: "Clipboard copy unavailable", variant: "warning" });
    }
  };

  const approvalBadge =
    activeDraft.status === "approved"
      ? { label: "Approved", variant: "success" as const }
      : activeDraft.status === "needs_edits"
        ? { label: "Needs edits", variant: "warning" as const }
        : { label: "Ready for review", variant: "outline" as const };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left list of drafts */}
      <div className="space-y-2 lg:col-span-4">
        <div className="flex items-center justify-between px-1 pb-1">
          <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Outreach queue ({filteredDrafts.length})
          </span>
        </div>
        <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
          {filteredDrafts.map((draft) => {
            const exp = experts.find((e) => e.id === draft.expertId);
            if (!exp) return null;
            const selected = draft.id === activeDraft.id;
            return (
              <button
                key={draft.id}
                type="button"
                onClick={() => setSelectedId(draft.id)}
                className={`flex w-full items-start justify-between gap-2 p-3.5 text-left transition-colors ${
                  selected
                    ? "bg-[var(--bg-subtle)]"
                    : "hover:bg-[var(--bg-subtle)]/50"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                    {exp.name}
                  </p>
                  <p className="truncate text-[12px] text-[var(--text-secondary)]">
                    {exp.title}
                  </p>
                </div>
                <Badge
                  variant={
                    draft.status === "approved"
                      ? "success"
                      : draft.status === "needs_edits"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {draft.status === "approved"
                    ? "Approved"
                    : draft.status === "needs_edits"
                      ? "Edits"
                      : "Review"}
                </Badge>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right editor workspace */}
      <div className="space-y-4 lg:col-span-8">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          {/* Top approval & safety banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  {activeExpert.name}
                </h3>
                <Badge variant={approvalBadge.variant}>{approvalBadge.label}</Badge>
              </div>
              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                {activeExpert.title} · {activeExpert.location}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Human approval required · never auto-sent</span>
            </div>
          </div>

          {/* Tone selector & regenerate */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[12px] text-[var(--text-secondary)]">Tone:</span>
              {TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={regenerating}
                  onClick={() => handleRegenerate(t.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                    activeDraft.tone === t.id
                      ? "border-[var(--text-primary)] bg-[var(--action-primary)] text-[var(--action-primary-text)]"
                      : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={regenerating}
              onClick={() => handleRegenerate(activeDraft.tone)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] disabled:opacity-50"
            >
              {regenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Request another draft</span>
            </button>
          </div>

          {/* Subject & body inputs */}
          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="outreach-subject"
                className="block text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]"
              >
                Subject
              </label>
              <input
                id="outreach-subject"
                type="text"
                value={activeDraft.subject}
                onChange={(e) =>
                  updateOutreachDraft(activeDraft.id, {
                    subject: e.target.value,
                    status: activeDraft.status === "approved" ? "ready_for_review" : activeDraft.status,
                  })
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 text-[13.5px] font-medium text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="outreach-body"
                className="block text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]"
              >
                Message
              </label>
              <textarea
                id="outreach-body"
                rows={9}
                value={activeDraft.body}
                onChange={(e) =>
                  updateOutreachDraft(activeDraft.id, {
                    body: e.target.value,
                    status: activeDraft.status === "approved" ? "ready_for_review" : activeDraft.status,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5 text-[13.5px] leading-relaxed text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>
          </div>

          {/* AI Rationale */}
          <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-[12px] text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--text-primary)]">Draft framing: </span>
            {activeDraft.rationale}
          </div>

          {/* Footer actions */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3.5 py-2 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--status-success)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy message"}</span>
              </button>

              {activeDraft.status !== "needs_edits" ? (
                <button
                  type="button"
                  onClick={() =>
                    updateOutreachDraft(activeDraft.id, { status: "needs_edits" })
                  }
                  className="rounded-lg border border-[var(--border)] px-3 py-2 text-[12.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Flag for edits
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => approveOutreachDraft(activeDraft.id)}
              disabled={activeDraft.status === "approved"}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium transition-colors ${
                activeDraft.status === "approved"
                  ? "border border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success)]"
                  : "bg-[var(--action-primary)] text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{activeDraft.status === "approved" ? "Approved for send" : "Approve draft"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
