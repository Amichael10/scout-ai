"use client";

import React, { useState } from "react";
import { Check, MinusCircle, Plus, RefreshCw, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { ResearchCriteria } from "@/types/scout";

interface CriteriaEditorProps {
  criteria: ResearchCriteria;
  onChange: (next: ResearchCriteria) => void;
  onRegenerate?: () => void;
  regenerating?: boolean;
  modelLabel?: string;
  compact?: boolean;
}

function SectionHeading({
  number,
  title,
  subtitle,
  rightSlot,
}: {
  number: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2 pb-3">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
          {number}
        </span>
        <div>
          <h3 className="text-[14.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
            {title}
          </h3>
          {subtitle ? (
            <p className="text-[12px] text-[var(--text-secondary)]">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {rightSlot}
    </div>
  );
}

function ChipListEditor({
  label,
  tone = "neutral",
  items,
  placeholder,
  onAdd,
  onRemove,
}: {
  label: string;
  tone?: "neutral" | "exclusion";
  items: string[];
  placeholder: string;
  onAdd: (val: string) => void;
  onRemove: (idx: number) => void;
}) {
  const [draft, setDraft] = useState("");

  const handleAdd = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!items.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      onAdd(clean);
    }
    setDraft("");
  };

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div>
        <div className="flex items-center justify-between gap-2">
          <label className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
            {tone === "exclusion" ? (
              <MinusCircle className="h-3.5 w-3.5 text-[var(--status-danger)]" />
            ) : null}
            <span>{label}</span>
          </label>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">{items.length}</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12.5px] ${
                tone === "exclusion"
                  ? "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/60 text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              }`}
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="rounded p-0.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                aria-label={`Remove ${item}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="h-8.5 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-main)] px-3 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}

