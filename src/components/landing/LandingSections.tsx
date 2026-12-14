"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ScoutLogo } from "@/components/brand/ScoutLogo";
import { AnimatedSquareButton } from "@/components/ui/AnimatedSquareButton";
import { AsymmetricBento } from "@/components/landing/AsymmetricBento";
import { ToolSyncHub } from "@/components/landing/ToolSyncHub";
import { ScrollReveal, VIEWPORT_ONCE } from "@/components/landing/MotionPrimitives";

const EASE = [0.2, 0.8, 0.2, 1] as const;

const STORY_STEPS = [
  {
    id: "noise",
    num: "01",
    title: "Stop guessing from keyword searches",
    body: "Forty browser tabs, fragile boolean strings, and spreadsheets full of unverified titles.",
    badge: "Before Scout · 42 tabs open",
    cardTitle: "Unfiltered boolean results",
    lines: [
      "114 results · unclear who worked directly with SMEs",
      "No separation between 2016 titles and active work",
      "Outreach drafted manually one profile at a time",
    ],
  },
  {
    id: "clarify",
    num: "02",
    title: "Confirm priorities before running discovery",
    body: "When a brief has ambiguity, Scout pauses and lets you confirm scope and exclusions first.",
    badge: "Step 02 · Scope checkpoint",
    cardTitle: "Prioritize rural inclusion or urban POS?",
    lines: [
      "Selected: Balance both (60% rural / 40% urban SME)",
      "Excluded: Retail crypto trading & non-payments founders",
      "4 weighted criteria locked for scoring",
    ],
  },
  {
    id: "evidence",
    num: "03",
    title: "Review ranked evidence and approve outreach",
    body: "Inspect verified facts separated from screening gaps, then approve every note before sending.",
    badge: "With Scout AI · Evidence ready",
    cardTitle: "3 shortlisted experts · 96% top fit",
    lines: [
      "Emmanuel Bello (96%) · Sample record: CBN agent policy",
      "David Okafor (92%) · Sample record: 11 yrs SME rails",
      "Outreach queued · Waiting on human approval",
    ],
  },
] as const;

const ASSISTANT_PROMPTS = [
  {
    id: "match",
    label: "Compare top 3 Nigerian payment matches",
    question: "Which shortlisted experts have direct SME acquiring experience outside Lagos?",
    answer:
      "Emmanuel Bello (96%) and David Okafor (92%) both led multi-state distribution. Sarah Adeyemi (91%) has strong Moniepoint wallet UX depth, though rural agent coverage should be confirmed in screening.",
    meta: "3 sample profiles · 2 cited signals · 1 screening check",
  },
  {
    id: "clarify",
    label: "Check brief ambiguity",
    question: "Is 'digital banking adoption in Nigeria' too broad for outreach?",
    answer:
      "Yes—Scout detected two distinct angles: (1) CBN agent-banking & rural inclusion vs. (2) urban SME merchant payments. Confirming your weighting prevents irrelevant candidates.",
    meta: "Clarification checkpoint · Human confirmation required",
  },
  {
    id: "outreach",
    label: "Draft outreach in consultative tone",
    question: "Prepare a short outreach note for David Okafor referencing his POS work.",
    answer:
      "Draft queued: references David's 11 years in Nigerian SME payment rails and asks one screening question on rural inclusion. Held in Drafts until you click Approve.",
    meta: "Outreach queued · Never auto-sent",
  },
] as const;

const TESTIMONIALS = [
  {
    quote:
      "Separating source-cited career facts from unverified claims and screening gaps saved our diligence team hours before every call.",
    author: "Toby Adesina",
    role: "Principal, Meridian Strategy",
    initials: "TA",
  },
  {
    quote:
      "We run Discovery with our own Gemini and Claude keys—zero black-box markup and full control over outreach.",
    author: "Claire Lindqvist",
    role: "Research Lead, Northbridge",
    initials: "CL",
  },
  {
    quote:
      "The clarification step is what makes it trustworthy. It asks before assuming instead of flooding us with noisy profiles.",
    author: "Samir Patel",
    role: "VP Insights, Banyan Capital",
    initials: "SP",
  },
] as const;

