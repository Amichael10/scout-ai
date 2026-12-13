"use client";

import React, { useMemo, useState } from "react";
import {
  BookmarkPlus,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { ExpertCard } from "@/components/experts/ExpertCard";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ExpertsPage() {
  const {
    experts,
    isShortlisted,
    addToShortlist,
    removeFromShortlist,
    bulkAddToShortlist,
    setInspectedExpertId,
  } = useScout();

  const [query, setQuery] = useState("");
  const [industryFilter, setIndustryFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [skillFilter, setSkillFilter] = useState("all");
  const [minYears, setMinYears] = useState<number>(0);
  const [matchStrength, setMatchStrength] = useState<
    "all" | "excellent" | "strong" | "good" | "partial"
  >("all");
  const [sortBy, setSortBy] = useState<"score" | "experience" | "name">("score");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const uniqueIndustries = useMemo(
    () => Array.from(new Set(experts.flatMap((e) => e.industries))).sort(),
    [experts]
  );
  const uniqueLocations = useMemo(
    () => Array.from(new Set(experts.map((e) => e.country))).sort(),
    [experts]
  );
  const uniqueSkills = useMemo(
    () => Array.from(new Set(experts.flatMap((e) => e.skills))).sort(),
    [experts]
  );

  const filteredExperts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return experts
      .filter((e) => {
        if (q) {
          const haystack = [
            e.name,
            e.title,
            e.company,
            e.location,
            e.oneLineSummary,
            ...e.skills,
            ...e.industries,
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (industryFilter !== "all" && !e.industries.includes(industryFilter)) return false;
        if (locationFilter !== "all" && e.country !== locationFilter) return false;
        if (skillFilter !== "all" && !e.skills.includes(skillFilter)) return false;
        if (e.yearsExperience < minYears) return false;
        if (matchStrength === "excellent" && e.matchScore < 90) return false;
        if (matchStrength === "strong" && (e.matchScore < 80 || e.matchScore >= 90)) return false;
        if (matchStrength === "good" && (e.matchScore < 70 || e.matchScore >= 80)) return false;
        if (matchStrength === "partial" && e.matchScore >= 70) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "score") return b.matchScore - a.matchScore;
        if (sortBy === "experience") return b.yearsExperience - a.yearsExperience;
        return a.name.localeCompare(b.name);
      });
  }, [
    experts,
    query,
    industryFilter,
    locationFilter,
    skillFilter,
    minYears,
    matchStrength,
    sortBy,
  ]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeFiltersCount =
    (industryFilter !== "all" ? 1 : 0) +
    (locationFilter !== "all" ? 1 : 0) +
    (skillFilter !== "all" ? 1 : 0) +
    (minYears > 0 ? 1 : 0) +
    (matchStrength !== "all" ? 1 : 0);

  const clearFilters = () => {
    setQuery("");
    setIndustryFilter("all");
    setLocationFilter("all");
    setSkillFilter("all");
    setMinYears(0);
    setMatchStrength("all");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Experts
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
            {filteredExperts.length} expert{filteredExperts.length === 1 ? "" : "s"} match your
            research criteria.{" "}
            <span className="text-[var(--text-muted)]">
              Scores are illustrative decision-support estimates based on demo profiles.
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "grid"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "list"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Search, filter & sort controls */}
      <div className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, job title, company, location, or skill..."
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] pl-9 pr-3 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersExpanded((f) => !f)}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-[13px] font-medium transition-colors ${
                filtersExpanded || activeFiltersCount > 0
                  ? "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeFiltersCount > 0 ? (
                <span className="rounded-full bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10.5px]">
                  {activeFiltersCount}
                </span>
              ) : null}
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "score" | "experience" | "name")}
              aria-label="Sort experts"
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            >
              <option value="score">Sort: Match score</option>
              <option value="experience">Sort: Experience</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>
          </div>
        </div>

        {filtersExpanded ? (
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2 lg:grid-cols-5 animate-fade-in">
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Industry
              </label>
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-[12.5px] text-[var(--text-primary)]"
              >
                <option value="all">All industries</option>
                {uniqueIndustries.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Location
              </label>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-[12.5px] text-[var(--text-primary)]"
              >
                <option value="all">All locations</option>
                {uniqueLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Relevant skill
              </label>
              <select
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-[12.5px] text-[var(--text-primary)]"
              >
                <option value="all">All skills</option>
                {uniqueSkills.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Min. experience
              </label>
              <select
                value={minYears}
                onChange={(e) => setMinYears(Number(e.target.value))}
                className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-[12.5px] text-[var(--text-primary)]"
              >
                <option value={0}>Any tenure</option>
                <option value={5}>5+ years</option>
                <option value={8}>8+ years</option>
                <option value={10}>10+ years</option>
                <option value={12}>12+ years</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Match strength
              </label>
              <select
                value={matchStrength}
                onChange={(e) =>
                  setMatchStrength(
                    e.target.value as "all" | "excellent" | "strong" | "good" | "partial"
                  )
                }
                className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-[12.5px] text-[var(--text-primary)]"
              >
                <option value="all">All scores</option>
                <option value="excellent">Excellent (90%+)</option>
                <option value="strong">Strong (80–89%)</option>
                <option value="good">Good (70–79%)</option>
                <option value="partial">Partial (&lt;70%)</option>
              </select>
            </div>
          </div>
        ) : null}

        {/* Bulk selection bar */}
        {selectedIds.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 animate-fade-in">
            <span className="text-[13px] font-medium text-[var(--text-primary)]">
              <span className="font-mono">{selectedIds.length}</span> expert
              {selectedIds.length === 1 ? "" : "s"} selected
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  bulkAddToShortlist(selectedIds);
                  setSelectedIds([]);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--action-primary)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)]"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>Add to shortlist</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3 w-3" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Results */}
      {filteredExperts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No experts match these filters"
          description="Try broadening your industry, location, or minimum years of experience filter."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            >
              Reset all filters
            </button>
          }
        />
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
              : "space-y-2.5"
          }
        >
          {filteredExperts.map((expert) => (
            <ExpertCard
              key={expert.id}
              expert={expert}
              shortlisted={isShortlisted(expert.id)}
              selected={selectedIds.includes(expert.id)}
              viewMode={viewMode}
              onToggleSelect={toggleSelect}
              onToggleShortlist={(id) =>
                isShortlisted(id) ? removeFromShortlist(id) : addToShortlist(id)
              }
              onOpenProfile={(id) => setInspectedExpertId(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
