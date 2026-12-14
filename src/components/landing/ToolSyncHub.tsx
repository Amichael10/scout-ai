"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileCheck2,
  ListFilter,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import { ScoutLogo } from "@/components/brand/ScoutLogo";
import { AnimatedSquareButton } from "@/components/ui/AnimatedSquareButton";
import { ScrollReveal, VIEWPORT_ONCE } from "@/components/landing/MotionPrimitives";

const EASE = [0.2, 0.8, 0.2, 1] as const;

interface SyncNode {
  id: string;
  label: string;
  sub: string;
  y: number;
  centerY: number;
  topPct: string;
  color: string;
  renderIcon: () => React.ReactNode;
}

const LEFT_NODES: SyncNode[] = [
  {
    id: "exa",
    label: "Exa Neural Search",
    sub: "Semantic people index",
    y: 86,
    centerY: 204,
    topPct: "20.48%",
    color: "#2563eb",
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="5" fill="#1d4ed8" />
        <path
          d="M8 8h8M8 12h6M8 16h8"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "firecrawl",
    label: "Firecrawl",
    sub: "Live bio extraction",
    y: 154,
    centerY: 212,
    topPct: "36.67%",
    color: "#ea580c",
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
        <path
          d="M12.6 2.6c.4 3-1.4 4.8-2.6 6.4-.9 1.2-1.2 2.4-.7 3.7.4-.9 1.1-1.5 2-1.8-.3 1.9.9 3.1 2.1 4.1 1.1.9 2.1 2 2.1 3.7 0 2.5-2 4.3-4.6 4.3-3.4 0-5.9-2.6-5.9-6.2 0-3.4 2.2-6 4.4-8.4 1.3-1.4 2.6-3.1 3.2-5.8Z"
          fill="#f97316"
        />
        <path
          d="M13.5 11.2c1.9 1.3 3.5 3.2 3.5 5.6 0 2.8-2.2 5.2-5.1 5.2 2-.8 2.8-2.4 2.5-4.1-.3-1.7-1.7-2.8-2.1-4.3-.3-.9.2-1.8 1.2-2.4Z"
          fill="#fb923c"
        />
      </svg>
    ),
  },
  {
    id: "gemini",
    label: "Google Gemini",
    sub: "Brief parsing & scoring",
    y: 222,
    centerY: 222,
    topPct: "52.86%",
    color: "#4f46e5",
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
        <defs>
          <linearGradient id="gemGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2563eb" />
            <stop offset="0.55" stopColor="#7c3aed" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <path
          d="M12 2.5C12.7 7.6 16.4 11.3 21.5 12c-5.1.7-8.8 4.4-9.5 9.5-.7-5.1-4.4-8.8-9.5-9.5 5.1-.7 8.8-4.4 9.5-9.5Z"
          fill="url(#gemGrad)"
        />
      </svg>
    ),
  },
  {
    id: "openai",
    label: "OpenAI / ChatGPT",
    sub: "BYOK model routing",
    y: 290,
    centerY: 230,
    topPct: "69.05%",
    color: "#111111",
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#111111] dark:text-white" fill="currentColor">
        <path d="M20.3 10.1a5.2 5.2 0 0 0-.45-4.27 5.3 5.3 0 0 0-5.7-2.54 5.25 5.25 0 0 0-3.95-1.76 5.3 5.3 0 0 0-5.05 3.67 5.25 5.25 0 0 0-3.52 2.55 5.3 5.3 0 0 0 .65 6.22 5.2 5.2 0 0 0 .45 4.27 5.3 5.3 0 0 0 5.7 2.54 5.25 5.25 0 0 0 3.95 1.76 5.3 5.3 0 0 0 5.05-3.67 5.25 5.25 0 0 0 3.52-2.55 5.3 5.3 0 0 0-.65-6.22ZM12.38 21a3.93 3.93 0 0 1-2.53-.92l.13-.07 4.2-2.42a.68.68 0 0 0 .34-.59v-5.91l1.77 1.02a.06.06 0 0 1 .03.05v4.9A3.95 3.95 0 0 1 12.38 21ZM3.9 17.38a3.93 3.93 0 0 1-.47-2.64l.13.08 4.2 2.42a.68.68 0 0 0 .68 0l5.13-2.96v2.05a.06.06 0 0 1-.03.05l-4.24 2.45a3.95 3.95 0 0 1-5.4-1.45ZM2.8 8.21A3.93 3.93 0 0 1 4.86 6.5v5a.68.68 0 0 0 .34.59l5.12 2.95-1.77 1.02a.06.06 0 0 1-.06 0L4.25 13.6A3.95 3.95 0 0 1 2.8 8.21Zm14.57 3.39-5.13-2.96L14 7.62a.06.06 0 0 1 .06 0l4.24 2.45a3.95 3.95 0 0 1-.61 7.12v-5a.68.68 0 0 0-.32-.59Zm1.76-2.66-.13-.08-4.2-2.42a.68.68 0 0 0-.68 0L9 9.4V7.35a.06.06 0 0 1 .03-.05l4.24-2.45a3.95 3.95 0 0 1 5.86 4.09Zm-11.1 3.65L6.26 11.57a.06.06 0 0 1-.03-.05v-4.9a3.95 3.95 0 0 1 6.48-3.03l-.13.07-4.2 2.42a.68.68 0 0 0-.34.59l-.01 5.92Zm.96-2.08 2.28-1.32 2.28 1.32v2.63l-2.28 1.32-2.28-1.32v-2.63Z" />
      </svg>
    ),
  },
  {
    id: "claude",
    label: "Anthropic Claude",
    sub: "Nuanced dossier audit",
    y: 358,
    centerY: 238,
    topPct: "85.24%",
    color: "#d97757",
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#d97757">
        <path d="M12 2 13.8 8.6 19.6 4.8 15.8 10.6 22 12 15.8 13.4 19.6 19.2 13.8 15.4 12 22 10.2 15.4 4.4 19.2 8.2 13.4 2 12 8.2 10.6 4.4 4.8 10.2 8.6 12 2Z" />
      </svg>
    ),
  },
];

