"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { ScoutLogo } from "@/components/brand/ScoutLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AnimatedSquareButton } from "@/components/ui/AnimatedSquareButton";
import { HeroProductWindow } from "@/components/landing/HeroProductWindow";
import { LandingSections } from "@/components/landing/LandingSections";
import { CandidateAvatar } from "@/components/landing/CandidateAvatar";
import { STUDY_PRESETS } from "@/components/landing/data";

const EASE = [0.2, 0.8, 0.2, 1] as const;

const HERO_PHOTOS = [
  "/images/research-collab.jpg",
  "/images/case-study-banner.jpg",
  "/images/hero-office-backdrop.jpg",
];

export function LandingPage() {
  const { user, signOut } = useScout();
  const router = useRouter();

  const [presetIdx, setPresetIdx] = useState(0);
  const [heroTick, setHeroTick] = useState(0);
  const [briefInput, setBriefInput] = useState("");

  const { scrollYProgress } = useScroll();
  const scrollBarScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroTick((i) => i + 1);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const activePreset = STUDY_PRESETS[presetIdx];
  const heroPhoto = HERO_PHOTOS[heroTick % HERO_PHOTOS.length];
  const heroCandidate =
    activePreset.candidates[heroTick % activePreset.candidates.length];

  function handleBriefSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = user ? "/projects/new" : "/login?mode=signup";
    const query = briefInput.trim();
    if (query) {
      router.push(`${target}${target.includes("?") ? "&" : "?"}q=${encodeURIComponent(query)}`);
    } else {
      router.push(target);
    }
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--cal-page)] text-[var(--cal-ink)] antialiased">
      {/* Subtle Top Scroll Progress Line */}
      <motion.div
        style={{ scaleX: scrollBarScale, transformOrigin: "0% 50%" }}
        className="fixed left-0 right-0 top-0 z-50 h-[2px] bg-[var(--cal-ink)]"
      />

      {/* COMPACT FLOATING HEADER (3-column architectural grid, never spread out) */}
      <div className="sticky top-2.5 z-40 mx-auto mt-2.5 w-[calc(100%-2*var(--page-margin,16px))] max-w-[1000px] px-1 sm:px-2">
        <header className="flex h-14 items-center justify-between gap-3 border border-[var(--cal-line)] bg-[var(--cal-nav-bg)] px-3.5 backdrop-blur-[12px] shadow-[var(--cal-shadow-lift)] sm:px-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex shrink-0 items-center lg:justify-self-start">
            <Link href="/" className="transition-opacity hover:opacity-80">
              <ScoutLogo size={18} accent />
            </Link>
          </div>

          <nav
            aria-label="Main"
            className="hidden items-center justify-center gap-0.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.08em] text-[var(--cal-muted)] lg:flex lg:justify-self-center"
          >
            {[
              { href: "#features", label: "Product" },
              { href: "#integrations", label: "BYOK" },
              { href: "#trust", label: "Control" },
              { href: "#faq", label: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-2.5 py-1.5 whitespace-nowrap transition-colors hover:bg-black/5 hover:text-[var(--cal-ink)] dark:hover:bg-white/8"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-2 lg:justify-self-end">
            <ThemeToggle compact />

            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="hidden h-9 cursor-pointer items-center px-2.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--cal-muted)] transition-colors hover:bg-black/5 hover:text-[var(--cal-ink)] dark:hover:bg-white/8 sm:inline-flex"
                >
                  Sign out
                </button>
                <AnimatedSquareButton href="/dashboard" variant="paper" size="sm">
                  <span>Open App</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </AnimatedSquareButton>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-9 items-center px-2.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--cal-muted)] transition-colors hover:bg-black/5 hover:text-[var(--cal-ink)] dark:hover:bg-white/8 sm:inline-flex"
                >
                  Sign in
                </Link>
                <AnimatedSquareButton href="/login?mode=signup" variant="paper" size="sm">
                  <span>Get started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </AnimatedSquareButton>
              </>
            )}
          </div>
        </header>
      </div>

      {/* PURE STUDIO LIGHT HERO (Cal.com typography + inline avatar & tactile widgets) */}
      <main>
        <section className="mx-auto w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] px-2 pb-12 pt-14 text-center sm:px-4 sm:pb-16 sm:pt-20 lg:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mb-7 flex justify-center"
          >
            <a
              href="#integrations"
              className="inline-flex max-w-full items-center gap-2 rounded-md border border-[var(--cal-line)] bg-[var(--cal-raised)] py-1 pl-1 pr-3 text-[13px] font-medium text-[var(--cal-ink)] shadow-[var(--cal-shadow-lift)] transition-colors hover:bg-[var(--cal-plate)]/60"
            >
              <span className="inline-flex h-6 shrink-0 items-center rounded-[3px] bg-emerald-500/15 px-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-emerald-700 dark:text-[#34d399]">
                New
              </span>
              <span className="truncate">Explainable expert discovery · Bring your own AI key</span>
            </a>
          </motion.div>

          {/* Cal.com Signature 2-Line Headline with Inline Photo, Real Avatar Card, and Tactile Verified Pill */}
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: EASE }}
            className="mx-auto max-w-[1060px] text-[38px] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--cal-ink)] sm:text-[58px] lg:text-[74px]"
          >
            <span className="inline-block">
              Where{" "}
              {/* Inline Animated Photo Frame */}
              <span
                aria-hidden="true"
                className="relative mx-1 inline-block h-[0.82em] w-[1.42em] overflow-hidden rounded-[0.2em] bg-[var(--cal-field)] align-[-0.11em] shadow-[inset_0_0_0_1px_var(--cal-line)]"
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={heroPhoto}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: EASE }}
                    className="absolute inset-0 block"
                  >
                    <Image
                      src={heroPhoto}
                      alt=""
                      fill
                      preload
                      sizes="140px"
                      className="object-cover"
                    />
                  </motion.span>
                </AnimatePresence>
              </span>{" "}
              teams{" "}
              {/* Inline Live Candidate Avatar Widget */}
              <span
                aria-hidden="true"
                className="mx-1.5 inline-flex items-center rounded-[0.74em] border border-[var(--cal-line)] bg-[var(--cal-raised)] p-[0.26em] pr-[0.42em] align-[-0.2em] text-[0.3em] font-semibold leading-none tracking-normal text-[var(--cal-ink)] shadow-[var(--cal-shadow-raised)] sm:text-[0.28em]"
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={heroCandidate.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="inline-flex items-center gap-[0.52em]"
                  >
                    <CandidateAvatar
                      src={heroCandidate.avatar}
                      initials={heroCandidate.initials}
                      alt=""
                      className="h-[1.95em] w-[1.95em] rounded-[0.48em]"
                      sizes="56px"
                    />
                    <span className="max-w-[6.5em] truncate">
                      {heroCandidate.name.split(" ")[0]}
                    </span>
                    <span className="inline-flex items-center rounded-[0.44em] bg-emerald-500/14 px-[0.52em] py-[0.34em] font-mono text-[0.9em] font-bold text-emerald-700 dark:text-emerald-300">
                      {heroCandidate.score}%
                    </span>
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>{" "}
            <span className="inline-block">
              find{" "}
              {/* Redesigned Tactile Raised Verified Pill (mirrors Cal.com booking chip) */}
              <span
                aria-hidden="true"
                className="mx-1.5 inline-flex items-center gap-[0.52em] rounded-[0.74em] border border-[var(--cal-line)] bg-[var(--cal-raised)] p-[0.26em] pr-[0.65em] align-[-0.2em] text-[0.3em] font-semibold leading-none tracking-normal text-[var(--cal-ink)] shadow-[var(--cal-shadow-raised)] sm:text-[0.28em]"
              >
                <span className="inline-flex h-[1.95em] w-[1.95em] shrink-0 items-center justify-center rounded-[0.48em] bg-emerald-600 text-white shadow-sm">
                  <ShieldCheck className="h-[1.12em] w-[1.12em]" strokeWidth={2.3} />
                </span>
                <span>Source-cited</span>
                <span className="hidden items-center gap-[0.34em] border-l border-[var(--cal-line)] py-[0.14em] pl-[0.52em] font-mono text-[0.88em] text-[var(--cal-muted)] sm:inline-flex">
                  <span className="h-[0.44em] w-[0.44em] rounded-full bg-emerald-500 animate-pulse-dot" />
                  <span>Checked</span>
                </span>
              </span>{" "}
              the right experts.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
            className="mx-auto mt-6 max-w-[610px] text-[17px] leading-relaxed text-[var(--cal-muted)] sm:text-[19px]"
          >
            Scout AI turns a plain research question into structured criteria, source-cited
            dossiers, and human-approved outreach.
          </motion.p>

          {/* Interactive Research Brief Input + Sample Study Switcher */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: EASE }}
            className="mx-auto mt-8 max-w-[640px]"
          >
            <form
              onSubmit={handleBriefSubmit}
              className="flex flex-col gap-2 rounded-none border border-[var(--cal-line)] bg-[var(--cal-raised)] p-1.5 shadow-[var(--cal-shadow-raised)] sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3 py-1.5">
                <Search className="h-4 w-4 shrink-0 text-[var(--cal-muted)]" />
                <input
                  type="text"
                  value={briefInput}
                  onChange={(e) => setBriefInput(e.target.value)}
                  placeholder="Describe who you need to interview (e.g. Nigerian SME payments)..."
                  className="w-full bg-transparent text-[14px] text-[var(--cal-ink)] placeholder:text-[var(--cal-quiet)] focus:outline-none"
                />
              </div>

              <AnimatedSquareButton type="submit" variant="accent" size="md" className="shrink-0">
                <span>Start research brief</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </AnimatedSquareButton>
            </form>

            {/* Sample Study Switcher Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[12px] sm:text-[12.5px]">
              <span className="mr-0.5 text-[var(--cal-quiet)]">Load sample:</span>
              {STUDY_PRESETS.map((preset, idx) => {
                const active = idx === presetIdx;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPresetIdx(idx)}
                    className={`cursor-pointer whitespace-nowrap rounded-none border px-2.5 py-1 font-medium transition-all ${
                      active
                        ? "border-[var(--cal-ink)] bg-[var(--cal-ink)] text-[var(--cal-page)] shadow-[var(--cal-shadow-lift)]"
                        : "border-[var(--cal-line)] bg-[var(--cal-raised)] text-[var(--cal-body)] hover:bg-[var(--cal-field)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
              <Link
                href={user ? "/dashboard" : "/login"}
                className="ml-1 whitespace-nowrap font-medium text-[var(--cal-accent)] hover:underline"
              >
                {user ? "Open workspace →" : "Sign in →"}
              </Link>
            </div>
          </motion.div>
        </section>

        {/* SECTION 1: INTERACTIVE DESKTOP PRODUCT WINDOW OVER PHOTO BACKDROP */}
        <HeroProductWindow key={activePreset.id} preset={activePreset} />

        {/* SECTIONS 2-8 + CURVED FOOTER + GIANT WATERMARK */}
        <LandingSections isSignedIn={Boolean(user)} />
      </main>
    </div>
  );
}
