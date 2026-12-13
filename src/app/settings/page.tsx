"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { AI_PROVIDER_CATALOG } from "@/lib/ai-providers";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Badge } from "@/components/ui/Badge";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import type { AIProviderId } from "@/types/scout";

const PROVIDER_ORDER: AIProviderId[] = ["gemini", "openai", "anthropic", "custom"];

export default function SettingsPage() {
  const router = useRouter();
  const {
    user,
    supabaseEnabled,
    neonEnabled,
    aiStatus,
    signOut,
    settings,
    updateSettings,
    setActiveProvider,
    updateProviderConfig,
    resetDemoWorkspace,
    pushToast,
  } = useScout();

  const [resetOpen, setResetOpen] = useState(false);
  const [showKey, setShowKey] = useState<Record<AIProviderId, boolean>>({
    gemini: false,
    openai: false,
    anthropic: false,
    custom: false,
  });
  const [testingId, setTestingId] = useState<AIProviderId | null>(null);
  const [testError, setTestError] = useState<Record<string, string>>({});

  const activeProvider = settings.ai.activeProvider || "gemini";
  const currentConfig = settings.ai.providers[activeProvider];
  const currentMeta = AI_PROVIDER_CATALOG[activeProvider];

  const handleTestKey = async (providerId: AIProviderId) => {
    const cfg = settings.ai.providers[providerId];
    if (!cfg?.apiKey?.trim()) {
      setTestError((prev) => ({ ...prev, [providerId]: "Paste an API key first." }));
      return;
    }

    setTestingId(providerId);
    setTestError((prev) => ({ ...prev, [providerId]: "" }));

    try {
      const res = await fetch("/api/ai/verify-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: providerId,
          apiKey: cfg.apiKey.trim(),
          model: cfg.model,
          baseUrl: cfg.baseUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Key verification failed.");
      }
      updateProviderConfig(providerId, {
        verified: true,
        lastTestedAt: new Date().toLocaleTimeString(),
        lastLatencyMs: data.latencyMs,
      });
      setActiveProvider(providerId);
      pushToast({
        title: `${AI_PROVIDER_CATALOG[providerId].name} connected`,
        description: `Verified ${cfg.model} in ${data.latencyMs}ms.`,
        variant: "success",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Verification failed.";
      updateProviderConfig(providerId, { verified: false });
      setTestError((prev) => ({ ...prev, [providerId]: msg }));
      pushToast({ title: "Key check failed", description: msg, variant: "error" });
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-fade-in">
      <div className="border-b border-[var(--border)] pb-5">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
          Connect your own AI provider keys, manage your account, and configure human-in-the-loop defaults.
        </p>
      </div>

      {/* BYOK AI Providers */}
      <section id="ai-providers" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              AI Providers (Bring Your Own Key)
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
              Keys are stored per-user in your browser and sent only on your active requests—never logged or shared.
            </p>
          </div>
          {currentConfig?.verified ? (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" />
              <span>
                {currentMeta.shortName} · {currentConfig.lastLatencyMs}ms
              </span>
            </Badge>
          ) : (
            <Badge variant="outline">
              <KeyRound className="h-3 w-3" />
              <span>{currentConfig?.apiKey ? "Saved (untested)" : "Not connected"}</span>
            </Badge>
          )}
        </div>

        {/* Provider selector tabs */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PROVIDER_ORDER.map((id) => {
            const meta = AI_PROVIDER_CATALOG[id];
            const cfg = settings.ai.providers[id];
            const isSelected = activeProvider === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveProvider(id)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                  isSelected
                    ? "border-[var(--text-primary)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]"
                    : "border-[var(--border)] bg-[var(--bg-subtle)]/60 hover:bg-[var(--bg-surface)]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                    {meta.shortName}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      cfg?.verified
                        ? "bg-[var(--status-success)]"
                        : cfg?.apiKey
                          ? "bg-[var(--status-warning)]"
                          : "bg-[var(--border-strong)]"
                    }`}
                  />
                </div>
                <span className="mt-1 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                  {cfg?.model || meta.defaultModel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active provider configuration form */}
        <div className="space-y-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                {currentMeta.name}
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                {currentMeta.description}
              </p>
            </div>
            <a
              href={currentMeta.docsUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[12px] font-medium text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
            >
              Get API key
            </a>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)]">
                API key
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showKey[activeProvider] ? "text" : "password"}
                  value={currentConfig?.apiKey || ""}
                  onChange={(e) => {
                    updateProviderConfig(activeProvider, {
                      apiKey: e.target.value,
                      verified: false,
                    });
                    setTestError((prev) => ({ ...prev, [activeProvider]: "" }));
                  }}
                  placeholder={currentMeta.keyPlaceholder}
                  autoComplete="off"
                  className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] pl-3 pr-9 font-mono text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowKey((prev) => ({ ...prev, [activeProvider]: !prev[activeProvider] }))
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="Toggle key visibility"
                >
                  {showKey[activeProvider] ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)]">
                Model
              </label>
              {activeProvider === "custom" ? (
                <input
                  type="text"
                  value={currentConfig?.model || ""}
                  onChange={(e) =>
                    updateProviderConfig("custom", { model: e.target.value, verified: false })
                  }
                  placeholder="deepseek/deepseek-chat"
                  className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 font-mono text-[12.5px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              ) : (
                <select
                  value={currentConfig?.model || currentMeta.defaultModel}
                  onChange={(e) =>
                    updateProviderConfig(activeProvider, {
                      model: e.target.value,
                      verified: false,
                    })
                  }
                  className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13px] text-[var(--text-primary)] focus:outline-none"
                >
                  {currentMeta.models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} ({m.id})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {activeProvider === "custom" ? (
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)]">
                Base URL (OpenAI-compatible)
              </label>
              <input
                type="url"
                value={currentConfig?.baseUrl || ""}
                onChange={(e) =>
                  updateProviderConfig("custom", { baseUrl: e.target.value, verified: false })
                }
                placeholder="https://openrouter.ai/api/v1"
                className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 font-mono text-[12.5px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>
          ) : null}

          {testError[activeProvider] ? (
            <div className="rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3 py-2 text-[12.5px] text-[var(--status-danger)]">
              {testError[activeProvider]}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
            <span className="text-[11.5px] text-[var(--text-muted)]">
              {currentConfig?.verified && currentConfig.lastTestedAt
                ? `Last verified at ${currentConfig.lastTestedAt}`
                : "Test connection to confirm key validity and model access."}
            </span>

            <div className="flex items-center gap-2">
              {currentConfig?.apiKey ? (
                <button
                  type="button"
                  onClick={() =>
                    updateProviderConfig(activeProvider, { apiKey: "", verified: false })
                  }
                  className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-[12px] text-[var(--text-secondary)] hover:text-[var(--status-danger)]"
                >
                  Clear key
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => void handleTestKey(activeProvider)}
                disabled={testingId === activeProvider}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)] disabled:opacity-60"
              >
                {testingId === activeProvider ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" />
                )}
                <span>Test &amp; activate</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Search & Enrichment Engines */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-3">
            <div>
              <p className="text-[13px] font-medium text-[var(--text-primary)]">
                Exa.ai People Search
              </p>
              <p className="text-[11.5px] text-[var(--text-secondary)]">
                Discovers real public candidate profiles &amp; URLs
              </p>
            </div>
            <Badge variant={aiStatus.exaAvailable ? "success" : "outline"}>
              {aiStatus.exaAvailable ? "Connected" : "Not configured"}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-3">
            <div>
              <p className="text-[13px] font-medium text-[var(--text-primary)]">
                Firecrawl Enrichment
              </p>
              <p className="text-[11.5px] text-[var(--text-secondary)]">
                Extracts live bio &amp; company page markdown
              </p>
            </div>
            <Badge variant={aiStatus.firecrawlAvailable ? "success" : "outline"}>
              {aiStatus.firecrawlAvailable ? "Connected" : "Not configured"}
            </Badge>
          </div>
        </div>
      </section>

      {/* Account & Auth */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
            Account &amp; Authentication
          </h2>
          <Badge variant={neonEnabled || supabaseEnabled ? "success" : "outline"}>
            {neonEnabled
              ? "Neon Auth + Postgres connected"
              : supabaseEnabled
                ? "Supabase Auth connected"
                : "Local session mode"}
          </Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:grid-cols-2">
          <div>
            <label className="block text-[12px] text-[var(--text-secondary)]">Full name</label>
            <input
              type="text"
              value={settings.profile.name}
              onChange={(e) =>
                updateSettings({
                  profile: {
                    ...settings.profile,
                    name: e.target.value,
                    initials: e.target.value
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase(),
                  },
                })
              }
              className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[var(--text-secondary)]">Role</label>
            <input
              type="text"
              value={settings.profile.role}
              onChange={(e) =>
                updateSettings({ profile: { ...settings.profile, role: e.target.value } })
              }
              className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[var(--text-secondary)]">Organization</label>
            <input
              type="text"
              value={settings.profile.organization}
              onChange={(e) =>
                updateSettings({
                  profile: { ...settings.profile, organization: e.target.value },
                })
              }
              className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[var(--text-secondary)]">Signed-in email</label>
            <input
              type="email"
              value={user?.email || settings.profile.email}
              disabled
              className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 text-[13px] text-[var(--text-muted)]"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4 sm:col-span-2">
            <span className="text-[12px] text-[var(--text-secondary)]">
              Auth provider: {user?.provider.replace("_", " ") || "local"}
            </span>
            <button
              type="button"
              onClick={() => void signOut().then(() => router.push("/login"))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </section>

      {/* Theme */}
      <section className="space-y-4">
        <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Theme</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <div>
            <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
              Interface appearance
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
              Follows your system preference on first visit and persists locally.
            </p>
          </div>
          <ThemeToggle />
        </div>
      </section>

      {/* AI Preferences */}
      <section className="space-y-4">
        <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
          Workflow preferences
        </h2>

        <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                Preferred research depth
              </p>
              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                Controls how many research questions and seniority requirements Scout proposes.
              </p>
            </div>
            <select
              value={settings.ai.researchDepth}
              onChange={(e) =>
                updateSettings({
                  ai: {
                    ...settings.ai,
                    researchDepth: e.target.value as "focused" | "balanced" | "comprehensive",
                  },
                })
              }
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13px] text-[var(--text-primary)]"
            >
              <option value="focused">Focused</option>
              <option value="balanced">Balanced</option>
              <option value="comprehensive">Comprehensive</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                Default matching strictness
              </p>
              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                Determines how heavily information gaps penalise candidate match scores.
              </p>
            </div>
            <select
              value={settings.ai.matchingStrictness}
              onChange={(e) =>
                updateSettings({
                  ai: {
                    ...settings.ai,
                    matchingStrictness: e.target.value as "flexible" | "balanced" | "strict",
                  },
                })
              }
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13px] text-[var(--text-primary)]"
            >
              <option value="flexible">Flexible</option>
              <option value="balanced">Balanced</option>
              <option value="strict">Strict</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                Ask for clarification when criteria are ambiguous
              </p>
              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                Pause workflows for human input instead of silently guessing scope trade-offs.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.ai.askClarificationOnAmbiguity}
              onChange={(e) =>
                updateSettings({
                  ai: { ...settings.ai, askClarificationOnAmbiguity: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[var(--action-primary)]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                Require human review for AI recommendations
              </p>
              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                Require explicit consultant approval on outreach drafts and shortlist transitions.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.ai.requireHumanReview}
              onChange={(e) =>
                updateSettings({
                  ai: { ...settings.ai, requireHumanReview: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[var(--action-primary)]"
            />
          </label>
        </div>
      </section>

      {/* Restore sample projects */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
              Reset workspace projects
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
              Restore the starter research projects and experts. Your connected AI keys are kept intact.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset projects</span>
          </button>
        </div>
      </section>

      <ConfirmationDialog
        open={resetOpen}
        title="Reset workspace projects?"
        description="This restores the starter projects and shortlists for this account while preserving your connected AI provider keys."
        confirmLabel="Reset projects"
        destructive
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoWorkspace();
          setResetOpen(false);
        }}
      />
    </div>
  );
}