const FAQS = [
  {
    q: "What is Scout AI and how does it help research teams?",
    a: "Scout AI turns plain-language research briefs into structured search criteria, discovers relevant experts, explains why each candidate matched (separating verified facts from screening gaps), and prepares outreach drafts for human approval.",
  },
  {
    q: "How does Bring Your Own Key (BYOK) work?",
    a: "In Settings, you can connect your own Gemini, OpenAI, Anthropic Claude, or OpenRouter API key. Scout routes model calls directly through your configured provider with zero token markup.",
  },
  {
    q: "Does Scout AI ever send outreach emails automatically?",
    a: "No. Every outreach draft and screening message stays in your review queue. A consultant must explicitly review, edit if needed, and approve each draft before sending or copying.",
  },
  {
    q: "Why does Scout separate cited evidence from unverified and missing info?",
    a: "Black-box match scores hide uncertainty. Scout shows exact criterion point weights alongside four distinct buckets—source-cited evidence, AI-inferred reasoning, unverified claims, and missing facts—plus screening probes to confirm gaps before you reach out.",
  },
  {
    q: "Where are my projects, shortlists, and settings stored?",
    a: "Your authenticated workspace is persisted in Neon Serverless Postgres using Neon Auth (Better Auth) so your briefs, candidate notes, and shortlists stay synced across sessions.",
  },
] as const;