const RIGHT_NODES: SyncNode[] = [
  {
    id: "criteria",
    label: "Weighted Rubric",
    sub: "4-axis selection criteria",
    y: 86,
    centerY: 204,
    topPct: "20.48%",
    color: "#cc4510",
    renderIcon: () => <ListFilter className="h-5 w-5 text-[#cc4510]" strokeWidth={2} />,
  },
  {
    id: "shortlist",
    label: "Ranked Shortlist",
    sub: "Scored candidate dossiers",
    y: 154,
    centerY: 212,
    topPct: "36.67%",
    color: "#10b981",
    renderIcon: () => <FileCheck2 className="h-5 w-5 text-emerald-600" strokeWidth={2} />,
  },
  {
    id: "evidence",
    label: "Evidence & Gaps",
    sub: "Cited vs. inferred vs. missing",
    y: 222,
    centerY: 222,
    topPct: "52.86%",
    color: "#0ea5e9",
    renderIcon: () => <ShieldCheck className="h-5 w-5 text-sky-600" strokeWidth={2} />,
  },
  {
    id: "screening",
    label: "Screening Probes",
    sub: "Gap-specific questions",
    y: 290,
    centerY: 230,
    topPct: "69.05%",
    color: "#8b5cf6",
    renderIcon: () => <ClipboardCheck className="h-5 w-5 text-violet-600" strokeWidth={2} />,
  },
  {
    id: "outreach",
    label: "Gated Outreach",
    sub: "Queued for human approval",
    y: 358,
    centerY: 238,
    topPct: "85.24%",
    color: "#10b981",
    renderIcon: () => <MailCheck className="h-5 w-5 text-emerald-600" strokeWidth={2} />,
  },
];

const CORE_STATES = [
  "Structuring rubric",
  "Extracting evidence",
  "Scoring suitability",
  "Flagging gaps",
  "Queuing outreach",
];

