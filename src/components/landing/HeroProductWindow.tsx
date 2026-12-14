"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  Check,
  CheckCircle2,
  FileText,
  KeyRound,
  ListChecks,
  Mail,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { ScoutLogo } from "@/components/brand/ScoutLogo";
import { AnimatedSquareButton } from "@/components/ui/AnimatedSquareButton";
import { CandidateAvatar } from "@/components/landing/CandidateAvatar";
import type { StudyPreset } from "@/components/landing/data";

const EASE = [0.2, 0.8, 0.2, 1] as const;

type ProductTab = "brief" | "matches" | "outreach";

const TRUST_FIRMS = [
  "MERIDIAN",
  "NORTHBRIDGE",
  "KESTREL LABS",
  "BANYAN CAPITAL",
  "CAIRN ADVISORY",
];

export function HeroProductWindow({ preset }: { preset: StudyPreset }) {
  const [activeTab, setActiveTab] = useState<ProductTab>("matches");
  const [selectedId, setSelectedId] = useState<string>(preset.candidates[0].id);
  const [outreachTone, setOutreachTone] = useState<"concise" | "consultative">("concise");
  const [approved, setApproved] = useState(false);

  const stageRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });
  const windowY = useTransform(scrollYProgress, [0, 0.45, 1], [24, 0, -16]);
  const windowScale = useTransform(scrollYProgress, [0, 0.4, 1], [0.975, 1, 0.99]);
  const toastY = useTransform(scrollYProgress, [0, 0.5, 1], [14, 0, -22]);
  const signoffY = useTransform(scrollYProgress, [0, 0.5, 1], [22, 0, -28]);

  const selectedCandidate =
    preset.candidates.find((c) => c.id === selectedId) ?? preset.candidates[0];

  return (
    <section
      ref={stageRef}
      aria-label="Scout AI product preview"
      className="mx-auto w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] px-1 pb-14 sm:px-3 sm:pb-20"
    >
      {/* Cal.com-style recessed plate with warm architectural photo backdrop */}
      <div className="relative isolate overflow-hidden rounded-[16px] bg-[var(--cal-plate)] shadow-[var(--cal-shadow-plate)] sm:rounded-[22px]">
        {/* Architectural office photo + subtle grid layer behind window */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src="/images/hero-office-backdrop.jpg"
            alt=""
            fill
            preload
            sizes="(max-width: 1260px) 100vw, 1260px"
            className="object-cover opacity-50 saturate-[0.85] dark:opacity-22"
          />
          <div className="scout-grid-bg absolute inset-0 opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--cal-plate)]/30 via-transparent to-[var(--cal-plate)]/45" />
        </div>

        {/* Cal-style macOS / OS Top Bar */}
        <div
          aria-hidden="true"
          className="hidden h-[30px] items-center gap-5 border-b border-[var(--cal-line)] bg-[var(--cal-raised)]/82 px-5 text-[12.5px] font-medium text-[var(--cal-ink)] backdrop-blur-md sm:flex md:px-7"
        >
          <span className="font-bold tracking-tight">Scout AI</span>
          <span className="text-[var(--cal-muted)]">Briefs</span>
          <span className="text-[var(--cal-muted)]">Experts</span>
          <span className="text-[var(--cal-muted)]">Shortlist</span>
          <span className="text-[var(--cal-muted)]">Outreach</span>
          <span className="ml-auto flex items-center gap-2 font-mono text-[11px] text-[var(--cal-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-dot" />
            <span>BYOK Connected</span>
          </span>
        </div>

        {/* Desktop Window Container */}
        <div className="relative px-3 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-14 lg:px-14 lg:pb-16 lg:pt-20">
          {/* Floating Live Decomposition Card (sits cleanly above/overlapping top-left margin without hiding traffic lights) */}
          <motion.div
            key={`toast-${preset.id}`}
            style={{ y: toastY }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="relative z-20 mb-3 inline-flex items-center gap-3 rounded-xl border border-[var(--cal-line)] bg-[var(--cal-raised)]/95 px-3.5 py-2 shadow-[var(--cal-shadow-float)] backdrop-blur-md sm:absolute sm:left-8 sm:top-4 sm:mb-0 lg:left-12 lg:top-5"
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--cal-accent)]/12 text-[var(--cal-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div className="text-left">
              <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[var(--cal-ink)]">
                <span>Brief decomposed</span>
                <span className="font-mono text-[10.5px] text-[var(--cal-muted)]">
                  {preset.latency}
                </span>
              </div>
              <div className="text-[11px] text-[var(--cal-muted)]">
                {preset.regionTag} · {preset.criteriaCount} weighted criteria active
              </div>
            </div>
          </motion.div>

          {/* Main Elevated App Window with Scroll Lift */}
          <motion.div
            style={{ y: windowY, scale: windowScale }}
            className="relative mx-auto max-w-[980px] overflow-hidden rounded-[12px] bg-[var(--cal-raised)] shadow-[var(--cal-shadow-window)] sm:rounded-[14px]"
          >
            {/* Window Top Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cal-line)] bg-[var(--cal-raised)] px-4 py-2.5 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <div className="hidden items-center gap-1.5 rounded-md bg-[var(--cal-field)] px-2.5 py-1 font-mono text-[11px] text-[var(--cal-muted)] sm:flex">
                  <span>{preset.slug}</span>
                </div>
              </div>

              {/* Interactive Stage Switcher */}
              <div
                role="tablist"
                aria-label="Workspace preview stages"
                className="flex items-center gap-0.5 border border-[var(--cal-line)] bg-[var(--cal-field)] p-0.5"
              >
                {(
                  [
                    { id: "brief", label: "01 Brief" },
                    { id: "matches", label: "02 Matches" },
                    { id: "outreach", label: "03 Outreach" },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`cursor-pointer rounded-none px-2.5 py-1 text-[12px] font-medium transition-all duration-150 ${
                        active
                          ? "bg-[var(--cal-raised)] text-[var(--cal-text)] shadow-[var(--cal-shadow-lift)]"
                          : "text-[var(--cal-muted)] hover:text-[var(--cal-text)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Window Workspace Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Sidebar Rail */}
              <aside className="hidden border-r border-[var(--cal-line)] bg-[var(--cal-plate)]/45 p-4 lg:col-span-3 lg:flex lg:flex-col lg:justify-between">
                <div className="space-y-5">
                  <div className="flex items-center justify-between px-1">
                    <ScoutLogo size={18} accent />
                    <span className="rounded-md bg-[var(--cal-field)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--cal-muted)]">
                      BYOK
                    </span>
                  </div>

                  <nav aria-label="Workspace preview sidebar" className="space-y-1 text-[13px]">
                    {[
                      { id: "brief" as const, icon: FileText, label: "Research Brief" },
                      { id: "matches" as const, icon: Users, label: "Ranked Experts", badge: "14" },
                      { id: "outreach" as const, icon: Mail, label: "Outreach Queue", badge: "3" },
                    ].map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-none px-2.5 py-2 text-left font-medium transition-colors ${
                            active
                              ? "bg-[var(--cal-raised)] text-[var(--cal-text)] shadow-[var(--cal-shadow-lift)]"
                              : "text-[var(--cal-muted)] hover:bg-[var(--cal-field)] hover:text-[var(--cal-text)]"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Icon className="h-3.5 w-3.5" />
                            <span>{item.label}</span>
                          </span>
                          {item.badge ? (
                            <span className="rounded bg-[var(--cal-field)] px-1.5 py-0.5 font-mono text-[10.5px] text-[var(--cal-muted)]">
                              {item.badge}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}

                    <div className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[var(--cal-muted)]">
                      <span className="flex items-center gap-2">
                        <ListChecks className="h-3.5 w-3.5" />
                        <span>Shortlist Matrix</span>
                      </span>
                      <span className="font-mono text-[10.5px]">3</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[var(--cal-muted)]">
                      <span className="flex items-center gap-2">
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Model Keys</span>
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </div>
                  </nav>
                </div>

                <div className="rounded-xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-3 shadow-[var(--cal-shadow-lift)]">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[var(--cal-text)]">Active Study</span>
                    <span className="inline-flex items-center gap-1 font-mono text-emerald-600 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Ready
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] font-medium text-[var(--cal-body)]">
                    {preset.label}
                  </p>
                  <p className="mt-1 font-mono text-[10.5px] text-[var(--cal-muted)]">
                    {preset.regionTag}
                  </p>
                </div>
              </aside>

              {/* Right Main App View */}
              <div className="p-4 sm:p-6 lg:col-span-9">
                <AnimatePresence mode="wait">
                  {activeTab === "brief" ? (
                    <motion.div
                      key={`brief-${preset.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      className="grid grid-cols-1 gap-5 md:grid-cols-12"
                    >
                      <div className="space-y-4 md:col-span-7">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--cal-muted)]">
                              Plain-language objective
                            </span>
                            <h3 className="mt-0.5 text-[17px] font-semibold text-[var(--cal-text)]">
                              {preset.label}
                            </h3>
                          </div>
                          <span className="rounded-md border border-[var(--cal-line)] bg-[var(--cal-field)] px-2.5 py-1 font-mono text-[11px] text-[var(--cal-body)]">
                            Step 1 of 3
                          </span>
                        </div>

                        <div className="rounded-xl border border-[var(--cal-line)] bg-[var(--cal-plate)]/45 p-4 text-[13.5px] leading-relaxed text-[var(--cal-body)]">
                          “{preset.prompt}”
                        </div>

                        <div className="space-y-2">
                          <div className="text-[11.5px] font-medium text-[var(--cal-muted)]">
                            Extracted signal vs. excluded noise
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {preset.tags.map((tag) => (
                              <span
                                key={tag.label}
                                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium ${
                                  tag.keep
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                    : "border-[var(--cal-line)] bg-[var(--cal-field)] text-[var(--cal-muted)] line-through"
                                }`}
                              >
                                {tag.keep ? <Check className="h-3 w-3" /> : null}
                                {tag.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-4 shadow-[var(--cal-shadow-raised)] md:col-span-5">
                        <div className="flex items-center gap-2 text-[12px] font-semibold text-[var(--cal-accent)]">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Clarification before search</span>
                        </div>
                        <p className="mt-2 text-[13px] font-medium leading-snug text-[var(--cal-text)]">
                          {preset.clarifyQuestion}
                        </p>
                        <div className="mt-3 space-y-2 text-[12px]">
                          <div className="flex items-center justify-between rounded-lg border border-[var(--cal-ink)] bg-[var(--cal-field)] px-3 py-2 font-medium text-[var(--cal-text)]">
                            <span>{preset.clarifyRecommended}</span>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          </div>
                          <div className="flex items-center justify-between rounded-lg border border-[var(--cal-line)] px-3 py-2 text-[var(--cal-muted)]">
                            <span>{preset.clarifyAlternative}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : activeTab === "matches" ? (
                    <motion.div
                      key={`matches-${preset.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      className="grid grid-cols-1 gap-5 md:grid-cols-12"
                    >
                      <div className="space-y-2.5 md:col-span-7">
                        <div className="flex items-center justify-between pb-1">
                          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--cal-muted)]">
                            <Search className="h-3.5 w-3.5" />
                            <span>Top ranked experts · sample preview</span>
                          </div>
                          <span className="font-mono text-[11px] text-[var(--cal-muted)]">
                            3 shortlisted
                          </span>
                        </div>

                        {preset.candidates.map((cand) => {
                          const isSelected = cand.id === selectedCandidate.id;
                          return (
                            <button
                              key={cand.id}
                              type="button"
                              onClick={() => setSelectedId(cand.id)}
                              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-150 ${
                                isSelected
                                  ? "border-[var(--cal-ink)] bg-[var(--cal-plate)]/65 shadow-[var(--cal-shadow-lift)]"
                                  : "border-[var(--cal-line)] bg-[var(--cal-raised)] hover:border-[var(--cal-line-2)]"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <CandidateAvatar
                                  src={cand.avatar}
                                  initials={cand.initials}
                                  alt={cand.name}
                                  className="h-9 w-9 rounded-lg"
                                />
                                <div className="min-w-0">
                                  <div className="truncate text-[13.5px] font-semibold text-[var(--cal-text)]">
                                    {cand.name}
                                  </div>
                                  <div className="truncate text-[12px] text-[var(--cal-muted)]">
                                    {cand.role}
                                  </div>
                                </div>
                              </div>

                              <span className="shrink-0 rounded-md bg-[var(--cal-field)] px-2 py-1 font-mono text-[12px] font-semibold text-[var(--cal-text)] tabular-nums">
                                {cand.score}%
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded-xl border border-[var(--cal-line)] bg-[var(--cal-plate)]/45 p-4 md:col-span-5">
                        <div className="flex items-start justify-between gap-2 border-b border-[var(--cal-line)] pb-3">
                          <div className="flex items-center gap-2.5">
                            <CandidateAvatar
                              src={selectedCandidate.avatar}
                              initials={selectedCandidate.initials}
                              alt={selectedCandidate.name}
                              className="h-8 w-8 rounded-lg"
                            />
                            <div>
                              <div className="text-[14px] font-semibold text-[var(--cal-text)]">
                                {selectedCandidate.name}
                              </div>
                              <div className="text-[11.5px] text-[var(--cal-muted)]">
                                Match explanation
                              </div>
                            </div>
                          </div>
                          <span className="rounded-md bg-emerald-500/12 px-2 py-0.5 font-mono text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                            {selectedCandidate.score}% fit
                          </span>
                        </div>

                        <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--cal-body)]">
                          {selectedCandidate.summary}
                        </p>

                        <div className="mt-3.5 space-y-2.5 text-[11.5px]">
                          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/8 p-2.5">
                            <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                              Sample cited evidence
                            </div>
                            <ul className="mt-1 space-y-1 text-[var(--cal-body)]">
                              {selectedCandidate.verified.map((v) => (
                                <li key={v} className="flex items-center gap-1.5">
                                  <Check className="h-3 w-3 shrink-0 text-emerald-600" />
                                  <span>{v}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-lg border border-amber-500/25 bg-amber-500/8 p-2.5">
                            <div className="font-semibold text-amber-700 dark:text-amber-300">
                              Verify in screening
                            </div>
                            <ul className="mt-1 space-y-1 text-[var(--cal-body)]">
                              {selectedCandidate.gaps.map((g) => (
                                <li key={g}>• {g}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`outreach-${preset.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      className="space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--cal-muted)]">
                            Human-gated outreach draft
                          </span>
                          <h3 className="text-[16px] font-semibold text-[var(--cal-text)]">
                            Note to {selectedCandidate.name}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {(["concise", "consultative"] as const).map((tone) => (
                            <button
                              key={tone}
                              type="button"
                              onClick={() => {
                                setOutreachTone(tone);
                                setApproved(false);
                              }}
                              className={`cursor-pointer rounded-none border px-2.5 py-1 text-[12px] font-medium capitalize transition-colors ${
                                outreachTone === tone
                                  ? "border-[var(--cal-ink)] bg-[var(--cal-ink)] text-[var(--cal-page)]"
                                  : "border-[var(--cal-line)] bg-[var(--cal-raised)] text-[var(--cal-muted)]"
                              }`}
                            >
                              {tone}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[var(--cal-line)] bg-[var(--cal-plate)]/45 p-4 text-[13.5px] leading-relaxed text-[var(--cal-body)]">
                        {outreachTone === "concise"
                          ? selectedCandidate.outreachConcise
                          : selectedCandidate.outreachConsultative}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--cal-muted)]">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          Drafts stay queued until you explicitly approve
                        </span>

                        <AnimatedSquareButton
                          type="button"
                          onClick={() => setApproved((v) => !v)}
                          variant="accent"
                          size="sm"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{approved ? "Approved for sending" : "Approve & copy draft"}</span>
                        </AnimatedSquareButton>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Floating Bottom-Right Mini Card with Scroll Parallax (Cal.com overlapping widget style) */}
          <motion.div
            style={{ y: signoffY }}
            className="mt-4 hidden w-[264px] rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-3.5 shadow-[var(--cal-shadow-window)] lg:absolute lg:bottom-5 lg:right-8 lg:mt-0 lg:block"
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--cal-ink)]">Human Sign-Off</span>
              <span className="rounded bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                0 auto-sent
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <CandidateAvatar
                src={selectedCandidate.avatar}
                initials={selectedCandidate.initials}
                alt={selectedCandidate.name}
                className="h-8 w-8 rounded-lg"
              />
              <div className="min-w-0">
                <div className="truncate text-[12px] font-semibold text-[var(--cal-ink)]">
                  {selectedCandidate.name}
                </div>
                <div className="truncate text-[11px] text-[var(--cal-muted)]">
                  {selectedCandidate.score}% fit · Ready for screening
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Monochrome Firm Trust Bar below Hero Product Window (mirrors Cal.com) */}
      <div className="mt-10 text-center">
        <p className="text-[12.5px] font-medium text-[var(--cal-quiet)]">
          Built for research, strategy, and investment teams worldwide
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {TRUST_FIRMS.map((firm) => (
            <span
              key={firm}
              className="text-[13px] font-semibold tracking-[0.14em] text-[var(--cal-muted)]/75"
            >
              {firm}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
