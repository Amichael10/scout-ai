"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Lock, MailCheck, MousePointerClick, PauseCircle, Sparkles } from "lucide-react";
import { CandidateAvatar } from "@/components/landing/CandidateAvatar";
import { ScrollReveal, VIEWPORT_ONCE } from "@/components/landing/MotionPrimitives";

const EASE = [0.2, 0.8, 0.2, 1] as const;

export function AsymmetricBento() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const briefTags = ["SME Payment Rails", "Nigeria", "CBN Policy", "POS Acquiring"];
  const activeTagIdx = step % briefTags.length;

  const clarifyOptions = [
    { label: "Balance rural & urban (60/40)", pct: "62%", badge: "Recommended" },
    { label: "Rural agent networks only", pct: "24%", badge: "Narrow" },
    { label: "Urban POS fintechs only", pct: "14%", badge: "Narrow" },
  ];
  const activeClarify = step % clarifyOptions.length;

  const workflowStages = ["Brief", "Clarify", "Rank", "Screen"];

  return (
    <section
      id="features"
      className="mx-auto w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] scroll-mt-24 px-2 py-20 sm:px-4 sm:py-28"
    >
      <ScrollReveal className="max-w-[760px]">
        <span className="inline-flex h-8 items-center rounded-md border border-[var(--cal-line)] bg-[var(--cal-raised)] px-3 text-[13px] font-medium text-[var(--cal-ink)] shadow-[var(--cal-shadow-lift)]">
          Core Capabilities
        </span>
        <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--cal-ink)] sm:text-[46px] lg:text-[56px]">
          <span className="block">One workspace for every way</span>
          <span className="block">research teams vet experts.</span>
        </h2>
        <p className="mt-4 max-w-[620px] text-[18px] leading-[1.4] text-[var(--cal-muted)] sm:text-[20px]">
          Built to replace fragmented boolean searches, spreadsheet chaos, and black-box AI
          scores.
        </p>
      </ScrollReveal>

      {/* Cal.com 2-1 / 1-2 / 2-1 Asymmetric Grid */}
      <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* CARD 1 (2 cols): Plain-language briefs with animated cursor & locking tags */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, delay: 0.04, ease: EASE }}
          className="flex flex-col rounded-3xl bg-[var(--cal-raised)] px-2 pb-[22px] pt-2 shadow-[var(--cal-shadow-raised)] lg:col-span-2"
        >
          <div className="relative mb-5 flex h-[248px] items-center justify-center overflow-hidden rounded-[18px] bg-[var(--cal-plate)] p-5 shadow-[var(--cal-shadow-plate)]">
            <div className="w-full max-w-[440px] rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-4 shadow-[var(--cal-shadow-window)]">
              <div className="flex items-center justify-between border-b border-[var(--cal-line)] pb-2.5">
                <span className="font-mono text-[11px] text-[var(--cal-muted)]">
                  /brief/nigeria-digital-banking
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/12 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="h-3 w-3" />
                  Live parse
                </span>
              </div>

              <p className="mt-3 text-[13.5px] font-medium leading-snug text-[var(--cal-ink)]">
                “Find practitioners who built SME digital banking or agent payment rails across
                Nigeria.”
              </p>

              <div className="relative mt-4 flex flex-wrap gap-2">
                {briefTags.map((tag, idx) => {
                  const active = idx <= activeTagIdx;
                  const isCurrent = idx === activeTagIdx;
                  return (
                    <motion.span
                      key={tag}
                      animate={{
                        scale: isCurrent ? 1.05 : 1,
                      }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className={`relative inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        active
                          ? "border-[var(--cal-ink)] bg-[var(--cal-ink)] text-[var(--cal-page)]"
                          : "border-[var(--cal-line)] bg-[var(--cal-field)] text-[var(--cal-muted)]"
                      }`}
                    >
                      {active ? <Check className="h-3 w-3 text-emerald-400" /> : null}
                      <span>{tag}</span>
                      {isCurrent ? (
                        <motion.span
                          layoutId="cursorPin"
                          transition={{ type: "spring", stiffness: 260, damping: 24 }}
                          className="absolute -bottom-3 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--cal-accent)] text-white shadow-md"
                        >
                          <MousePointerClick className="h-3 w-3" />
                        </motion.span>
                      ) : null}
                    </motion.span>
                  );
                })}
              </div>
            </div>
          </div>

          <h3 className="px-3 text-[17px] font-semibold leading-[1.3] text-[var(--cal-ink)]">
            Plain-language briefs
          </h3>
          <p className="mt-1.5 px-3 text-[14px] leading-relaxed text-[var(--cal-muted)]">
            Describe your research objective naturally. Scout extracts weighted criteria and
            exclusions before running a single query.
          </p>
        </motion.article>

        {/* CARD 2 (1 col): Scope clarification (stacking / flipping cards) */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
          className="flex flex-col rounded-3xl bg-[var(--cal-raised)] px-2 pb-[22px] pt-2 shadow-[var(--cal-shadow-raised)]"
        >
          <div className="relative mb-5 flex h-[248px] items-center justify-center overflow-hidden rounded-[18px] bg-[var(--cal-plate)] p-5 shadow-[var(--cal-shadow-plate)]">
            <div className="w-full max-w-[280px] space-y-2">
              <div className="flex items-center gap-1.5 px-1 text-[11.5px] font-semibold text-[var(--cal-accent)]">
                <PauseCircle className="h-3.5 w-3.5" />
                <span>Clarify priority before search</span>
              </div>

              {clarifyOptions.map((opt, idx) => {
                const isSelected = idx === activeClarify;
                return (
                  <motion.div
                    key={opt.label}
                    animate={{
                      scale: isSelected ? 1.02 : 0.98,
                      opacity: isSelected ? 1 : 0.72,
                    }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-[12px] shadow-[var(--cal-shadow-lift)] ${
                      isSelected
                        ? "border-[var(--cal-ink)] bg-[var(--cal-raised)] font-semibold text-[var(--cal-ink)]"
                        : "border-[var(--cal-line)] bg-[var(--cal-raised)]/80 text-[var(--cal-muted)]"
                    }`}
                  >
                    <span className="truncate pr-2">{opt.label}</span>
                    <span className="shrink-0 font-mono text-[11px] text-emerald-600">
                      {opt.pct}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <h3 className="px-3 text-[17px] font-semibold leading-[1.3] text-[var(--cal-ink)]">
            Clarification checkpoints
          </h3>
          <p className="mt-1.5 px-3 text-[14px] leading-relaxed text-[var(--cal-muted)]">
            Pauses when your brief has competing priorities instead of silently guessing.
          </p>
        </motion.article>

        {/* CARD 3 (1 col): Evidence vs. inference */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
          className="flex flex-col rounded-3xl bg-[var(--cal-raised)] px-2 pb-[22px] pt-2 shadow-[var(--cal-shadow-raised)]"
        >
          <div className="relative mb-5 flex h-[248px] items-center justify-center overflow-hidden rounded-[18px] bg-[var(--cal-plate)] p-5 shadow-[var(--cal-shadow-plate)]">
            <div className="w-full max-w-[270px] rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-4 shadow-[var(--cal-shadow-raised)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <CandidateAvatar
                    src="/images/avatar-david.jpg"
                    initials="DO"
                    alt="David Okafor"
                    className="h-8 w-8 rounded-lg"
                  />
                  <div>
                    <div className="text-[13px] font-semibold text-[var(--cal-ink)]">David Okafor</div>
                    <div className="text-[11px] text-[var(--cal-muted)]">Lagos · Payments</div>
                  </div>
                </div>
                <motion.span
                  key={step}
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="rounded-lg bg-[var(--cal-ink)] px-2 py-1 font-mono text-[12px] font-bold text-[var(--cal-page)]"
                >
                  92%
                </motion.span>
              </div>

              <div className="mt-3 space-y-2 text-[11.5px]">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-2.5 py-2 text-emerald-700 dark:text-emerald-300">
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  <span>Cited: 11 yrs SME rails (sample)</span>
                </div>
                <motion.div
                  animate={{ opacity: [0.65, 1, 0.65] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-2.5 py-2 text-amber-700 dark:text-amber-300"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span>Verify: Rural agent mandate</span>
                </motion.div>
              </div>
            </div>
          </div>

          <h3 className="px-3 text-[17px] font-semibold leading-[1.3] text-[var(--cal-ink)]">
            Evidence vs. inference
          </h3>
          <p className="mt-1.5 px-3 text-[14px] leading-relaxed text-[var(--cal-muted)]">
            Every dossier separates source-cited facts, AI inferences, unverified claims, and missing info.
          </p>
        </motion.article>

        {/* CARD 4 (2 cols): Automated Screening Workflows */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
          className="flex flex-col rounded-3xl bg-[var(--cal-raised)] px-2 pb-[22px] pt-2 shadow-[var(--cal-shadow-raised)] lg:col-span-2"
        >
          <div className="relative mb-5 flex h-[248px] items-center justify-center overflow-hidden rounded-[18px] bg-[var(--cal-plate)] p-5 shadow-[var(--cal-shadow-plate)]">
            <div className="w-full max-w-[490px] space-y-4">
              {/* Animated Pipeline Steps */}
              <div className="flex items-center justify-between gap-2">
                {workflowStages.map((stage, idx) => {
                  const active = idx <= step;
                  return (
                    <React.Fragment key={stage}>
                      <div
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[12px] font-semibold transition-all duration-300 ${
                          active
                            ? "border-[var(--cal-ink)] bg-[var(--cal-raised)] text-[var(--cal-ink)] shadow-[var(--cal-shadow-raised)]"
                            : "border-[var(--cal-line)] bg-[var(--cal-raised)]/60 text-[var(--cal-muted)]"
                        }`}
                      >
                        <span
                          className={`grid h-5 w-5 place-items-center rounded-md text-[10px] ${
                            active
                              ? "bg-[var(--cal-ink)] text-[var(--cal-page)]"
                              : "bg-[var(--cal-field)] text-[var(--cal-muted)]"
                          }`}
                        >
                          {active ? <Check className="h-3 w-3" /> : idx + 1}
                        </span>
                        <span>{stage}</span>
                      </div>
                      {idx < workflowStages.length - 1 ? (
                        <div className="relative hidden h-[2px] flex-1 overflow-hidden bg-[var(--cal-line)] sm:block">
                          <motion.div
                            animate={{ width: idx < step ? "100%" : "0%" }}
                            transition={{ duration: 0.4, ease: EASE }}
                            className="h-full bg-[var(--cal-ink)]"
                          />
                        </div>
                      ) : null}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Dynamic Screening Question Output */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-4 shadow-[var(--cal-shadow-raised)]"
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--cal-muted)]">
                    <span className="font-mono uppercase">Auto-generated screening probe</span>
                    <span className="font-mono text-emerald-600">Gap-targeted</span>
                  </div>
                  <p className="mt-1.5 text-[13px] font-medium text-[var(--cal-ink)]">
                    {step === 0
                      ? "1. Did your POS rollout include rural agent liquidity management?"
                      : step === 1
                        ? "2. Which CBN tier-1 settlement partners did you integrate in 2025?"
                        : step === 2
                          ? "3. How did merchant activation retention differ outside Lagos?"
                          : "4. Are you comfortable discussing anonymized pricing benchmarks?"}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <h3 className="px-3 text-[17px] font-semibold leading-[1.3] text-[var(--cal-ink)]">
            Gap-targeted screening workflows
          </h3>
          <p className="mt-1.5 px-3 text-[14px] leading-relaxed text-[var(--cal-muted)]">
            Automatically turns each candidate&apos;s unverified assumptions into custom screening
            questions before you book the call.
          </p>
        </motion.article>

        {/* CARD 5 (2 cols): Ranked Shortlist Comparison */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
          className="flex flex-col rounded-3xl bg-[var(--cal-raised)] px-2 pb-[22px] pt-2 shadow-[var(--cal-shadow-raised)] lg:col-span-2"
        >
          <div className="relative mb-5 flex h-[248px] items-center justify-center overflow-hidden rounded-[18px] bg-[var(--cal-plate)] p-5 shadow-[var(--cal-shadow-plate)]">
            <div className="w-full max-w-[470px] space-y-2 rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-4 shadow-[var(--cal-shadow-window)]">
              <div className="grid grid-cols-12 px-2 pb-1 font-mono text-[10px] uppercase tracking-wider text-[var(--cal-muted)]">
                <span className="col-span-5">Candidate</span>
                <span className="col-span-4">Coverage</span>
                <span className="col-span-3 text-right">Match</span>
              </div>

              {[
                {
                  init: "EB",
                  avatar: "/images/avatar-emmanuel.jpg",
                  name: "Emmanuel Bello",
                  cov: "Policy + Agent Ops",
                  score: "96%",
                },
                {
                  init: "DO",
                  avatar: "/images/avatar-david.jpg",
                  name: "David Okafor",
                  cov: "SME Payment Rails",
                  score: "92%",
                },
                {
                  init: "SA",
                  avatar: "/images/avatar-sarah.jpg",
                  name: "Sarah Adeyemi",
                  cov: "Merchant Product",
                  score: "91%",
                },
              ].map((row, idx) => {
                const highlighted = idx === step % 3;
                return (
                  <motion.div
                    key={row.name}
                    animate={{
                      x: highlighted ? 4 : 0,
                    }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className={`grid grid-cols-12 items-center rounded-xl border px-3 py-2 text-[12px] transition-colors ${
                      highlighted
                        ? "border-[var(--cal-ink)] bg-[var(--cal-plate)]/70"
                        : "border-[var(--cal-line)] bg-[var(--cal-raised)]"
                    }`}
                  >
                    <div className="col-span-5 flex items-center gap-2">
                      <CandidateAvatar
                        src={row.avatar}
                        initials={row.init}
                        alt={row.name}
                        className="h-6 w-6 rounded-md"
                        sizes="32px"
                      />
                      <span className="truncate font-semibold text-[var(--cal-ink)]">{row.name}</span>
                    </div>
                    <span className="col-span-4 truncate text-[11.5px] text-[var(--cal-muted)]">
                      {row.cov}
                    </span>
                    <span className="col-span-3 text-right font-mono font-semibold text-[var(--cal-ink)]">
                      {row.score}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <h3 className="px-3 text-[17px] font-semibold leading-[1.3] text-[var(--cal-ink)]">
            Side-by-side shortlist matrix
          </h3>
          <p className="mt-1.5 px-3 text-[14px] leading-relaxed text-[var(--cal-muted)]">
            Compare shortlisted experts across geography, recency, domain overlap, and open
            screening checks in one table.
          </p>
        </motion.article>

        {/* CARD 6 (1 col): Human-gated outreach */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
          className="flex flex-col rounded-3xl bg-[var(--cal-raised)] px-2 pb-[22px] pt-2 shadow-[var(--cal-shadow-raised)]"
        >
          <div className="relative mb-5 flex h-[248px] items-center justify-center overflow-hidden rounded-[18px] bg-[var(--cal-plate)] p-5 shadow-[var(--cal-shadow-plate)]">
            <div className="w-full max-w-[260px] rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-4 shadow-[var(--cal-shadow-raised)]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--cal-ink)]">
                  <Lock className="h-3.5 w-3.5 text-[var(--cal-muted)]" />
                  Outreach Gate
                </span>
                <span className="font-mono text-[10.5px] text-[var(--cal-muted)]">Batch 01</span>
              </div>

              <div className="mt-3 rounded-xl bg-[var(--cal-field)] p-3 text-[12px] text-[var(--cal-body)]">
                3 personalized notes ready in consultative tone.
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-[var(--cal-line)] px-3 py-2">
                <span className="text-[12px] font-medium text-[var(--cal-ink)]">
                  {step % 2 === 0 ? "Queued for review" : "Approved to send"}
                </span>
                <motion.span
                  animate={{
                    backgroundColor: step % 2 === 0 ? "#e5e7eb" : "#10b981",
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white"
                >
                  <MailCheck className="h-3.5 w-3.5" />
                </motion.span>
              </div>
            </div>
          </div>

          <h3 className="px-3 text-[17px] font-semibold leading-[1.3] text-[var(--cal-ink)]">
            Human-gated outreach
          </h3>
          <p className="mt-1.5 px-3 text-[14px] leading-relaxed text-[var(--cal-muted)]">
            Personalized notes wait in your review queue—Scout never sends an invite without your
            approval.
          </p>
        </motion.article>
      </div>
    </section>
  );
}