const TOOL_CARDS = [
  {
    title: "Exa Neural Search",
    desc: "Semantic discovery across public bios, conference talks, and market publications.",
    icon: LEFT_NODES[0].renderIcon,
  },
  {
    title: "Firecrawl Enrichment",
    desc: "Pulls verifiable career evidence cleanly from company pages and operator profiles.",
    icon: LEFT_NODES[1].renderIcon,
  },
  {
    title: "Google Gemini (BYOK)",
    desc: "Decomposes plain-language briefs into weighted criteria under your own key.",
    icon: LEFT_NODES[2].renderIcon,
  },
  {
    title: "OpenAI & Claude (BYOK)",
    desc: "Switch between GPT-4o and Claude Sonnet per workspace with zero token markup.",
    icon: LEFT_NODES[4].renderIcon,
  },
  {
    title: "Neon Postgres",
    desc: "Persists projects, shortlists, evidence trails, and screening notes serverlessly.",
    icon: () => <Database className="h-5 w-5 text-emerald-600" strokeWidth={2} />,
  },
  {
    title: "Human-Approved Outreach",
    desc: "Drafts remain queued in your workspace until a consultant explicitly signs off.",
    icon: () => <CheckCircle2 className="h-5 w-5 text-[var(--cal-ink)]" strokeWidth={2} />,
  },
];

