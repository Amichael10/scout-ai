"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  FolderKanban,
  LayoutGrid,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";

export function CommandMenu() {
  const router = useRouter();
  const {
    commandOpen,
    setCommandOpen,
    projects,
    experts,
    setInspectedExpertId,
    toggleTheme,
    resolvedTheme,
  } = useScout();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedProjects = projects.filter(
      (p) => !q || p.title.toLowerCase().includes(q) || p.criteria.geography.toLowerCase().includes(q)
    );
    const matchedExperts = experts.filter(
      (e) =>
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.company.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
    );
    return {
      projects: matchedProjects.slice(0, 4),
      experts: matchedExperts.slice(0, 5),
    };
  }, [query, projects, experts]);

  if (!commandOpen) return null;

  const navigate = (path: string) => {
    setCommandOpen(false);
    setQuery("");
    router.push(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-[1px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Command menu"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-popover)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, experts, or jump to a workspace..."
            className="w-full bg-transparent text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close command menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {/* Quick actions */}
          <div className="px-2 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Actions & Navigation
          </div>
          <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => navigate("/projects/new")}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              <Plus className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>Start new research</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>Overview dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/experts")}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              <Users className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>Browse experts</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/shortlists")}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>Shortlists & Outreach</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/settings")}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              <Settings className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>Research settings</span>
            </button>
            <button
              type="button"
              onClick={() => {
                toggleTheme();
                setCommandOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              )}
              <span>Toggle {resolvedTheme === "dark" ? "light" : "dark"} theme</span>
            </button>
          </div>

          {filtered.projects.length > 0 ? (
            <>
              <div className="mt-2 px-2 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Research Projects
              </div>
              {filtered.projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-[var(--bg-secondary)]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FolderKanban className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                    <span className="truncate font-medium text-[var(--text-primary)]">{p.title}</span>
                  </div>
                  <span className="ml-2 shrink-0 text-[11px] text-[var(--text-muted)]">
                    {p.criteria.geography}
                  </span>
                </button>
              ))}
            </>
          ) : null}

          {filtered.experts.length > 0 ? (
            <>
              <div className="mt-2 px-2 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Experts
              </div>
              {filtered.experts.map((exp) => (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => {
                    setCommandOpen(false);
                    setQuery("");
                    setInspectedExpertId(exp.id);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-[var(--bg-secondary)]"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-[var(--text-primary)]">{exp.name}</span>
                    <span className="ml-2 text-[12px] text-[var(--text-secondary)]">
                      {exp.title} · {exp.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                    <span>{exp.matchScore}%</span>
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </button>
              ))}
            </>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
          <span>Press Esc to close</span>
          <span className="font-mono">Cmd/Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
