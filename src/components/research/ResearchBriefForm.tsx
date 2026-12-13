"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, KeyRound, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { CriteriaEditor } from "@/components/research/CriteriaEditor";
import type { ResearchCriteria } from "@/types/scout";

const EXAMPLE_PROMPTS = [
  {
    label: "Digital banking adoption in Nigeria",
    text: "I want to understand digital banking adoption in Nigeria, particularly among small business owners and professionals working in payments.",
  },
  {
    label: "AI clinical workflow adoption in hospitals",
    text: "Assess clinical workflow adoption of generative AI triage and diagnostic decision support across hospital networks in the US and UK.",
  },
  {
    label: "Consumer credit underwriting in emerging markets",
    text: "Examine alternative credit scoring, default management, and regulatory constraints in digital consumer lending across Sub-Saharan Africa.",
  },
];

export function ResearchBriefForm() {
  const router = useRouter();
  const { createProject, settings, activeByok, activeProviderLabel } = useScout();

  const [stage, setStage] = useState<"prompt" | "analyzing" | "review">("prompt");
  const [prompt, setPrompt] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [modelLabel, setModelLabel] = useState("Demo Intelligence Engine");
  const [criteria, setCriteria] = useState<ResearchCriteria | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  const runAnalysis = async (isRegenerate = false) => {
    const trimmed = prompt.trim();
    if (trimmed.length < 10) {
      setValidationError("Please describe your research objective (at least 10 characters).");
      return;
    }

    setValidationError(null);
    setApiError(null);
    if (isRegenerate) setRegenerating(true);
    else setStage("analyzing");

    try {
      const [res] = await Promise.all([
        fetch("/api/ai/analyze-brief", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: trimmed,
            researchDepth: settings.ai.researchDepth,
            byok: activeByok,
          }),
        }),
        // Brief minimum pause so transition feels deliberate rather than jarring
        new Promise((r) => setTimeout(r, isRegenerate ? 350 : 650)),
      ]);

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to structure research brief.");
      }

      setProjectTitle(data.title);
      setProjectDescription(data.description);
      setModelLabel(data.modelLabel);
      setCriteria({
        objective: data.objective,
        geography: data.geography,
        industries: data.industries,
        targetProfiles: data.targetProfiles,
        experienceRequirements: data.experienceRequirements,
        minYearsExperience: data.minYearsExperience,
        exclusionCriteria: data.exclusionCriteria,
        researchQuestions: data.researchQuestions,
        aiGenerated: true,
      });
      setStage("review");
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to analyze brief.");
      if (!isRegenerate) setStage("prompt");
    } finally {
      setRegenerating(false);
    }
  };

  const handleConfirm = () => {
    if (!criteria) return;
    const project = createProject({
      title: projectTitle.trim() || "Untitled Research Study",
      briefPrompt: prompt.trim(),
      description: projectDescription.trim() || criteria.objective,
      criteria,
      aiProviderUsed: modelLabel,
    });
    router.push(`/projects/${project.id}`);
  };

  if (stage === "analyzing") {
    return (
      <div className="mx-auto max-w-3xl py-12 animate-fade-in">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-8">
          <div className="flex items-center gap-3">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--text-primary)]" />
            <span className="text-sm font-medium text-[var(--text-primary)]">
              Structuring your research brief...
            </span>
          </div>
          <p className="mt-2 text-[13px] text-[var(--text-secondary)]">
            Extracting target geography, relevant industries, candidate archetypes, and core interview questions.
          </p>

          <div className="mt-6 space-y-3">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--bg-secondary)]" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-[var(--bg-secondary)]" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="h-20 animate-pulse rounded-xl bg-[var(--bg-secondary)]" />
              <div className="h-20 animate-pulse rounded-xl bg-[var(--bg-secondary)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stage === "review" && criteria) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Step 2 of 2 · Review structured brief
            </p>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              aria-label="Research project title"
              className="mt-1.5 w-full bg-transparent text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] focus:outline-none"
            />
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              Based on: “{prompt}”
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStage("prompt")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Edit brief</span>
          </button>
        </div>

        {apiError ? (
          <div className="flex items-center justify-between rounded-xl border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-4 py-3 text-[13px] text-[var(--status-danger)]">
            <span>{apiError}</span>
            <button
              type="button"
              onClick={() => runAnalysis(true)}
              className="inline-flex items-center gap-1 font-medium underline"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          </div>
        ) : null}

        <CriteriaEditor
          criteria={criteria}
          onChange={setCriteria}
          onRegenerate={() => runAnalysis(true)}
          regenerating={regenerating}
          modelLabel={modelLabel}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
          <button
            type="button"
            onClick={() => setStage("prompt")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-2 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
          >
            Edit brief
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--action-primary)] px-4 py-2 text-[13px] font-medium text-[var(--action-primary-text)] transition-colors hover:bg-[var(--action-primary-hover)]"
          >
            <Check className="h-4 w-4" />
            <span>Confirm research criteria</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl py-4 sm:py-8 animate-fade-in">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            New research project
          </p>
          <Link
            href="/settings#ai-providers"
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11.5px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {activeByok ? (
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
            ) : (
              <KeyRound className="h-3 w-3 text-[var(--status-warning)]" />
            )}
            <span>{activeByok ? activeProviderLabel : "Connect Gemini / ChatGPT / Claude key"}</span>
          </Link>
        </div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-[28px]">
          What are you looking to understand?
        </h1>
        <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
          Describe your research objective. Scout will help turn it into an actionable research plan.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAnalysis(false);
        }}
        className="mt-7 space-y-5"
      >
        <div>
          <label htmlFor="brief-prompt-textarea" className="sr-only">
            Research objective
          </label>
          <textarea
            id="brief-prompt-textarea"
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              if (validationError) setValidationError(null);
            }}
            rows={5}
            placeholder="e.g. I want to understand digital banking adoption in Nigeria, particularly among small business owners and professionals working in payments..."
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 text-[14px] leading-relaxed text-[var(--text-primary)] shadow-[var(--shadow-subtle)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
          />
          {validationError ? (
            <p className="mt-2 text-[12.5px] text-[var(--status-danger)]">{validationError}</p>
          ) : null}
          {apiError ? (
            <p className="mt-2 text-[12.5px] text-[var(--status-danger)]">{apiError}</p>
          ) : null}
        </div>

        {/* Example prompt selector */}
        <div className="space-y-2.5">
          <span className="block text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Example briefs
          </span>
          <div className="space-y-2">
            {EXAMPLE_PROMPTS.map((ex, idx) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setPrompt(ex.text);
                  setValidationError(null);
                }}
                className={`flex w-full items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  idx === 0
                    ? "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
                    : "border-[var(--border)] bg-[var(--bg-subtle)]/50 hover:bg-[var(--bg-surface)]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-primary)]">
                    <Sparkles className="h-3 w-3 text-[var(--text-secondary)]" />
                    <span>{ex.label}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[12px] text-[var(--text-secondary)]">
                    “{ex.text}”
                  </p>
                </div>
                <span className="shrink-0 text-[11.5px] font-medium text-[var(--text-secondary)]">
                  Use prompt
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[var(--border)] pt-5">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--action-primary)] px-4 py-2.5 text-[13.5px] font-medium text-[var(--action-primary-text)] transition-colors hover:bg-[var(--action-primary-hover)]"
          >
            <span>Create research brief</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
