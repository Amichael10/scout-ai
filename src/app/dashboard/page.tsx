"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  KeyRound,
  PauseCircle,
  Plus,
  Sparkles,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ProjectStatus } from "@/types/scout";

function statusMeta(status: ProjectStatus) {
  switch (status) {
    case "needs_attention":
      return { label: "Needs attention", variant: "warning" as const };
    case "running":
      return { label: "In progress", variant: "neutral" as const };
    case "completed":
      return { label: "Completed", variant: "success" as const };
    case "paused":
      return { label: "Paused", variant: "outline" as const };
    case "cancelled":
      return { label: "Cancelled", variant: "danger" as const };
    default:
      return { label: "Draft", variant: "outline" as const };
  }
}

export default function DashboardPage() {
  const { projects, metrics, recentActivity, settings, activeByok, activeProviderLabel } =
    useScout();
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  const filteredProjects = useMemo(() => {
    if (filter === "active") {
      return projects.filter(
        (p) => p.status === "running" || p.status === "needs_attention" || p.status === "paused"
      );
    }
    if (filter === "completed") {
      return projects.filter((p) => p.status === "completed");
    }
    return projects;
  }, [projects, filter]);

  const firstName = settings.profile.name.split(" ")[0] || "Alex";

  const metricItems = [
    {
      label: "Active research projects",
      value: String(metrics.activeProjects).padStart(2, "0"),
      href: "/projects",
    },
    {
      label: "Experts discovered",
      value: String(metrics.expertsDiscovered),
      href: "/experts",
    },
    {
      label: "Experts shortlisted",
      value: String(metrics.expertsShortlisted).padStart(2, "0"),
      href: "/shortlists",
    },
    {
      label: "Outreach awaiting approval",
      value: String(metrics.outreachAwaitingApproval).padStart(2, "0"),
      href: "/shortlists?tab=outreach",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-7 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[30px]">
            Good morning, {firstName}.
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--text-secondary)]">
            Here&apos;s what&apos;s happening across your research.
          </p>
        </div>

        <Link
          href="/projects/new"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--action-primary)] px-4 py-2.5 text-[13px] font-medium text-[var(--action-primary-text)] transition-colors hover:bg-[var(--action-primary-hover)]"
        >
          <Plus className="h-4 w-4" />
          <span>Start new research</span>
        </Link>
      </section>

      {/* BYOK Onboarding Prompt if user hasn't connected a key yet */}
      {!activeByok ? (
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]">
              <KeyRound className="h-4 w-4 text-[var(--text-primary)]" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Connect your AI provider key to run live discovery
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                Add your personal Google Gemini, OpenAI (ChatGPT), or Anthropic (Claude) API key in
                Settings so new briefs generate real bespoke experts and outreach.
              </p>
            </div>
          </div>
          <Link
            href="/settings#ai-providers"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-3.5 py-2 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
          >
            <span>Connect API key</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2.5 text-[12.5px]">
          <span className="flex items-center gap-2 text-[var(--text-secondary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
            <span>
              Active AI engine: <strong className="font-medium text-[var(--text-primary)]">{activeProviderLabel}</strong>
            </span>
          </span>
          <Link href="/settings#ai-providers" className="text-[12px] font-medium text-[var(--text-primary)] hover:underline">
            Manage keys
          </Link>
        </div>
      )}

      {/* Understated metrics strip */}
      <section aria-label="Workspace overview metrics">
        <div className="grid grid-cols-2 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {metricItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group flex flex-col justify-between p-5 transition-colors hover:bg-[var(--bg-subtle)]"
            >
              <span className="text-[12.5px] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                {item.label}
              </span>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  {item.value}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Main two-column workspace split: Active Research + Recent Activity */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              Active research
            </h2>
            <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-[12px]">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "active", label: "In progress" },
                  { id: "completed", label: "Completed" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    filter === tab.id
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No matching research projects"
              description="Start a new research brief or switch filters to view completed studies."
              action={
                <Link
                  href="/projects/new"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-3.5 py-2 text-[12.5px] font-medium text-[var(--action-primary-text)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Start new research</span>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
              {filteredProjects.map((project) => {
                const meta = statusMeta(project.status);
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="group block p-5 transition-colors hover:bg-[var(--bg-subtle)]/70"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-[14.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] group-hover:underline">
                            {project.title}
                          </h3>
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                          {project.description}
                        </p>
                      </div>

                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]" />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-4 text-[12px] text-[var(--text-secondary)]">
                        <span>
                          <strong className="font-mono font-medium text-[var(--text-primary)]">
                            {project.discoveredCount}
                          </strong>{" "}
                          discovered
                        </span>
                        <span>
                          <strong className="font-mono font-medium text-[var(--text-primary)]">
                            {project.shortlistedCount}
                          </strong>{" "}
                          shortlisted
                        </span>
                        <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                          <Clock className="h-3 w-3" />
                          {project.updatedAt}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--bg-secondary)]">
                          <div
                            className="h-full rounded-full bg-[var(--text-primary)] transition-all duration-300"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="w-8 text-right font-mono text-[11px] text-[var(--text-secondary)]">
                          {project.progress}%
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              Recent activity
            </h2>
            <span className="text-[11.5px] text-[var(--text-muted)]">Chronological</span>
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No recent activity"
              description="Scout activity logs and human review milestones will appear here."
            />
          ) : (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
              <div className="relative space-y-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-[var(--border)]">
                {recentActivity.slice(0, 6).map((item) => {
                  const Icon =
                    item.type === "brief_completed" || item.type === "outreach_approved"
                      ? CheckCircle2
                      : item.type === "clarification_resolved"
                        ? PauseCircle
                        : Sparkles;
                  return (
                    <div key={item.id} className="relative pl-6">
                      <span className="absolute left-0 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]">
                        <Icon className="h-2 w-2 text-[var(--text-secondary)]" />
                      </span>
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-[13px] font-medium text-[var(--text-primary)]">
                          {item.title}
                        </p>
                        <span className="shrink-0 font-mono text-[10.5px] text-[var(--text-muted)]">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
