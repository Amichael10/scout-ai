"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, KeyRound, RotateCcw, Sparkles } from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { CriteriaEditor } from "@/components/research/CriteriaEditor";
import type { ResearchCriteria } from "@/types/scout";

const ANALYZING_STEPS = [
  {
    num: "01",
    label: "Parsing plain-language research objective",
    detail: "Identifying primary commercial & regulatory questions",
  },
  {
    num: "02",
    label: "Mapping target geographies & industry sectors",
    detail: "Extracting markets, value-chain layers, and seniority floor",
  },
  {
    num: "03",
    label: "Defining ideal operator profiles & exclusions",
    detail: "Separating practitioners from theorists or out-of-scope roles",
  },
  {
    num: "04",
    label: "Drafting core screening & interview questions",
    detail: "Preparing editable criteria for your human sign-off",
  },
] as const;

function BriefAnalyzingState({
  prompt,
  providerLabel,
}: {
  prompt: string;
  providerLabel: string;
}) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((s) => (s < ANALYZING_STEPS.length - 1 ? s + 1 : s));
    }, 1150);
    return () => clearInterval(timer);
  }, []);

  const progressPct = Math.round(((activeStep + 1) / ANALYZING_STEPS.length) * 92);

  return (
    <div className="mx-auto max-w-3xl py-6 sm:py-10 animate-fade-in">
      <div className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
        {/* Top live header + progress bar */}
        <div className="border-b border-[var(--border)] bg-[var(--bg-subtle)]/70 px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--scout-emerald)] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--scout-emerald)]" />
              </span>
              <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                Structuring your research brief
              </span>
            </div>
            <span className="rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
              {providerLabel}
            </span>
          </div>

          <p className="mt-2 line-clamp-1 text-[12.5px] text-[var(--text-secondary)]">
            “{prompt}”
          </p>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-secondary)]">
            <motion.div
              initial={{ width: "12%" }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
              className="h-full rounded-full bg-[var(--scout-emerald)]"
            />
          </div>
        </div>

        {/* Live multi-step pipeline */}
        <div className="divide-y divide-[var(--border)] px-6 py-2">
          {ANALYZING_STEPS.map((st, idx) => {
            const done = idx < activeStep;
            const current = idx === activeStep;
            return (
              <div
                key={st.num}
                className={`flex items-start justify-between gap-4 py-3.5 transition-opacity duration-300 ${
                  idx > activeStep ? "opacity-45" : "opacity-100"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[10.5px] font-semibold ${
                      done
                        ? "bg-[var(--status-success-bg)] text-[var(--status-success)]"
                        : current
                          ? "bg-[var(--action-primary)] text-[var(--action-primary-text)]"
                          : "bg-[var(--bg-secondary)] text-[var(--text-muted)]"
                    }`}
                  >
                    {done ? <Check className="h-3 w-3" /> : st.num}
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-[var(--text-primary)]">{st.label}</p>
                    <p className="text-[11.5px] text-[var(--text-secondary)]">{st.detail}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
                  {done ? "Done" : current ? "Active..." : "Queued"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Layout-matched ghost skeleton preview */}
        <div className="border-t border-[var(--border)] bg-[var(--bg-subtle)]/50 px-6 py-5">
          <div className="mb-3 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            <span>Generating structured criteria preview</span>
            <span>Step 2 preview</span>
          </div>
          <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2 sm:col-span-2">
                <div className="h-2.5 w-24 rounded ghost-bar" />
                <div className="h-3.5 w-full rounded ghost-bar" />
                <div className="h-3.5 w-4/5 rounded ghost-bar" />
              </div>
              <div className="space-y-2 border-t border-[var(--border)] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                <div className="h-2.5 w-20 rounded ghost-bar" />
                <div className="h-6 w-28 rounded-md ghost-bar" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
              <div className="h-6 w-28 rounded-lg ghost-bar" />
              <div className="h-6 w-36 rounded-lg ghost-bar" />
              <div className="h-6 w-24 rounded-lg ghost-bar" />
              <div className="h-6 w-32 rounded-lg ghost-bar" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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
  const { createProject, settings, activeByok, hasAiAccess, activeProviderLabel } = useScout();

  const [stage, setStage] = useState<"prompt" | "analyzing" | "review">("prompt");
  const [prompt, setPrompt] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [modelLabel, setModelLabel] = useState(activeProviderLabel);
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
      <BriefAnalyzingState
        prompt={prompt.trim()}
        providerLabel={activeProviderLabel}
      />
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
            {hasAiAccess ? (
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
            ) : (
              <KeyRound className="h-3 w-3 text-[var(--status-warning)]" />
            )}
            <span>{hasAiAccess ? activeProviderLabel : "Connect AI key"}</span>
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

        {/* Starter brief templates */}
        <div className="space-y-2.5">
          <span className="block text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Starter brief templates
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
