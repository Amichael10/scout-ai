"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ScoutLogo } from "@/components/brand/ScoutLogo";

const EASE = [0.2, 0.8, 0.2, 1] as const;

const PROVIDER_SNIPPETS = [
  { provider: "gemini", line: 'key: "gemini-2.5-flash" // BYOK', latency: "280ms" },
  { provider: "chatgpt", line: 'key: "gpt-4o-mini" // BYOK', latency: "340ms" },
  { provider: "claude", line: 'key: "claude-sonnet-4" // BYOK', latency: "410ms" },
];

const BRIEF_VERSIONS = [
  { version: "v5", title: "Nigeria Banking", meta: "Alex · just now" },
  { version: "v4", title: "Nigeria Banking", meta: "Added CBN exclusion" },
  { version: "v3", title: "Nigeria Banking", meta: "5+ yrs SME payments" },
];

export function InflightBento() {
  const [leftPhase, setLeftPhase] = useState<0 | 1 | 2>(0);
  const [providerIdx, setProviderIdx] = useState(0);
  const [versionIdx, setVersionIdx] = useState(0);

  useEffect(() => {
    const t1 = setInterval(() => {
      setLeftPhase((p) => ((p + 1) % 3) as 0 | 1 | 2);
    }, 2200);
    const t2 = setInterval(() => {
      setProviderIdx((i) => (i + 1) % PROVIDER_SNIPPETS.length);
    }, 2800);
    const t3 = setInterval(() => {
      setVersionIdx((i) => (i + 1) % BRIEF_VERSIONS.length);
    }, 3200);

    return () => {
      clearInterval(t1);
      clearInterval(t2);
      clearInterval(t3);
    };
  }, []);

  const currentProvider = PROVIDER_SNIPPETS[providerIdx];
  const frontVersion = BRIEF_VERSIONS[versionIdx];
  const backVersion = BRIEF_VERSIONS[(versionIdx + 1) % BRIEF_VERSIONS.length];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* LEFT LARGE BENTO CARD (7 cols): Matches Inflight's white outer + gray inner well */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="flex flex-col justify-between rounded-[26px] border border-[var(--border)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)] lg:col-span-7"
      >
        {/* Recessed gray illustration well */}
        <div className="flex flex-1 items-center rounded-2xl bg-[var(--bg-secondary)] p-5 sm:p-6">
          <div className="grid w-full grid-cols-1 items-center gap-5 sm:grid-cols-12">
            {/* Left Wireframe Canvas + Animated Pin + Floating Popover */}
            <div className="relative flex flex-col justify-center pb-10 sm:col-span-6">
              <div className="mb-3 flex items-center gap-2 px-1">
                <ScoutLogo size={15} accent />
              </div>

              <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2.5">
                      <div className="h-3.5 w-3/4 rounded-md ghost-bar" />
                      <div className="h-2.5 w-full rounded ghost-bar" />
                      <div className="h-2.5 w-5/6 rounded ghost-bar" />
                      <div className="h-2.5 w-2/3 rounded ghost-bar" />
                    </div>
                    <div className="space-y-2 pt-1">
                      <div className="h-2.5 w-7 rounded ghost-bar" />
                      <div className="h-2.5 w-7 rounded ghost-bar" />
                      <div className="h-2.5 w-7 rounded ghost-bar" />
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <div className="h-5 w-16 rounded-md ghost-bar" />

                    <motion.div
                      animate={{
                        scale: leftPhase === 1 ? [1, 0.94, 1] : 1,
                      }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="relative rounded-md bg-[var(--action-primary)] px-3.5 py-1.5 text-[10.5px] font-medium text-[var(--action-primary-text)] shadow-sm"
                    >
                      <span>Shortlist</span>

                      <motion.div
                        animate={
                          leftPhase === 0
                            ? { x: -46, y: -22, scale: 0.9 }
                            : leftPhase === 1
                              ? { x: 0, y: 0, scale: 1.06 }
                              : { x: 0, y: 0, scale: 1 }
                        }
                        transition={{ duration: 0.65, ease: EASE }}
                        className="absolute -right-2.5 -top-3 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--bg-surface)] bg-[var(--scout-emerald-deep)] text-[10px] font-semibold text-white shadow-md"
                      >
                        AM
                        {leftPhase === 1 ? (
                          <motion.span
                            initial={{ scale: 0.8, opacity: 0.7 }}
                            animate={{ scale: 1.9, opacity: 0 }}
                            transition={{ duration: 0.65, ease: "easeOut" }}
                            className="absolute inset-0 rounded-full border border-[var(--scout-emerald)]"
                          />
                        ) : null}
                      </motion.div>
                    </motion.div>
                  </div>
                </div>
              </div>

              <motion.div
                animate={{
                  opacity: leftPhase >= 1 ? 1 : 0.4,
                  y: leftPhase >= 1 ? 0 : 8,
                  scale: leftPhase >= 1 ? 1 : 0.96,
                }}
                transition={{ duration: 0.45, ease: EASE }}
                className="relative z-10 -mt-5 ml-7 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-popover)]"
              >
                <div className="flex items-center gap-2 text-[11.5px]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--action-primary)] text-[9.5px] font-semibold text-[var(--action-primary-text)]">
                    AM
                  </span>
                  <span className="font-semibold text-[var(--text-primary)]">Alex</span>
                  <span className="text-[var(--text-muted)]">Just now</span>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-snug text-[var(--text-secondary)]">
                  Should we verify rural inclusion work during screening?
                </p>
              </motion.div>
            </div>

            {/* Right Thread Card */}
            <div className="sm:col-span-6">
              <div className="mb-3 flex items-center gap-2 px-1 text-[13px] font-semibold text-[var(--text-primary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--scout-emerald)]" />
                <span>Research Thread</span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
                <div className="space-y-3.5 p-4 text-[12px]">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--bg-secondary)] font-mono text-[10px] font-semibold text-[var(--text-primary)]">
                      SA
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">Scout AI</span>
                        <span className="text-[11px] text-[var(--text-muted)]">9:41 AM</span>
                      </div>
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        Just shared v2 of the Nigeria shortlist
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <span>2 replies</span>
                    <div className="h-px flex-1 bg-[var(--border)]" />
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--scout-emerald-deep)] text-[10px] font-semibold text-white">
                      AM
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">Alex</span>
                        <span className="text-[11px] text-[var(--text-muted)]">11:02 AM</span>
                      </div>
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        Should we verify rural inclusion here?
                      </p>

                      <div className="mt-2.5 inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3">
                        <div className="relative rounded-md bg-[var(--action-primary)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--action-primary-text)]">
                          David · 92%
                          <span className="absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[var(--bg-surface)] bg-[var(--scout-emerald)] text-[8px] text-white">
                            ✓
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <motion.div
                  animate={{
                    opacity: leftPhase === 2 ? 1 : 0.45,
                    y: leftPhase === 2 ? 0 : 3,
                  }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="flex items-start gap-2.5 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-[12px]"
                >
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--action-primary)] text-[10px] font-semibold text-[var(--action-primary-text)]">
                    OR
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">Olive</span>
                      <span className="text-[11px] text-[var(--text-muted)]">11:04 AM</span>
                    </div>
                    <p className="mt-0.5 text-[var(--text-secondary)]">
                      Yes, good catch. Added to screening.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean footer matching right cards */}
        <div className="px-2 pb-2 pt-5">
          <h3 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[24px]">
            Explainable matches, not black boxes
          </h3>
          <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
            Every recommendation separates verified evidence from AI assumptions and flags exact
            questions to confirm during screening.
          </p>
        </div>
      </motion.div>

      {/* RIGHT COLUMN (5 cols): Two stacked pure-white Bento Cards */}
      <div className="flex flex-col gap-5 lg:col-span-5">
        {/* TOP-RIGHT BENTO CARD: Works with your own AI keys */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
          className="flex flex-1 flex-col justify-between rounded-[26px] border border-[var(--border)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)]"
        >
          <div className="rounded-2xl bg-[var(--bg-secondary)] p-4">
            <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
              <div className="border-b border-[var(--border)] px-3.5 py-2 font-mono text-[11px] text-[var(--text-secondary)]">
                {"</>"} scout.byok.ts
              </div>
              <div className="space-y-0.5 py-2 font-mono text-[11.5px]">
                <div className="px-3.5 py-0.5 text-[var(--text-muted)]">
                  <span className="mr-3 select-none">3</span>
                  {"<providers>"}
                </div>

                <div className="relative overflow-hidden bg-[var(--status-success-bg)] px-3.5 py-1 text-[var(--status-success)]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentProvider.provider}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.28, ease: EASE }}
                      className="truncate"
                    >
                      <span className="mr-2 select-none font-semibold">+</span>
                      {currentProvider.line}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="px-3.5 py-0.5 text-[var(--text-muted)]">
                  <span className="mr-3 select-none">5</span>
                  {"</providers>"}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2">
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {currentProvider.provider}.scout.ai
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--action-primary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--action-primary-text)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--scout-emerald)] animate-pulse-dot" />
                  <span>{currentProvider.latency}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="px-2 pb-2 pt-5">
            <h3 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[24px]">
              Bring your own AI key
            </h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Connect Gemini, ChatGPT, Claude, or OpenRouter under your account—test live latency
              and run real discovery with zero markup.
            </p>
          </div>
        </motion.div>

        {/* BOTTOM-RIGHT BENTO CARD: Stacked versioned brief cards */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.22, ease: EASE }}
          className="flex flex-1 flex-col justify-between rounded-[26px] border border-[var(--border)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)]"
        >
          <div className="flex items-center justify-center rounded-2xl bg-[var(--bg-secondary)] px-5 py-8">
            <div className="relative w-full max-w-[300px]">
              <motion.div
                key={`back-${backVersion.version}`}
                initial={{ opacity: 0.5, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="mx-3 -mb-10 flex h-12 items-end justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/80 px-3 pb-2 text-[10.5px] text-[var(--text-muted)]"
              >
                <span>{backVersion.meta}</span>
                <span className="font-mono">{backVersion.version}</span>
              </motion.div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={frontVersion.version}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="relative flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 flex-col justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5">
                      <div className="h-1.5 w-full rounded ghost-bar" />
                      <div className="h-1.5 w-4/5 rounded ghost-bar" />
                      <div className="h-1.5 w-3/5 rounded ghost-bar" />
                    </div>
                    <div>
                      <div className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                        {frontVersion.title}
                      </div>
                      <div className="text-[11.5px] text-[var(--text-muted)]">
                        {frontVersion.meta}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                    {frontVersion.version}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="px-2 pb-2 pt-5">
            <h3 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[24px]">
              Editable criteria at every step
            </h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Refine target profiles, geography, and exclusions anytime—rankings recalculate as
              your research scope evolves.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
