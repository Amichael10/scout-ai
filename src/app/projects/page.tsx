"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban, Plus } from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ProjectsIndexPage() {
  const { projects } = useScout();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Research projects
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
            Structured research briefs, active AI discovery workflows, and confirmed expert scopes.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--action-primary)] px-4 py-2 text-[13px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
        >
          <Plus className="h-4 w-4" />
          <span>New research</span>
        </Link>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No research projects yet"
          description="Describe a business question to generate structured expert criteria and start a discovery workflow."
          action={
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--action-primary)] px-4 py-2 text-[13px] font-medium text-[var(--action-primary-text)]"
            >
              <Plus className="h-4 w-4" />
              <span>Start new research</span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[15.5px] font-semibold text-[var(--text-primary)] group-hover:underline">
                    {project.title}
                  </h2>
                  <Badge
                    variant={
                      project.status === "completed"
                        ? "success"
                        : project.status === "needs_attention"
                          ? "warning"
                          : project.status === "cancelled"
                            ? "danger"
                            : "neutral"
                    }
                  >
                    {project.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Badge variant="outline">{project.criteria.geography}</Badge>
                  {project.criteria.industries.slice(0, 2).map((ind) => (
                    <Badge key={ind} variant="neutral">
                      {ind}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-[12px] text-[var(--text-secondary)]">
                <div className="flex items-center gap-4">
                  <span>
                    <strong className="font-mono text-[var(--text-primary)]">
                      {project.discoveredCount}
                    </strong>{" "}
                    discovered
                  </span>
                  <span>
                    <strong className="font-mono text-[var(--text-primary)]">
                      {project.shortlistedCount}
                    </strong>{" "}
                    shortlisted
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
                  <span>Open workspace</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
