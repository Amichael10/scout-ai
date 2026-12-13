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
  RefreshCw,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import {
  AI_PROVIDER_CATALOG,
  CUSTOM_PROVIDER_PRESETS,
  normalizeProviderModel,
} from "@/lib/ai-providers";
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
    resetTemplateWorkspace,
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
  const [fetchingModelsId, setFetchingModelsId] = useState<AIProviderId | null>(null);
  const [liveModels, setLiveModels] = useState<
    Partial<Record<AIProviderId, { id: string; label: string }[]>>
  >({});
  const [manualModelMode, setManualModelMode] = useState<Record<string, boolean>>({});
  const [testError, setTestError] = useState<Record<string, string>>({});

  const activeProvider = settings.ai.activeProvider || "gemini";
  const currentConfig = settings.ai.providers[activeProvider];
  const currentMeta = AI_PROVIDER_CATALOG[activeProvider];
  const activeCustomPreset = CUSTOM_PROVIDER_PRESETS.find(
    (p) =>
      currentConfig?.baseUrl &&
      p.baseUrl.toLowerCase().replace(/\/+$/, "") ===
        currentConfig.baseUrl.toLowerCase().replace(/\/+$/, "")
  );

  const isLocalCustomEndpoint =
    activeProvider === "custom" &&
    Boolean(
      currentConfig?.baseUrl &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(currentConfig.baseUrl)
    );

  const availableModels =
    liveModels[activeProvider]?.length
      ? liveModels[activeProvider]!
      : currentMeta.models;

  const effectiveModelValue = normalizeProviderModel(
    activeProvider,
    currentConfig?.model
  );

  const handleFetchModels = async (providerId: AIProviderId) => {
    const cfg = settings.ai.providers[providerId];
    const isLocal =
      providerId === "custom" &&
      Boolean(cfg?.baseUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(cfg.baseUrl));
    if (!cfg?.apiKey?.trim() && !isLocal) {
      setTestError((prev) => ({
        ...prev,
        [providerId]: "Paste an API key first to fetch live models.",
      }));
      return;
    }

    setFetchingModelsId(providerId);
    setTestError((prev) => ({ ...prev, [providerId]: "" }));

    try {
      const res = await fetch("/api/ai/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: providerId,
          apiKey: cfg?.apiKey?.trim() || "",
          baseUrl: cfg?.baseUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not fetch models.");
      }
      const fetched = Array.isArray(data.models) ? data.models : [];
      if (fetched.length === 0) {
        throw new Error("No chat-capable models returned by this endpoint.");
      }
      setLiveModels((prev) => ({ ...prev, [providerId]: fetched }));
      setManualModelMode((prev) => ({ ...prev, [providerId]: false }));
      if (!fetched.some((m: { id: string }) => m.id === cfg?.model)) {
        updateProviderConfig(providerId, { model: fetched[0].id, verified: false });
      }
      pushToast({
        title: `Loaded ${fetched.length} models`,
        description: `Fetched live models from ${AI_PROVIDER_CATALOG[providerId].shortName}.`,
        variant: "success",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to fetch models.";
      setTestError((prev) => ({ ...prev, [providerId]: msg }));
    } finally {
      setFetchingModelsId(null);
    }
  };

  const handleTestKey = async (providerId: AIProviderId) => {
    const cfg = settings.ai.providers[providerId];
    const isLocal =
      providerId === "custom" &&
      Boolean(cfg?.baseUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(cfg.baseUrl));
    if (!cfg?.apiKey?.trim() && !isLocal) {
      setTestError((prev) => ({ ...prev, [providerId]: "Paste an API key first." }));
      return;
    }

    setTestingId(providerId);
    setTestError((prev) => ({ ...prev, [providerId]: "" }));

    try {
      const modelToUse = normalizeProviderModel(providerId, cfg?.model);
      const res = await fetch("/api/ai/verify-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: providerId,
          apiKey: cfg?.apiKey?.trim() || "",
          model: modelToUse,
          baseUrl: cfg?.baseUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Key verification failed.");
      }
      updateProviderConfig(providerId, {
        model: modelToUse,
        verified: true,
        lastTestedAt: new Date().toLocaleTimeString(),
        lastLatencyMs: data.latencyMs,
      });
      setActiveProvider(providerId);
      pushToast({
        title: `${AI_PROVIDER_CATALOG[providerId].name} connected`,
        description: `Verified ${modelToUse} in ${data.latencyMs}ms.`,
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
                {activeProvider === "custom" && activeCustomPreset
                  ? `${activeCustomPreset.name} (Custom Provider)`
                  : currentMeta.name}
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                {activeProvider === "custom" && activeCustomPreset?.hint
                  ? activeCustomPreset.hint
                  : currentMeta.description}
              </p>
            </div>
            <a
              href={
                activeProvider === "custom" && activeCustomPreset
                  ? activeCustomPreset.docsUrl
                  : currentMeta.docsUrl
              }
              target="_blank"
              rel="noreferrer"
              className="text-[12px] font-medium text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
            >
              Get API key
            </a>
          </div>

          {activeProvider === "custom" ? (
            <div className="space-y-1.5">
              <span className="block text-[11.5px] font-medium text-[var(--text-secondary)]">
                Quick provider presets
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CUSTOM_PROVIDER_PRESETS.map((preset) => {
                  const selected = activeCustomPreset?.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        updateProviderConfig("custom", {
                          baseUrl: preset.baseUrl,
                          model: preset.defaultModel,
                          verified: false,
                        });
                        setLiveModels((prev) => ({ ...prev, custom: undefined }));
                        setTestError((prev) => ({ ...prev, custom: "" }));
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        selected
                          ? "border-[var(--text-primary)] bg-[var(--action-primary)] text-[var(--action-primary-text)]"
                          : "border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)]">
                API key {isLocalCustomEndpoint ? "(optional for localhost)" : ""}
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
                  placeholder={
                    activeProvider === "custom" && activeCustomPreset
                      ? activeCustomPreset.keyPlaceholder
                      : currentMeta.keyPlaceholder
                  }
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
              <div className="flex items-center justify-between gap-2">
                <label className="block text-[12px] font-medium text-[var(--text-secondary)]">
                  Model
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleFetchModels(activeProvider)}
                    disabled={fetchingModelsId === activeProvider}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${
                        fetchingModelsId === activeProvider ? "animate-spin" : ""
                      }`}
                    />
                    <span>Fetch models</span>
                  </button>
                  {activeProvider !== "custom" ? (
                    <button
                      type="button"
                      onClick={() =>
                        setManualModelMode((prev) => ({
                          ...prev,
                          [activeProvider]: !prev[activeProvider],
                        }))
                      }
                      className="text-[11px] font-medium text-[var(--text-muted)] underline underline-offset-2 hover:text-[var(--text-primary)]"
                    >
                      {manualModelMode[activeProvider] ? "Use list" : "Custom ID"}
                    </button>
                  ) : null}
                </div>
              </div>

              {activeProvider === "custom" ? (
                <div className="mt-1.5 space-y-2">
                  {liveModels.custom?.length ? (
                    <select
                      value={
                        liveModels.custom.some((m) => m.id === currentConfig?.model)
                          ? currentConfig?.model
                          : "__manual__"
                      }
                      onChange={(e) => {
                        if (e.target.value !== "__manual__") {
                          updateProviderConfig("custom", {
                            model: e.target.value,
                            verified: false,
                          });
                        }
                      }}
                      className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 font-mono text-[12.5px] text-[var(--text-primary)] focus:outline-none"
                    >
                      {liveModels.custom.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.id}
                        </option>
                      ))}
                      <option value="__manual__">Type custom model ID below...</option>
                    </select>
                  ) : null}
                  <input
                    type="text"
                    value={currentConfig?.model || ""}
                    onChange={(e) =>
                      updateProviderConfig("custom", { model: e.target.value, verified: false })
                    }
                    placeholder="e.g. deepseek-chat, command-a-03-2025, grok-3-mini"
                    className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 font-mono text-[12.5px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                  />
                  {activeCustomPreset ? (
                    <div className="flex flex-wrap gap-1">
                      {activeCustomPreset.models.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            updateProviderConfig("custom", { model: m, verified: false })
                          }
                          className={`rounded border px-2 py-0.5 font-mono text-[10.5px] transition-colors ${
                            currentConfig?.model === m
                              ? "border-[var(--text-primary)] bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]"
                              : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : manualModelMode[activeProvider] ? (
                <input
                  type="text"
                  value={currentConfig?.model || ""}
                  onChange={(e) =>
                    updateProviderConfig(activeProvider, {
                      model: e.target.value,
                      verified: false,
                    })
                  }
                  placeholder={currentMeta.defaultModel}
                  className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 font-mono text-[12.5px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              ) : (
                <select
                  value={
                    availableModels.some((m) => m.id === effectiveModelValue)
                      ? effectiveModelValue
                      : availableModels[0]?.id || currentMeta.defaultModel
                  }
                  onChange={(e) =>
                    updateProviderConfig(activeProvider, {
                      model: e.target.value,
                      verified: false,
                    })
                  }
                  className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13px] text-[var(--text-primary)] focus:outline-none"
                >
                  {availableModels.map((m) => (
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
                Base URL (OpenAI-compatible or Cohere v2)
              </label>
              <input
                type="url"
                value={currentConfig?.baseUrl || ""}
                onChange={(e) =>
                  updateProviderConfig("custom", { baseUrl: e.target.value, verified: false })
                }
                placeholder="https://api.deepseek.com/v1 or https://api.cohere.com/compatibility/v1"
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
              Defaults to dark mode on first visit and persists your selection locally.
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

      {/* Restore starter templates */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
              Restore starter templates
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
              Restore the starter research templates and sample dossiers. Your connected AI keys are kept intact.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore templates</span>
          </button>
        </div>
      </section>

      <ConfirmationDialog
        open={resetOpen}
        title="Restore starter templates?"
        description="This restores the starter research templates for this account while preserving your connected AI provider keys."
        confirmLabel="Restore templates"
        destructive
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetTemplateWorkspace();
          setResetOpen(false);
        }}
      />
    </div>
  );
}
