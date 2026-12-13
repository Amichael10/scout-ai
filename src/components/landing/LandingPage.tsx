"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Cpu,
  PauseCircle,
  ShieldCheck,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { ScoutLogo } from "@/components/brand/ScoutLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { InflightBento } from "@/components/landing/InflightBento";

const EASE = [0.2, 0.8, 0.2, 1] as const;

const HERO_TERMS = [
  { label: "digital banking", relevant: true },
  { label: "Nigeria", relevant: true },
  { label: "payments", relevant: true },
  { label: "SME owners", relevant: true },
  { label: "financial inclusion", relevant: true },
  { label: "retail crypto", relevant: false },
];

const MARQUEE_FIRMS = [
  "Meridian Partners",
  "Northbridge Advisory",
  "Kestrel Research",
  "Alder & Co.",
  "Banyan Capital",
  "Vanguard Insights",
  "Cairn Strategy",
];

function SelectionBox({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative mx-1 inline-block border border-[var(--scout-emerald)] bg-[rgba(16,185,129,0.1)] px-2.5 py-0.5 text-white">
      <span className="absolute -left-1 -top-1 h-2 w-2 border border-[var(--scout-emerald)] bg-[#151515]" />
      <span className="absolute -right-1 -top-1 h-2 w-2 border border-[var(--scout-emerald)] bg-[#151515]" />
      <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[var(--scout-emerald)] bg-[#151515]" />
      <span className="absolute -bottom-1 -right-1 h-2 w-2 border border-[var(--scout-emerald)] bg-[#151515]" />
      {children}
    </span>
  );
}

function IlluminatedQuote() {
  const quoteRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: quoteRef,
    offset: ["start 0.85", "center 0.45"],
  });

  const phrase1Opacity = useTransform(scrollYProgress, [0, 0.45], [0.25, 1]);
  const phrase2Opacity = useTransform(scrollYProgress, [0.35, 0.85], [0.25, 1]);

  return (
    <section
      id="trust"
      ref={quoteRef}
      className="scroll-mt-20 border-b border-[var(--border)] bg-[var(--bg-main)] px-5 py-24 sm:px-8"
    >
      <div className="mx-auto max-w-[920px] text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
          Product philosophy
        </p>
        <blockquote className="mt-5 text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] sm:text-[44px] lg:text-[52px]">
          <motion.span style={{ opacity: phrase1Opacity }} className="text-[var(--text-primary)]">
            AI should make the work clearer,{" "}
          </motion.span>
          <motion.span style={{ opacity: phrase2Opacity }} className="text-[var(--text-primary)]">
            not the decisions for you.
          </motion.span>
        </blockquote>
        <p className="mx-auto mt-6 max-w-2xl text-[16px] leading-relaxed text-[var(--text-secondary)]">
          See why a profile matched, what information supports the recommendation and what still
          needs verification. Review and approve important actions before they happen.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-4 text-left md:grid-cols-3">
          {[
            {
              icon: PauseCircle,
              title: "Clarification before guessing",
              body: "When your brief contains ambiguity, Scout pauses and asks you to confirm priorities instead of silently guessing.",
            },
            {
              icon: ShieldCheck,
              title: "Evidence separated from gaps",
              body: "Verified profile facts, AI-inferred strengths, and unconfirmed screening questions are always shown distinctly.",
            },
            {
              icon: Check,
              title: "Explicit outreach approval",
              body: "Drafts are generated in your chosen tone and remain queued until a consultant edits and approves them.",
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.1, ease: EASE }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-subtle)]"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]">
                  <Icon className="h-4 w-4 text-[var(--text-primary)]" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                  {item.body}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function LandingPage() {
  const { user, signOut } = useScout();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  const heroStageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroStageRef,
    offset: ["start end", "end start"],
  });
  const heroStageY = useTransform(heroScroll, [0, 0.5, 1], [16, 0, -24]);
  const heroStageScale = useTransform(heroScroll, [0, 0.45, 1], [0.97, 1, 0.985]);

  const [heroBeat, setHeroBeat] = useState<0 | 1 | 2>(1);

  useEffect(() => {
    const loop = setInterval(() => {
      setHeroBeat((b) => ((b + 1) % 3) as 0 | 1 | 2);
    }, 3000);
    return () => clearInterval(loop);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Scroll progress indicator */}
      <motion.div
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className="fixed left-0 right-0 top-0 z-50 h-[2px] bg-[var(--scout-emerald)]"
      />

      {/* Sticky Global Navigation — dark-matched over Hero */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#151515]/90 text-[#F2F2EF] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/" className="shrink-0 transition-opacity hover:opacity-85">
            <ScoutLogo size={21} accent className="text-[#F2F2EF] [&_span:last-child]:text-[#A3A39E]" />
          </Link>

          <nav className="hidden items-center gap-7 text-[13px] font-medium text-[#A3A39E] md:flex">
            <a href="#bento" className="whitespace-nowrap transition-colors hover:text-white">
              Product
            </a>
            <a href="#how-it-works" className="whitespace-nowrap transition-colors hover:text-white">
              How it works
            </a>
            <a href="#trust" className="whitespace-nowrap transition-colors hover:text-white">
              Human control
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <ThemeToggle compact />
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="hidden whitespace-nowrap px-3 py-1.5 text-[13px] font-medium text-[#A3A39E] transition-colors hover:text-white sm:inline-flex"
                >
                  Sign out
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#F2F2EF] px-3.5 py-1.5 text-[12.5px] font-medium text-[#171717] transition-colors hover:bg-white sm:px-4 sm:py-2 sm:text-[13px]"
                >
                  <span>Open workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium text-[#A3A39E] transition-colors hover:text-white sm:inline-flex"
                >
                  Sign in
                </Link>
                <Link
                  href="/login?mode=signup"
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#F2F2EF] px-3.5 py-1.5 text-[12.5px] font-medium text-[#171717] transition-colors hover:bg-white sm:px-4 sm:py-2 sm:text-[13px]"
                >
                  <span className="sm:hidden">Get started</span>
                  <span className="hidden sm:inline">Start a research brief</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* DARK OBSIDIAN HERO SECTION (echoing Inflight dark hero -> light bento) */}
      <section className="relative overflow-hidden bg-[#151515] px-5 pb-20 pt-14 text-[#F2F2EF] sm:px-8 sm:pt-24">
        {/* Subtle bottom emerald ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/2 h-[340px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.16),transparent_70%)] blur-2xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative z-10 mx-auto max-w-[920px] text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-[12px] text-[#A3A39E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--scout-emerald)] animate-pulse-dot" />
            <span>Bring your own Gemini, ChatGPT, or Claude key</span>
          </div>

          <h1 className="mt-7 text-[40px] font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-[64px] lg:text-[78px]">
            From <SelectionBox>research</SelectionBox> questions
            <br className="hidden sm:inline" /> to the right conversations.
          </h1>

          <p className="mx-auto mt-6 max-w-[620px] text-[16px] leading-relaxed text-[#A3A39E] sm:text-[18.5px]">
            Turn broad research briefs into focused searches, explainable expert matches and
            better-prepared conversations.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={user ? "/projects/new" : "/login?mode=signup"}
              className="inline-flex items-center gap-2 rounded-full bg-[#F2F2EF] px-5 py-2.5 text-[13.5px] font-medium text-[#171717] transition-colors hover:bg-white"
            >
              <span>Start a research brief</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-[13.5px] font-medium text-[#F2F2EF] transition-colors hover:bg-white/[0.08]"
            >
              <span>See how Scout works</span>
            </a>
          </div>
        </motion.div>

        {/* Scroll-linked Dark/Glass Hero Demo Stage */}
        <motion.div
          ref={heroStageRef}
          style={{ y: heroStageY, scale: heroStageScale }}
          className="relative z-10 mx-auto mt-14 max-w-[1060px]"
        >
          <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#1D1D1C] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:p-7">
            <AnimatePresence>
              {heroBeat === 1 ? (
                <motion.div
                  key="emerald-sweep"
                  initial={{ x: "-5%", opacity: 0 }}
                  animate={{ x: "105%", opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 2.2, ease: EASE }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-4 left-0 z-20 w-[2px] bg-[var(--scout-emerald)] shadow-[0_0_24px_rgba(16,185,129,0.75)]"
                />
              ) : null}
            </AnimatePresence>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2 font-mono text-[11.5px] text-[#A3A39E]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    heroBeat === 2
                      ? "bg-[var(--scout-emerald)]"
                      : "bg-[#F2F2EF] animate-pulse-dot"
                  }`}
                />
                <span>
                  {heroBeat === 0
                    ? "01 · Collecting research terms"
                    : heroBeat === 1
                      ? "02 · Scanning & matching criteria..."
                      : "03 · Signal resolved · 3 top candidates"}
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#151515] p-0.5 text-[11px]">
                {[
                  { id: 0 as const, label: "Question" },
                  { id: 1 as const, label: "Scan" },
                  { id: 2 as const, label: "Matches" },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setHeroBeat(b.id)}
                    className={`rounded-full px-2.5 py-0.5 font-medium transition-colors ${
                      heroBeat === b.id
                        ? "bg-[#F2F2EF] text-[#171717]"
                        : "text-[#A3A39E] hover:text-white"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Left Question & Signal Card */}
              <div className="rounded-2xl border border-white/10 bg-[#232322] p-5 lg:col-span-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#777772]">
                    Brief 01 · Input
                  </span>
                  <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10.5px] text-[#A3A39E]">
                    Nigeria · Fintech
                  </span>
                </div>

                <p className="mt-4 text-[14px] font-medium leading-relaxed text-[#F2F2EF]">
                  “We want to understand digital banking adoption in Nigeria, particularly among
                  small business owners and payments leaders.”
                </p>

                <div className="mt-5 space-y-2.5">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-[#777772]">
                    Noise → Signal filtering
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {HERO_TERMS.map((term, idx) => {
                      const active = heroBeat >= 1 && term.relevant;
                      const dimmed = heroBeat >= 1 && !term.relevant;
                      return (
                        <motion.span
                          key={term.label}
                          animate={{
                            opacity: dimmed ? 0.35 : 1,
                            scale: active && heroBeat === 1 ? [1, 1.04, 1] : 1,
                          }}
                          transition={{ duration: 0.35, delay: idx * 0.05, ease: EASE }}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium ${
                            active
                              ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                              : "border-white/10 bg-white/[0.04] text-[#A3A39E]"
                          }`}
                        >
                          {active ? (
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--scout-emerald)]" />
                          ) : null}
                          {term.label}
                        </motion.span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Ghost-to-Match Card */}
              <div className="rounded-2xl border border-white/10 bg-[#232322] p-5 lg:col-span-7">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#777772]">
                    Candidate suitability
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Evidence separated from inference</span>
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {heroBeat < 2 ? (
                    <motion.div
                      key="hero-ghosts"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="mt-4 space-y-3"
                    >
                      {[1, 2, 3].map((row) => (
                        <div
                          key={row}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
                        >
                          <div className="w-2/3 space-y-2">
                            <div className="h-3.5 w-1/2 rounded bg-white/10 animate-pulse" />
                            <div className="h-2.5 w-5/6 rounded bg-white/[0.06] animate-pulse" />
                          </div>
                          <div className="h-7 w-14 rounded-full bg-white/10 animate-pulse" />
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="hero-matches"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="mt-4 space-y-2.5"
                    >
                      {[
                        {
                          name: "David Okafor",
                          role: "Former Head of Digital Payments · Lagos",
                          score: "92%",
                          note: "Verified SME rails · Confirm rural inclusion in screening",
                          highlight: true,
                        },
                        {
                          name: "Emmanuel Bello",
                          role: "Financial Inclusion Consultant · Abuja",
                          score: "96%",
                          note: "Verified CBN policy & multi-state agent adoption",
                          highlight: false,
                        },
                        {
                          name: "Sarah Adeyemi",
                          role: "Fintech Product Director · London / Lagos",
                          score: "91%",
                          note: "Verified Moniepoint SME banking · Check 2025 recency",
                          highlight: false,
                        },
                      ].map((cand, i) => (
                        <motion.div
                          key={cand.name}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: i * 0.08, ease: EASE }}
                          className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                            cand.highlight
                              ? "border-white/20 bg-white/[0.06]"
                              : "border-white/10 bg-white/[0.02]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[13.5px] font-semibold text-white">
                                {cand.name}
                              </span>
                              <span className="text-[12px] text-[#A3A39E]">{cand.role}</span>
                            </div>
                            <p className="mt-0.5 text-[12px] text-[#A3A39E]">{cand.note}</p>
                          </div>

                          <span className="shrink-0 self-start rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[12px] font-semibold text-white sm:self-center">
                            {cand.score}
                          </span>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Monochrome Firm Marquee below Hero */}
          <div className="relative mt-10 overflow-hidden py-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#151515] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#151515] to-transparent" />
            <div className="flex w-max items-center gap-12 animate-marquee">
              {[...MARQUEE_FIRMS, ...MARQUEE_FIRMS].map((firm, idx) => (
                <span
                  key={`${firm}-${idx}`}
                  className="whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] text-[#777772]"
                >
                  {firm}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* BENTO GRID SECTION */}
      <section id="bento" className="scroll-mt-20 px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-[1080px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="mb-12 max-w-2xl"
          >
            <h2 className="text-[32px] font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[48px]">
              Designed for how research teams actually work.
            </h2>
            <p className="mt-3.5 text-[16px] leading-relaxed text-[var(--text-secondary)]">
              The right expert is rarely found with a simple search. First, you need to understand
              the question, define relevant experience and separate strong matches from assumptions.
            </p>
          </motion.div>

          <InflightBento />
        </div>
      </section>

      {/* 4 FULL-WIDTH SCROLL-ANIMATED WALKTHROUGH ROWS (Mobile & Desktop native!) */}
      <section id="how-it-works" className="scroll-mt-20 border-t border-[var(--border)]">
        <div className="mx-auto max-w-[1080px] px-5 pt-20 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="max-w-2xl"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
              How Scout works
            </span>
            <h2 className="mt-2.5 text-[32px] font-semibold leading-[1.06] tracking-[-0.035em] sm:text-[48px]">
              Turn any business question into a prepared conversation.
            </h2>
          </motion.div>

          {/* Row 01: Start with the question */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-12"
          >
            <div className="rounded-[24px] border border-[var(--border)] bg-[var(--bg-secondary)] p-6 lg:col-span-6">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5 font-mono text-[11px] text-[var(--text-muted)]">
                  <span>01 · Research Brief</span>
                  <span>Plain language</span>
                </div>
                <p className="mt-4 text-[14.5px] leading-relaxed text-[var(--text-primary)]">
                  “We want to understand digital banking adoption in Nigeria, particularly among
                  small business owners and professionals working in payments.”
                </p>
                <div className="mt-4 space-y-2">
                  <div className="h-2.5 w-3/4 rounded ghost-bar" />
                  <div className="h-2.5 w-1/2 rounded ghost-bar" />
                </div>
              </div>
            </div>
            <div className="space-y-3 lg:col-span-6 lg:pl-6">
              <span className="font-mono text-[12px] text-[var(--scout-emerald-deep)]">01</span>
              <h3 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[36px]">
                Start with the question
              </h3>
              <p className="text-[16.5px] leading-relaxed text-[var(--text-secondary)]">
                Describe what you need to understand in your own words. No rigid boolean queries or
                filter gymnastics required upfront.
              </p>
            </div>
          </motion.div>

          {/* Row 02: Shape the brief */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="grid grid-cols-1 items-center gap-10 border-t border-[var(--border)] py-14 lg:grid-cols-12"
          >
            <div className="order-2 space-y-3 lg:order-1 lg:col-span-6 lg:pr-6">
              <span className="font-mono text-[12px] text-[var(--scout-emerald-deep)]">02</span>
              <h3 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[36px]">
                Shape the brief
              </h3>
              <p className="text-[16.5px] leading-relaxed text-[var(--text-secondary)]">
                Scout translates your objective into editable industries, geographies, target roles,
                and clarification checkpoints—always subject to your approval.
              </p>
            </div>

            <div className="order-1 rounded-[24px] border border-[var(--border)] bg-[var(--bg-secondary)] p-6 lg:order-2 lg:col-span-6">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5 text-[12px]">
                  <span className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                    Scope clarification · Step 04
                  </span>
                  <span className="text-[var(--status-warning)]">Human check</span>
                </div>
                <p className="mt-3 text-[13.5px] font-medium text-[var(--text-primary)]">
                  Prioritise rural financial inclusion or broader SME digital banking?
                </p>
                <div className="mt-4 space-y-2 text-[12px]">
                  <div className="flex items-center justify-between rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2">
                    <span className="font-medium text-[var(--text-primary)]">
                      Balance both (Recommended)
                    </span>
                    <span className="font-mono text-[var(--scout-emerald-deep)]">62%</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text-secondary)]">
                    <span>Strict financial inclusion only</span>
                    <span className="font-mono">24%</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Row 03: Find relevant expertise */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="grid grid-cols-1 items-center gap-10 border-t border-[var(--border)] py-14 lg:grid-cols-12"
          >
            <div className="rounded-[24px] border border-[var(--border)] bg-[var(--bg-secondary)] p-6 lg:col-span-6">
              <div className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[14px] font-semibold">David Okafor</div>
                    <div className="text-[12px] text-[var(--text-secondary)]">
                      Former Head of Digital Payments · Lagos
                    </div>
                  </div>
                  <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5 font-mono text-[12px] font-semibold">
                    92%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 text-[11.5px]">
                  <div className="rounded-lg bg-[var(--status-success-bg)] p-2.5 text-[var(--status-success)]">
                    <div className="font-semibold">Verified</div>
                    <div className="mt-0.5 opacity-90">11 yrs Nigerian SME payment rails</div>
                  </div>
                  <div className="rounded-lg bg-[var(--status-warning-bg)] p-2.5 text-[var(--status-warning)]">
                    <div className="font-semibold">Verify in screening</div>
                    <div className="mt-0.5 opacity-90">Direct rural inclusion mandate</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-6 lg:pl-6">
              <span className="font-mono text-[12px] text-[var(--scout-emerald-deep)]">03</span>
              <h3 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[36px]">
                Find relevant expertise
              </h3>
              <p className="text-[16.5px] leading-relaxed text-[var(--text-secondary)]">
                Explore ranked candidates with transparent evidence breakdowns, side-by-side
                comparisons, and custom screening questions.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Row 04: DARK OBSIDIAN BAND ("Prepare the conversation" — mirrors Inflight Step 4 dark transition) */}
        <div className="bg-[#151515] px-5 py-20 text-[#F2F2EF] sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mx-auto grid max-w-[1080px] grid-cols-1 items-center gap-10 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-5">
              <span className="font-mono text-[12px] text-[var(--scout-emerald)]">04</span>
              <h3 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] text-white sm:text-[36px]">
                Prepare the conversation
              </h3>
              <p className="text-[16.5px] leading-relaxed text-[#A3A39E]">
                Generate personalised outreach in your preferred tone, review every line, and approve
                before sending—powered by your own AI models.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {["Gemini", "ChatGPT", "Claude", "OpenRouter"].map((p) => (
                  <span
                    key={p}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[12px] text-[#F2F2EF]"
                  >
                    <Cpu className="h-3 w-3 text-[var(--scout-emerald)]" />
                    <span>{p}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-[#1E1E1D] p-6 lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-[#252524] p-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#A3A39E]">
                    Outreach Approval · Batch 01
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--scout-emerald)]" />
                    Never auto-sent
                  </span>
                </div>
                <div className="mt-4 space-y-2.5 text-[13px]">
                  {[
                    { name: "Tunde Akinola", status: "Approved", done: true },
                    { name: "David Okafor", status: "Ready for review", done: false },
                    { name: "Emmanuel Bello", status: "Ready for review", done: false },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5"
                    >
                      <span className="font-medium text-white">{item.name}</span>
                      <span
                        className={`font-mono text-[11.5px] ${
                          item.done ? "text-emerald-400" : "text-[#A3A39E]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Scroll-Illuminated Philosophy Statement */}
      <IlluminatedQuote />

      {/* Dark Closing CTA Banner */}
      <section className="bg-[#151515] px-5 py-20 text-[#F2F2EF] sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="mx-auto max-w-[920px] text-center"
        >
          <h2 className="mx-auto max-w-2xl text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-[48px]">
            Start with a question. Find your next conversation.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[15.5px] text-[#A3A39E]">
            Sign in with Supabase, Google OAuth, or email, connect your Gemini, ChatGPT, or Claude
            API key, and run your first research brief.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={user ? "/projects/new" : "/login?mode=signup"}
              className="inline-flex items-center gap-2 rounded-full bg-[#F2F2EF] px-5 py-2.5 text-[13.5px] font-medium text-[#171717] transition-colors hover:bg-white"
            >
              <span>Start a research brief</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={user ? "/dashboard" : "/login"}
              className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-[13.5px] font-medium text-[#F2F2EF] hover:bg-white/[0.08]"
            >
              {user ? "Open workspace" : "Sign in"}
            </Link>
          </div>
        </motion.div>

        <footer className="mx-auto mt-16 flex max-w-[1120px] flex-col justify-between gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1.5">
            <ScoutLogo size={20} className="text-white [&_span:last-child]:text-[#A3A39E]" />
            <span className="text-[12px] text-[#777772]">
              From research questions to the right conversations.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[12.5px] text-[#A3A39E]">
            <Link href="/login" className="hover:text-white">
              Sign in
            </Link>
            <Link href="/dashboard" className="hover:text-white">
              Workspace
            </Link>
            <Link href="/settings#ai-providers" className="hover:text-white">
              BYOK Settings
            </Link>
          </div>
        </footer>
      </section>
    </div>
  );
}