export function LandingSections({ isSignedIn }: { isSignedIn: boolean }) {
  const [storyIdx, setStoryIdx] = useState(2);
  const [assistantIdx, setAssistantIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const bannerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: bannerScroll } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });
  const bannerImgY = useTransform(bannerScroll, [0, 1], [-24, 24]);

  useEffect(() => {
    const timer = setInterval(() => {
      setStoryIdx((i) => (i + 1) % STORY_STEPS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const activeStory = STORY_STEPS[storyIdx];
  const activePrompt = ASSISTANT_PROMPTS[assistantIdx];

  return (
    <>
      {/* SECTION 2: BEFORE vs AFTER WITH PHOTOGRAPHIC BACKDROP (Cal.com Section 2) */}
      <section className="mx-auto w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] px-2 py-20 sm:px-4 sm:py-28">
        <ScrollReveal className="max-w-[740px]">
          <h2 className="text-[34px] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--cal-ink)] sm:text-[46px] lg:text-[56px]">
            Finding the right expert took days of tab-switching. Now it&apos;s one brief.
          </h2>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* Left Interactive Steps with Hairline Dividers & Progress Bar */}
          <ScrollReveal delay={0.05} className="divide-y divide-[var(--cal-line)] border border-[var(--cal-line)] bg-[var(--cal-raised)] lg:col-span-5">
            {STORY_STEPS.map((step, idx) => {
              const active = idx === storyIdx;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setStoryIdx(idx)}
                  className={`relative block w-full cursor-pointer overflow-hidden rounded-none p-5 text-left transition-colors duration-150 ${
                    active
                      ? "bg-[var(--cal-raised)]"
                      : "bg-[var(--cal-plate)]/30 hover:bg-[var(--cal-plate)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--cal-muted)]">
                    <span>{step.num}</span>
                    {active ? (
                      <span className="text-emerald-600 dark:text-emerald-400">Active step</span>
                    ) : null}
                  </div>
                  <h3 className="mt-1.5 text-[17.5px] font-semibold tracking-[-0.015em] text-[var(--cal-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--cal-muted)]">
                    {step.body}
                  </p>
                  {active ? (
                    <motion.div
                      key={`bar-${step.id}`}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 4.2, ease: "linear" }}
                      className="absolute bottom-0 left-0 h-[2.5px] bg-[var(--cal-accent)]"
                    />
                  ) : null}
                </button>
              );
            })}
          </ScrollReveal>

          {/* Right Photographic Backdrop + Floating Animated UI Card */}
          <ScrollReveal
            delay={0.12}
            className="relative overflow-hidden rounded-[22px] bg-[var(--cal-plate)] p-5 shadow-[var(--cal-shadow-plate)] sm:p-8 lg:col-span-7"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <Image
                src="/images/research-collab.jpg"
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 700px"
                className="object-cover opacity-55 dark:opacity-25"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-[var(--cal-plate)]/70 via-[var(--cal-plate)]/35 to-transparent" />
            </div>

            <div className="relative z-10 flex min-h-[300px] items-center justify-center sm:min-h-[340px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStory.id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="w-full max-w-[460px] rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)]/96 p-5 shadow-[var(--cal-shadow-window)] backdrop-blur-md"
                >
                  <div className="flex items-center justify-between border-b border-[var(--cal-line)] pb-3">
                    <span className="font-mono text-[11px] text-[var(--cal-muted)]">
                      {activeStory.badge}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  </div>
                  <h4 className="mt-3.5 text-[15px] font-semibold text-[var(--cal-ink)]">
                    {activeStory.cardTitle}
                  </h4>
                  <div className="mt-3 space-y-2">
                    {activeStory.lines.map((line) => (
                      <div
                        key={line}
                        className="flex items-center gap-2.5 rounded-xl border border-[var(--cal-line)] bg-[var(--cal-plate)]/50 px-3.5 py-2.5 text-[12.5px] text-[var(--cal-body)]"
                      >
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 3: SCOUT AI ASSISTANT (Cal.ai overlapping frame showcase) */}
      <section className="mx-auto w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] px-2 py-20 sm:px-4 sm:py-28">
        <ScrollReveal className="mx-auto max-w-[760px] text-center">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--cal-line)] bg-[var(--cal-raised)] px-2.5 py-1 text-[12px] font-medium text-[var(--cal-ink)] shadow-[var(--cal-shadow-lift)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--cal-accent)]" />
            <span>Scout AI Assistant</span>
          </span>

          <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--cal-ink)] sm:text-[48px] lg:text-[56px]">
            One assistant, transparent at every step.
          </h2>
          <p className="mx-auto mt-4 max-w-[600px] text-[17px] leading-relaxed text-[var(--cal-muted)] sm:text-[19px]">
            Ask Scout to clarify ambiguous briefs, compare candidate evidence, or prepare screening
            questions—backed by your own model keys.
          </p>
        </ScrollReveal>

        <ScrollReveal
          delay={0.08}
          className="relative mx-auto mt-12 max-w-[940px] rounded-[24px] bg-[var(--cal-plate)] p-4 shadow-[var(--cal-shadow-plate)] sm:p-7"
        >
          <div className="rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-5 shadow-[var(--cal-shadow-window)] sm:p-7">
            <div className="flex flex-wrap gap-2 border-b border-[var(--cal-line)] pb-4">
              {ASSISTANT_PROMPTS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAssistantIdx(idx)}
                  className={`cursor-pointer rounded-none border px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                    assistantIdx === idx
                      ? "border-[var(--cal-ink)] bg-[var(--cal-ink)] text-[var(--cal-page)] shadow-[var(--cal-shadow-lift)]"
                      : "border-[var(--cal-line)] bg-[var(--cal-field)] text-[var(--cal-body)] hover:text-[var(--cal-text)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activePrompt.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE }}
                className="mt-5 space-y-4"
              >
                <div className="flex justify-end">
                  <div className="max-w-[560px] rounded-2xl rounded-br-sm bg-[var(--cal-ink)] px-4 py-2.5 text-[13.5px] font-medium text-[var(--cal-page)]">
                    {activePrompt.question}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--cal-line)] bg-[var(--cal-field)]">
                    <ScoutLogo size={15} showWordmark={false} accent />
                  </div>
                  <div className="flex-1 rounded-2xl rounded-tl-sm border border-[var(--cal-line)] bg-[var(--cal-plate)]/45 p-4">
                    <p className="text-[14px] leading-relaxed text-[var(--cal-text)]">
                      {activePrompt.answer}
                    </p>
                    <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-[var(--cal-muted)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-dot" />
                      <span>{activePrompt.meta}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </ScrollReveal>
      </section>

      {/* SECTION 4: ASYMMETRIC 2-1 / 1-2 / 2-1 BENTO GRID */}
      <AsymmetricBento />

      {/* SECTION 5: ANIMATED HUB-AND-SPOKE SYNC DIAGRAM */}
      <ToolSyncHub isSignedIn={isSignedIn} />

      {/* SECTION 6: EDITORIAL CASE STUDY BANNER + TESTIMONIALS (Cal.com Section 7 & 8) */}
      <section
        id="trust"
        className="mx-auto w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] scroll-mt-24 px-2 py-20 sm:px-4 sm:py-28"
      >
        <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-[680px]">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--cal-line)] bg-[var(--cal-raised)] px-2.5 py-1 text-[12px] font-medium text-[var(--cal-ink)] shadow-[var(--cal-shadow-lift)]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Human-in-the-loop Rigor</span>
            </span>
            <h2 className="mt-4 text-[34px] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--cal-ink)] sm:text-[46px] lg:text-[54px]">
              Built for teams that research at scale.
            </h2>
          </div>

          <AnimatedSquareButton
            href={isSignedIn ? "/projects/new" : "/login?mode=signup"}
            variant="accent"
            size="md"
            className="shrink-0 self-start sm:self-auto"
          >
            <span>Start a research brief</span>
            <ArrowRight className="h-4 w-4" />
          </AnimatedSquareButton>
        </ScrollReveal>

        {/* Wide Photographic Case Study Banner with Scroll Parallax */}
        <ScrollReveal delay={0.08}>
          <div
            ref={bannerRef}
            className="relative mt-10 overflow-hidden rounded-[24px] bg-[#161616] text-white shadow-[var(--cal-shadow-window)]"
          >
            <div className="relative min-h-[340px] sm:min-h-[380px]">
              <motion.div style={{ y: bannerImgY }} className="absolute -inset-6">
                <Image
                  src="/images/case-study-banner.jpg"
                  alt="Strategy research executive in sunlit architectural studio"
                  fill
                  sizes="(max-width: 1260px) 100vw, 1260px"
                  className="object-cover opacity-70"
                />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-r from-black/82 via-black/55 to-black/25" />

            <div className="relative z-10 flex h-full min-h-[340px] flex-col justify-between p-7 sm:min-h-[380px] sm:p-12">
              <div className="max-w-[540px]">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">
                  Case Workflow · Meridian Partners
                </span>
                <h3 className="mt-3 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-white sm:text-[38px]">
                  “AI should make the work clearer, not make the decisions for you.”
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-white/80">
                  From plain-language brief to verified expert dossier and human-approved
                  outreach—in one auditable workspace.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
                {[
                  { stat: "4.2×", label: "Faster brief-to-shortlist turnaround" },
                  { stat: "100%", label: "Human-approved outreach notes" },
                  { stat: "0%", label: "AI token markup with BYOK" },
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="font-mono text-[26px] font-bold text-white">{metric.stat}</div>
                    <div className="text-[13px] text-white/75">{metric.label}</div>
                  </div>
                ))}
              </div>
            </div>
            </div>
          </div>
        </ScrollReveal>

        {/* 3-Column Testimonials Row */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <ScrollReveal
              key={item.author}
              delay={idx * 0.07}
              y={18}
              className="flex flex-col justify-between rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] p-5 shadow-[var(--cal-shadow-raised)]"
            >
              <p className="text-[14.5px] leading-relaxed text-[var(--cal-body)]">
                “{item.quote}”
              </p>
              <div className="mt-5 flex items-center gap-3 border-t border-[var(--cal-line)] pt-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--cal-ink)] text-[11px] font-semibold text-[var(--cal-page)]">
                  {item.initials}
                </span>
                <div>
                  <div className="text-[13px] font-semibold text-[var(--cal-ink)]">
                    {item.author}
                  </div>
                  <div className="text-[12px] text-[var(--cal-muted)]">{item.role}</div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* SECTION 7: STICKY 2-COLUMN FAQ */}
      <section
        id="faq"
        aria-label="FAQ"
        className="mx-auto grid w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] scroll-mt-24 grid-cols-1 items-start gap-10 px-2 py-20 sm:px-4 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-16"
      >
        <ScrollReveal className="grid gap-5 lg:sticky lg:top-28">
          <h2 className="text-[34px] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--cal-ink)] sm:text-[46px] lg:text-[54px]">
            <span className="block">Frequently asked</span>
            <span className="block">questions.</span>
          </h2>
          <p className="max-w-[480px] text-[18px] leading-[1.4] text-[var(--cal-muted)]">
            The essentials on BYOK keys, evidence scoring, and workspace persistence.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <AnimatedSquareButton
              href={isSignedIn ? "/projects/new" : "/login?mode=signup"}
              variant="accent"
              size="md"
            >
              <span>Get started</span>
              <ArrowRight className="h-4 w-4" />
            </AnimatedSquareButton>
            <Link
              href={isSignedIn ? "/dashboard" : "/login"}
              className="inline-flex h-10 items-center rounded-none border border-[var(--cal-line)] bg-[var(--cal-raised)] px-4 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--cal-ink)] shadow-[var(--cal-shadow-raised)] hover:bg-[var(--cal-field)]"
            >
              {isSignedIn ? "Open workspace" : "Sign in"}
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal
          delay={0.08}
          className="divide-y divide-[var(--cal-line)] rounded-2xl border border-[var(--cal-line)] bg-[var(--cal-raised)] px-5 shadow-[var(--cal-shadow-raised)] sm:px-6"
        >
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-1 text-left"
                >
                  <h3 className="text-[16px] font-semibold leading-snug text-[var(--cal-ink)]">
                    {item.q}
                  </h3>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--cal-muted)] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pb-1 pt-2.5 text-[14.5px] leading-relaxed text-[var(--cal-muted)]">
                        {item.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </ScrollReveal>
      </section>

      {/* SECTION 8: CLOSING HEROIC CTA */}
      <section className="mx-auto w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] px-2 pb-10 pt-16 sm:px-4 sm:pb-16 sm:pt-24">
        <ScrollReveal className="flex flex-col items-center text-center">
          <h2 className="max-w-[780px] text-[42px] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--cal-ink)] sm:text-[64px] lg:text-[78px]">
            Expert discovery for rigorous teams.
          </h2>
          <p className="mt-6 max-w-xl text-[17px] leading-[1.45] text-[var(--cal-muted)] sm:text-[18px]">
            Start with a plain-language brief, connect your preferred AI key, and turn research
            questions into prepared conversations.
          </p>

          <AnimatedSquareButton
            href={isSignedIn ? "/projects/new" : "/login?mode=signup"}
            variant="accent"
            size="lg"
            className="mt-10 sm:px-7 sm:py-4 sm:text-[13.5px]"
          >
            <span>Get started for free</span>
            <ArrowRight className="h-4 w-4" />
          </AnimatedSquareButton>

          <Link
            href={isSignedIn ? "/dashboard" : "/login"}
            className="mt-4 text-[15px] font-medium text-[var(--cal-ink)] hover:underline"
          >
            {isSignedIn ? "or open workspace" : "or sign in to your workspace"}
          </Link>
        </ScrollReveal>
      </section>

      {/* SIGNATURE CAL-STYLE CURVED DARK FOOTER + GIANT PHOTO-TEXTURED WORDMARK */}
      <footer className="relative mt-8 overflow-hidden bg-[#111111] text-[14px] leading-normal text-white/60">
        <div
          aria-hidden="true"
          className="h-6 rounded-b-[24px] bg-[var(--cal-page)] sm:h-12 sm:rounded-b-[40px]"
        />

        <div className="mx-auto max-w-[1260px] px-6 pb-8 pt-14 sm:px-8 sm:pt-20">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="space-y-4 md:col-span-5">
              <ScoutLogo
                size={22}
                accent
                className="text-white [&_span]:text-white [&_span:last-child]:text-white/60"
              />
              <p className="max-w-[300px] text-white/65">
                From research questions to the right conversations—with transparent evidence and
                human-in-the-loop control.
              </p>
              <div className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-[13px] text-white/85">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>All systems operational</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              <div className="space-y-3">
                <h3 className="text-[13px] font-semibold text-white">Product</h3>
                <ul className="space-y-2.5 text-[13.5px]">
                  <li>
                    <a href="#features" className="transition-colors hover:text-white">
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#integrations" className="transition-colors hover:text-white">
                      BYOK Models
                    </a>
                  </li>
                  <li>
                    <a href="#trust" className="transition-colors hover:text-white">
                      Human Control
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="transition-colors hover:text-white">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-[13px] font-semibold text-white">Workspace</h3>
                <ul className="space-y-2.5 text-[13.5px]">
                  <li>
                    <Link href="/dashboard" className="transition-colors hover:text-white">
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/projects/new" className="transition-colors hover:text-white">
                      New Research Brief
                    </Link>
                  </li>
                  <li>
                    <Link href="/experts" className="transition-colors hover:text-white">
                      Expert Directory
                    </Link>
                  </li>
                  <li>
                    <Link href="/outreach" className="transition-colors hover:text-white">
                      Outreach Queue
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-[13px] font-semibold text-white">Account</h3>
                <ul className="space-y-2.5 text-[13.5px]">
                  <li>
                    <Link href="/login" className="transition-colors hover:text-white">
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <Link href="/login?mode=signup" className="transition-colors hover:text-white">
                      Create account
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/settings#ai-providers"
                      className="transition-colors hover:text-white"
                    >
                      API Key Settings
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-[12.5px] text-white/45 sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} Scout AI. Built for rigorous research teams.</span>
            <span>Powered by Neon Postgres · Neon Auth · BYOK AI</span>
          </div>

          {/* Giant Cal.com-style photo-textured watermark wordmark peeking at bottom */}
          <div aria-hidden="true" className="mt-10 select-none overflow-hidden text-center">
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              whileInView={{ y: 0, opacity: 0.65 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.7, ease: EASE }}
              className="-mb-[0.18em] bg-cover bg-center bg-clip-text text-[clamp(76px,17vw,220px)] font-extrabold leading-[0.88] tracking-[-0.045em] text-transparent"
              style={{
                backgroundImage: "url('/images/case-study-banner.jpg')",
              }}
            >
              Scout AI
            </motion.div>
          </div>
        </div>
      </footer>
    </>
  );
}