export function CriteriaEditor({
  criteria,
  onChange,
  onRegenerate,
  regenerating = false,
  modelLabel,
  compact = false,
}: CriteriaEditorProps) {
  const [newRequirement, setNewRequirement] = useState("");
  const [newQuestion, setNewQuestion] = useState("");

  const updateList = (
    key: "industries" | "targetProfiles" | "experienceRequirements" | "exclusionCriteria" | "researchQuestions",
    next: string[]
  ) => {
    onChange({ ...criteria, [key]: next });
  };

  return (
    <div className="space-y-8">
      {/* Compact AI Attribution Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/70 px-4 py-2.5">
        <div className="flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--scout-emerald-deep)]" strokeWidth={1.9} />
          <span>
            <strong className="font-medium text-[var(--text-primary)]">Human review:</strong>{" "}
            edit any criterion before launching discovery.
          </span>
        </div>
        <div className="flex items-center gap-2">
          {modelLabel ? <Badge variant="outline">{modelLabel}</Badge> : null}
          {onRegenerate ? (
            <button
              type="button"
              onClick={onRegenerate}
              disabled={regenerating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${regenerating ? "animate-spin" : ""}`} />
              <span>Regenerate</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* SECTION 01: Scope & Context (Unified 12-col split container) */}
      <section>
        <SectionHeading
          number="01"
          title="Scope & Context"
          subtitle="Primary research objective, target geography, and seniority threshold."
        />
        <div
          className={`overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)] ${
            compact ? "grid grid-cols-1 divide-y" : "grid grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0"
          } divide-[var(--border)]`}
        >
          <div className={`p-5 ${compact ? "" : "lg:col-span-8"}`}>
            <label
              htmlFor="research-objective-input"
              className="block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
            >
              Research objective
            </label>
            <textarea
              id="research-objective-input"
              value={criteria.objective}
              onChange={(e) => onChange({ ...criteria, objective: e.target.value })}
              rows={3}
              className="mt-2 w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/50 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
            />
          </div>

          <div
            className={`flex flex-col justify-center gap-4 bg-[var(--bg-subtle)]/40 p-5 ${
              compact ? "" : "lg:col-span-4"
            }`}
          >
            <div>
              <label
                htmlFor="geography-input"
                className="block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
              >
                Geography
              </label>
              <input
                id="geography-input"
                type="text"
                value={criteria.geography}
                onChange={(e) => onChange({ ...criteria, geography: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[13px] font-medium text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="min-years-input"
                className="block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
              >
                Minimum experience (years)
              </label>
              <input
                id="min-years-input"
                type="number"
                min={0}
                max={25}
                value={criteria.minYearsExperience}
                onChange={(e) =>
                  onChange({
                    ...criteria,
                    minYearsExperience: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 font-mono text-[13px] font-medium text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02: Targeting Matrix (One unified 2x2 hairline-divided grid instead of 4 separate boxes) */}
      <section>
        <SectionHeading
          number="02"
          title="Targeting & Exclusions"
          subtitle="Define target industries, operator roles, mandatory experience, and conflicts to exclude."
        />
        <div
          className={`overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)] ${
            compact ? "grid grid-cols-1" : "grid grid-cols-1 lg:grid-cols-2"
          }`}
        >
          {/* Top-left: Industries */}
          <div
            className={`border-b border-[var(--border)] p-5 ${
              compact ? "" : "lg:border-r"
            }`}
          >
            <ChipListEditor
              label="Industries"
              items={criteria.industries}
              placeholder="Add industry (e.g. Mobile money)..."
              onAdd={(val) => updateList("industries", [...criteria.industries, val])}
              onRemove={(idx) =>
                updateList(
                  "industries",
                  criteria.industries.filter((_, i) => i !== idx)
                )
              }
            />
          </div>

          {/* Top-right: Target Profiles */}
          <div className="border-b border-[var(--border)] p-5">
            <ChipListEditor
              label="Target expert profiles"
              items={criteria.targetProfiles}
              placeholder="Add job title (e.g. Head of Agency Banking)..."
              onAdd={(val) => updateList("targetProfiles", [...criteria.targetProfiles, val])}
              onRemove={(idx) =>
                updateList(
                  "targetProfiles",
                  criteria.targetProfiles.filter((_, i) => i !== idx)
                )
              }
            />
          </div>

          {/* Bottom-left: Experience Requirements */}
          <div
            className={`flex flex-col justify-between gap-3 border-b border-[var(--border)] p-5 ${
              compact ? "" : "lg:border-b-0 lg:border-r"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  <Check className="h-3.5 w-3.5 text-[var(--status-success)]" />
                  <span>Experience requirements</span>
                </label>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {criteria.experienceRequirements.length}
                </span>
              </div>

              <ul className="mt-3 space-y-2">
                {criteria.experienceRequirements.map((req, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={req}
                      onChange={(e) => {
                        const next = [...criteria.experienceRequirements];
                        next[idx] = e.target.value;
                        updateList("experienceRequirements", next);
                      }}
                      className="h-8.5 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]/70 px-3 text-[12.5px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateList(
                          "experienceRequirements",
                          criteria.experienceRequirements.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                      aria-label="Remove requirement"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={newRequirement}
                onChange={(e) => setNewRequirement(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newRequirement.trim()) {
                    e.preventDefault();
                    updateList("experienceRequirements", [
                      ...criteria.experienceRequirements,
                      newRequirement.trim(),
                    ]);
                    setNewRequirement("");
                  }
                }}
                placeholder="Add requirement..."
                className="h-8.5 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-main)] px-3 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newRequirement.trim()) return;
                  updateList("experienceRequirements", [
                    ...criteria.experienceRequirements,
                    newRequirement.trim(),
                  ]);
                  setNewRequirement("");
                }}
                className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium hover:bg-[var(--bg-secondary)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Bottom-right: Exclusion Criteria (subtle semantic contrast) */}
          <div className="bg-[var(--status-danger-bg)]/25 p-5">
            <ChipListEditor
              label="Exclusion criteria"
              tone="exclusion"
              items={criteria.exclusionCriteria}
              placeholder="Add exclusion (e.g. Active direct competitors)..."
              onAdd={(val) => updateList("exclusionCriteria", [...criteria.exclusionCriteria, val])}
              onRemove={(idx) =>
                updateList(
                  "exclusionCriteria",
                  criteria.exclusionCriteria.filter((_, i) => i !== idx)
                )
              }
            />
          </div>
        </div>
      </section>

      {/* SECTION 03: Core Interview Questions (Clean hairline-divided list) */}
      <section>
        <SectionHeading
          number="03"
          title="Core Interview Questions"
          subtitle="Used to score candidate relevance and tailor outreach screening probes."
          rightSlot={
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {criteria.researchQuestions.length} questions
            </span>
          }
        />
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
          <div className="divide-y divide-[var(--border)]">
            {criteria.researchQuestions.map((q, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--bg-subtle)]/50"
              >
                <span className="w-6 shrink-0 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <input
                  type="text"
                  value={q}
                  onChange={(e) => {
                    const next = [...criteria.researchQuestions];
                    next[idx] = e.target.value;
                    updateList("researchQuestions", next);
                  }}
                  className="h-8 flex-1 bg-transparent text-[13px] text-[var(--text-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateList(
                      "researchQuestions",
                      criteria.researchQuestions.filter((_, i) => i !== idx)
                    )
                  }
                  className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                  aria-label="Remove question"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 border-t border-[var(--border)] bg-[var(--bg-subtle)]/50 px-4 py-3">
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newQuestion.trim()) {
                  e.preventDefault();
                  updateList("researchQuestions", [...criteria.researchQuestions, newQuestion.trim()]);
                  setNewQuestion("");
                }
              }}
              placeholder="Add another interview question..."
              className="h-8.5 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!newQuestion.trim()) return;
                updateList("researchQuestions", [...criteria.researchQuestions, newQuestion.trim()]);
                setNewQuestion("");
              }}
              className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium hover:bg-[var(--bg-secondary)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
