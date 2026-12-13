"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useScout } from "@/context/ScoutContext";
import { ShortlistTable } from "@/components/shortlists/ShortlistTable";
import { ExpertComparison } from "@/components/shortlists/ExpertComparison";
import { OutreachEditor } from "@/components/outreach/OutreachEditor";

function ShortlistsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const { projects, shortlist, outreachDrafts, ensureOutreachDraft } = useScout();

  const activeTab: "shortlist" | "compare" | "outreach" =
    tabParam === "outreach"
      ? "outreach"
      : tabParam === "compare"
        ? "compare"
        : "shortlist";

  const setActiveTab = (tab: "shortlist" | "compare" | "outreach") => {
    router.replace(tab === "shortlist" ? "/shortlists" : `/shortlists?tab=${tab}`);
  };

  const [projectFilter, setProjectFilter] = useState("all");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [focusedDraftId, setFocusedDraftId] = useState<string | null>(null);

  const toggleCompare = (expertId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(expertId)) return prev.filter((id) => id !== expertId);
      if (prev.length >= 3) return [...prev.slice(1), expertId];
      return [...prev, expertId];
    });
  };

  const handleMoveToOutreach = (expertId: string, projectId: string) => {
    const draft = ensureOutreachDraft(expertId, projectId);
    if (draft) setFocusedDraftId(draft.id);
    setActiveTab("outreach");
  };

  const pendingOutreachCount = outreachDrafts.filter((d) => d.status !== "approved").length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Shortlists &amp; outreach
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
            Evaluate shortlisted experts side by side, refine screening notes, and approve personalised invitations.
          </p>
        </div>

        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          aria-label="Filter by research project"
          className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12.5px] text-[var(--text-primary)] focus:outline-none"
        >
          <option value="all">All research projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-1 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("shortlist")}
          className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
            activeTab === "shortlist"
              ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Shortlisted ({shortlist.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("compare")}
          className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
            activeTab === "compare"
              ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Compare experts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("outreach")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
            activeTab === "outreach"
              ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          <span>Outreach preparation</span>
          {pendingOutreachCount > 0 ? (
            <span className="rounded bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
              {pendingOutreachCount}
            </span>
          ) : null}
        </button>
      </div>

      {activeTab === "shortlist" ? (
        <ShortlistTable
          projectIdFilter={projectFilter}
          compareIds={compareIds}
          onToggleCompare={toggleCompare}
          onGoToCompare={() => setActiveTab("compare")}
          onMoveToOutreach={handleMoveToOutreach}
        />
      ) : null}

      {activeTab === "compare" ? (
        <ExpertComparison selectedExpertIds={compareIds} onToggleCompare={toggleCompare} />
      ) : null}

      {activeTab === "outreach" ? (
        <OutreachEditor initialDraftId={focusedDraftId} projectIdFilter={projectFilter} />
      ) : null}
    </div>
  );
}

export default function ShortlistsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-56 animate-pulse rounded bg-[var(--bg-secondary)]" />
          <div className="h-64 animate-pulse rounded-xl bg-[var(--bg-secondary)]" />
        </div>
      }
    >
      <ShortlistsContent />
    </Suspense>
  );
}