export function ToolSyncHub({ isSignedIn }: { isSignedIn: boolean }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % LEFT_NODES.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  const activeLeft = LEFT_NODES[activeIdx];
  const activeRight = RIGHT_NODES[activeIdx];

  return (
    <section
      id="integrations"
      aria-label="Tools and integrations"
      className="mx-auto w-[calc(100%-2*var(--page-margin,16px))] max-w-[1260px] scroll-mt-24 px-2 py-20 sm:px-4 sm:py-28"
    >
      {/* Header matching Cal.com App Store section */}
      <ScrollReveal className="grid max-w-[760px] justify-items-start gap-5">
        <span className="inline-flex h-8 items-center rounded-md border border-[var(--cal-line)] bg-[var(--cal-raised)] px-3 text-[13px] font-medium text-[var(--cal-ink)] shadow-[var(--cal-shadow-lift)]">
          Research Engine &amp; BYOK
        </span>

        <h2 className="text-[34px] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--cal-ink)] sm:text-[46px] lg:text-[56px]">
          <span className="block">All your key tools</span>
          <span className="block">in sync with your research.</span>
        </h2>

        <p className="max-w-[640px] text-[18px] leading-[1.4] text-[var(--cal-muted)] sm:text-[21px]">
          Connects your Gemini, ChatGPT, or Claude API keys with Exa, Firecrawl, and Neon—so every
          brief turns into verifiable dossiers automatically.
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
            href={isSignedIn ? "/settings#ai-providers" : "/login"}
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[var(--cal-line)] bg-[var(--cal-raised)] px-4 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--cal-ink)] shadow-[var(--cal-shadow-raised)] hover:bg-[var(--cal-field)]"
          >
            <span>Configure BYOK keys</span>
          </Link>
        </div>
      </ScrollReveal>

      {/* HUB-AND-SPOKE ANIMATED DATA FLOW DIAGRAM */}
      <ScrollReveal
        delay={0.08}
        className="scout-grid-bg mt-12 rounded-[24px] bg-[var(--cal-plate)] p-5 shadow-[var(--cal-shadow-plate)] sm:rounded-[28px] sm:p-10"
      >
        {/* Desktop Interactive Hub-and-Spoke */}
        <figure
          aria-label="Scout AI and the engines and outputs it connects"
          className="relative mx-auto hidden w-full max-w-[1000px] md:block"
          style={{ aspectRatio: "1000 / 420" }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 420"
            fill="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            <defs>
              <filter id="pulseGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Left Input Curved Paths */}
            {LEFT_NODES.map((node, idx) => {
              const d = `M150,${node.y} C292,${node.y} 292,${node.centerY} 434,${node.centerY} L470,${node.centerY}`;
              const isLit = hoveredId ? hoveredId === node.id : idx === activeIdx;
              return (
                <g key={node.id}>
                  <motion.path
                    d={d}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.75, delay: idx * 0.08, ease: EASE }}
                    stroke={isLit ? node.color : "currentColor"}
                    strokeOpacity={isLit ? 0.9 : 0.16}
                    strokeWidth={isLit ? 2.2 : 1.5}
                    strokeDasharray={isLit ? "none" : "4 4"}
                    className="text-[var(--cal-muted)] transition-colors duration-300"
                  />
                  {isLit ? (
                    <circle r="4.5" fill={node.color} filter="url(#pulseGlow)">
                      <animateMotion dur="1.6s" repeatCount="indefinite" path={d} />
                    </circle>
                  ) : null}
                </g>
              );
            })}

            {/* Right Output Curved Paths */}
            {RIGHT_NODES.map((node, idx) => {
              const d = `M530,${node.centerY} L566,${node.centerY} C708,${node.centerY} 708,${node.y} 850,${node.y}`;
              const isLit = hoveredId ? hoveredId === node.id : idx === activeIdx;
              return (
                <g key={node.id}>
                  <motion.path
                    d={d}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.75, delay: 0.15 + idx * 0.08, ease: EASE }}
                    stroke={isLit ? node.color : "currentColor"}
                    strokeOpacity={isLit ? 0.9 : 0.16}
                    strokeWidth={isLit ? 2.2 : 1.5}
                    strokeDasharray={isLit ? "none" : "4 4"}
                    className="text-[var(--cal-muted)] transition-colors duration-300"
                  />
                  {isLit ? (
                    <circle r="4.5" fill={node.color} filter="url(#pulseGlow)">
                      <animateMotion
                        dur="1.6s"
                        begin="0.45s"
                        repeatCount="indefinite"
                        path={d}
                      />
                    </circle>
                  ) : null}
                </g>
              );
            })}
          </svg>

          {/* Column Headers */}
          <figcaption
            className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--cal-muted)]"
            style={{ left: "15%", top: "4.5%" }}
          >
            Inputs &amp; Models
          </figcaption>
          <figcaption
            className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--cal-muted)]"
            style={{ left: "85%", top: "4.5%" }}
          >
            Research Outputs
          </figcaption>

          {/* Left 5 Nodes */}
          {LEFT_NODES.map((node, idx) => {
            const isLit = hoveredId ? hoveredId === node.id : idx === activeIdx;
            return (
              <div
                key={node.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: "15%", top: node.topPct }}
              >
                <button
                  type="button"
                  onMouseEnter={() => {
                    setHoveredId(node.id);
                    setActiveIdx(idx);
                  }}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setActiveIdx(idx)}
                  className={`group flex cursor-pointer items-center gap-2.5 rounded-[14px] border bg-[var(--cal-raised)] p-2 pr-3.5 text-left transition-all duration-200 ${
                    isLit
                      ? "scale-[1.04] border-[var(--cal-ink)] shadow-[var(--cal-shadow-float)]"
                      : "border-transparent shadow-[var(--cal-shadow-raised)] opacity-85 hover:opacity-100"
                  }`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[var(--cal-plate)]">
                    {node.renderIcon()}
                  </span>
                  <span className="hidden lg:block">
                    <span className="block text-[12.5px] font-semibold leading-tight text-[var(--cal-ink)] whitespace-nowrap">
                      {node.label}
                    </span>
                    <span className="block text-[10.5px] text-[var(--cal-muted)] whitespace-nowrap">
                      {node.sub}
                    </span>
                  </span>
                </button>
              </div>
            );
          })}

          {/* Center Scout AI Core Hub */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: "50%", top: "52.86%" }}
          >
            <div className="relative flex flex-col items-center">
              <motion.div
                animate={{ scale: [1, 1.14, 1], opacity: [0.45, 0.15, 0.45] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute -inset-3 rounded-[24px] border border-[var(--cal-accent)]/40"
              />
              <motion.div
                key={activeIdx}
                initial={{ scale: 0.96 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="relative flex flex-col items-center rounded-[18px] border border-white/10 bg-[#141414] px-5 py-4 text-white shadow-[0_14px_36px_rgba(0,0,0,0.28)]"
              >
                <div className="flex items-center gap-2">
                  <ScoutLogo
                    size={20}
                    accent
                    className="text-white [&_span]:text-white [&_span:last-child]:text-white/60"
                  />
                </div>
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10.5px] text-white/85 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
                  {CORE_STATES[activeIdx]}
                </span>
              </motion.div>
            </div>
          </div>

          {/* Right 5 Output Nodes */}
          {RIGHT_NODES.map((node, idx) => {
            const isLit = hoveredId ? hoveredId === node.id : idx === activeIdx;
            return (
              <div
                key={node.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: "85%", top: node.topPct }}
              >
                <button
                  type="button"
                  onMouseEnter={() => {
                    setHoveredId(node.id);
                    setActiveIdx(idx);
                  }}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setActiveIdx(idx)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-[14px] border bg-[var(--cal-raised)] p-2 pr-3.5 text-left transition-all duration-200 ${
                    isLit
                      ? "scale-[1.04] border-[var(--cal-ink)] shadow-[var(--cal-shadow-float)]"
                      : "border-transparent shadow-[var(--cal-shadow-raised)] opacity-85 hover:opacity-100"
                  }`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[var(--cal-plate)]">
                    {node.renderIcon()}
                  </span>
                  <span className="hidden lg:block">
                    <span className="block text-[12.5px] font-semibold leading-tight text-[var(--cal-ink)] whitespace-nowrap">
                      {node.label}
                    </span>
                    <span className="block text-[10.5px] text-[var(--cal-muted)] whitespace-nowrap">
                      {node.sub}
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </figure>

        {/* Mobile Compact Sync Flow (< md) */}
        <div className="space-y-4 md:hidden">
          <div className="grid grid-cols-2 gap-2.5">
            {LEFT_NODES.slice(0, 4).map((node, idx) => (
              <div
                key={node.id}
                className={`flex items-center gap-2.5 rounded-xl border bg-[var(--cal-raised)] p-2.5 shadow-[var(--cal-shadow-raised)] ${
                  idx === activeIdx ? "border-[var(--cal-ink)]" : "border-transparent"
                }`}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--cal-plate)]">
                  {node.renderIcon()}
                </span>
                <span className="truncate text-[12px] font-semibold text-[var(--cal-ink)]">
                  {node.label}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center rounded-xl bg-[#141414] px-4 py-3 text-white">
            <ScoutLogo
              size={18}
              accent
              className="text-white [&_span]:text-white [&_span:last-child]:text-white/60"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {RIGHT_NODES.slice(0, 4).map((node) => (
              <div
                key={node.id}
                className="flex items-center gap-2.5 rounded-xl bg-[var(--cal-raised)] p-2.5 shadow-[var(--cal-shadow-raised)]"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--cal-plate)]">
                  {node.renderIcon()}
                </span>
                <span className="truncate text-[12px] font-semibold text-[var(--cal-ink)]">
                  {node.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Signal Strip inside the Sync Plate */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cal-line)] pt-4 text-[12.5px] text-[var(--cal-muted)]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-dot" />
            <span>
              Active pipeline:{" "}
              <strong className="font-semibold text-[var(--cal-ink)]">{activeLeft.label}</strong>{" "}
              →{" "}
              <strong className="font-semibold text-[var(--cal-ink)]">
                Scout AI Core
              </strong>{" "}
              →{" "}
              <strong className="font-semibold text-[var(--cal-ink)]">{activeRight.label}</strong>
            </span>
          </div>
          <span className="font-mono text-[11px] text-[var(--cal-quiet)]">
            Hover or click any node to inspect flow
          </span>
        </div>
      </ScrollReveal>

      {/* 3x2 Feature Details Grid below diagram (mirrors Cal.com App Store grid) */}
      <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {TOOL_CARDS.map((item, idx) => (
          <ScrollReveal key={item.title} delay={idx * 0.05} y={16} className="flex items-start gap-3.5">
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--cal-line)] bg-[var(--cal-raised)] shadow-[var(--cal-shadow-lift)]">
              {item.icon()}
            </span>
            <div>
              <h3 className="text-[15.5px] font-semibold text-[var(--cal-ink)]">{item.title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-[var(--cal-muted)]">
                {item.desc}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
