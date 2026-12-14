import type {
  CriterionEvaluation,
  DismissReason,
  ExpertProfile,
  MatchStrength,
  ResearchCriteria,
} from "@/types/scout";

export function scoreLabelFromNumber(score: number): string {
  if (score >= 90) return "Excellent match";
  if (score >= 80) return "Strong match";
  if (score >= 70) return "Good match";
  return "Partial match";
}

export type ScoreBadgeVariant = "success" | "info" | "warning" | "danger";

/** Maps a 0–100 match score to a semantic color tier for badges and pills. */
export function getScoreVariant(score: number): ScoreBadgeVariant {
  if (score >= 90) return "success";
  if (score >= 80) return "info";
  if (score >= 70) return "warning";
  return "danger";
}

const SCORE_PILL_CLASSES: Record<ScoreBadgeVariant, string> = {
  success:
    "border border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success)]",
  info:
    "border border-blue-200/90 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  warning:
    "border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning)]",
  danger:
    "border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger)]",
};

const SCORE_TEXT_CLASSES: Record<ScoreBadgeVariant, string> = {
  success: "text-[var(--status-success)]",
  info: "text-blue-700 dark:text-blue-300",
  warning: "text-[var(--status-warning)]",
  danger: "text-[var(--status-danger)]",
};

export function getScorePillClasses(score: number): string {
  return SCORE_PILL_CLASSES[getScoreVariant(score)];
}

export function getScoreTextClasses(score: number): string {
  return SCORE_TEXT_CLASSES[getScoreVariant(score)];
}

export function matchStrengthLabel(strength: MatchStrength): string {
  switch (strength) {
    case "strong":
      return "Strong fit";
    case "good":
      return "Good fit";
    case "partial":
      return "Partial fit";
    case "gap":
      return "Evidence gap";
  }
}

export function strengthFromRatio(ratio: number): MatchStrength {
  if (ratio >= 0.85) return "strong";
  if (ratio >= 0.7) return "good";
  if (ratio >= 0.45) return "partial";
  return "gap";
}

export const DISMISS_REASON_LABELS: Record<DismissReason, string> = {
  wrong_subsector: "Wrong sub-sector / product focus",
  too_junior: "Insufficient seniority or ownership",
  lacks_operator_depth: "Advisory/academic rather than operator",
  geography_mismatch: "Geography mismatch",
  conflict_or_competitor: "Conflict of interest / active competitor",
  other: "Other relevance issue",
};

export interface ExpertProvenance {
  kind: "firecrawl" | "exa" | "ai_unlinked" | "template";
  shortLabel: string;
  evidenceHeading: string;
  skillsHeading: string;
  disclaimer: string;
  isSample: boolean;
}

/** Classifies whether an expert's evidence came from a live source URL, unlinked AI synthesis, or starter template data. */
export function getExpertProvenance(expert: ExpertProfile): ExpertProvenance {
  if (expert.sourceUrl && expert.sourceProvider === "firecrawl") {
    return {
      kind: "firecrawl",
      shortLabel: "Source-cited · Firecrawl",
      evidenceHeading: "Source-cited evidence",
      skillsHeading: "Indexed skills (source-cited)",
      disclaimer:
        "Extracted from a public web page via Firecrawl. Treat career claims as source-cited, not independently audited.",
      isSample: false,
    };
  }
  if (expert.sourceUrl) {
    return {
      kind: "exa",
      shortLabel: "Source-cited · Web URL",
      evidenceHeading: "Source-cited evidence",
      skillsHeading: "Indexed skills (public URL)",
      disclaimer:
        "Matched to a public web profile via Exa. Still requires human screening for tenure depth and conflict checks.",
      isSample: false,
    };
  }
  if (expert.generatedByAI) {
    return {
      kind: "ai_unlinked",
      shortLabel: "AI-generated · Uncorroborated",
      evidenceHeading: "AI-parsed profile claims (no source URL)",
      skillsHeading: "AI-extracted skills (unverified)",
      disclaimer:
        "Synthesized by the connected AI model without an external source link. Verify real-world identity and credentials before outreach.",
      isSample: false,
    };
  }
  return {
    kind: "template",
    shortLabel: "Sample template",
    evidenceHeading: "Illustrative template record (fictional)",
    skillsHeading: "Sample template skills",
    disclaimer:
      "Illustrative starter template profile for workflow exploration—not an independently verified real-world expert record.",
    isSample: true,
  };
}

export interface EpistemicBuckets {
  sourceCited: string[];
  aiInferred: string[];
  unverified: string[];
  missing: string[];
}

const MISSING_HINT_RE =
  /missing|absent|not documented|no public|unknown|require|confirm|verify in screening|availability|willingness|unconfirmed whether/i;

/** Separates criterion evidence into Source-cited, AI-inferred, Unverified, and Missing buckets. */
export function splitCriterionEvidence(item: CriterionEvaluation): EpistemicBuckets {
  const sourceCited = item.verifiedEvidence ?? [];
  const aiInferred = item.aiInferred ?? [];

  if (
    (item.unverifiedClaims && item.unverifiedClaims.length > 0) ||
    (item.missingInfo && item.missingInfo.length > 0)
  ) {
    return {
      sourceCited,
      aiInferred,
      unverified: item.unverifiedClaims ?? [],
      missing: item.missingInfo ?? [],
    };
  }

  const unverified: string[] = [];
  const missing: string[] = [];
  for (const entry of item.missingOrUnverified ?? []) {
    if (MISSING_HINT_RE.test(entry)) {
      missing.push(entry);
    } else {
      unverified.push(entry);
    }
  }

  // If public profile claims exist without corroborated cited facts on weak criteria, surface clarity explicitly
  if (unverified.length === 0 && sourceCited.length === 0 && missing.length > 0) {
    unverified.push("Role scope from profile summary has not been independently corroborated.");
  }

  return { sourceCited, aiInferred, unverified, missing };
}

export function getExpertCertaintySummary(expert: ExpertProfile) {
  let citedCount = 0;
  let inferredCount = 0;
  let unverifiedCount = 0;
  let missingCount = 0;

  for (const item of expert.whyMatch.criteriaBreakdown) {
    const buckets = splitCriterionEvidence(item);
    citedCount += buckets.sourceCited.length;
    inferredCount += buckets.aiInferred.length;
    unverifiedCount += buckets.unverified.length;
    missingCount += buckets.missing.length;
  }

  const provenance = getExpertProvenance(expert);
  const uncertaintyItems = unverifiedCount + missingCount;
  const totalEvidenceSignals = citedCount + inferredCount + uncertaintyItems;

  return {
    citedCount,
    inferredCount,
    unverifiedCount,
    missingCount,
    uncertaintyItems,
    totalEvidenceSignals,
    provenance,
  };
}

const DEFAULT_WEIGHTS_BY_COUNT: Record<number, number[]> = {
  1: [100],
  2: [55, 45],
  3: [35, 35, 30],
  4: [30, 25, 25, 20],
  5: [25, 25, 20, 15, 15],
};

function strengthMultiplier(strength: MatchStrength): number {
  switch (strength) {
    case "strong":
      return 0.94;
    case "good":
      return 0.8;
    case "partial":
      return 0.6;
    case "gap":
      return 0.35;
  }
}

function getLearnedPenaltyForExpert(
  expert: ExpertProfile,
  learnedConstraints?: string[]
): { penalty: number; matchedRules: string[] } {
  if (!learnedConstraints || learnedConstraints.length === 0) {
    return { penalty: 0, matchedRules: [] };
  }
  const haystack = `${expert.title} ${expert.company} ${expert.oneLineSummary} ${expert.bio} ${expert.skills.join(" ")} ${expert.industries.join(" ")}`.toLowerCase();
  const matchedRules: string[] = [];

  for (const rule of learnedConstraints) {
    const tokens = rule
      .toLowerCase()
      .replace(/^avoid\s+/i, "")
      .split(/[\s,;/]+/)
      .filter((t) => t.length >= 4 && !["wrong", "other", "with", "that", "from", "direct", "focus"].includes(t));

    if (tokens.some((tok) => haystack.includes(tok))) {
      matchedRules.push(rule);
    }
  }

  return {
    penalty: Math.min(24, matchedRules.length * 10),
    matchedRules,
  };
}

function normalizeWeights(items: CriterionEvaluation[]): number[] {
  if (items.length === 0) return [];
  const providedMax = items.map((i) => i.maxScore);
  if (providedMax.every((m): m is number => typeof m === "number" && m > 0)) {
    const sum = providedMax.reduce((acc, n) => acc + n, 0);
    if (sum === 100) return providedMax;
    const scaled = providedMax.map((m) => Math.max(5, Math.round((m / sum) * 100)));
    const diff = 100 - scaled.reduce((a, b) => a + b, 0);
    scaled[0] += diff;
    return scaled;
  }
  const preset = DEFAULT_WEIGHTS_BY_COUNT[items.length];
  if (preset) return [...preset];
  const base = Math.floor(100 / items.length);
  const weights = items.map(() => base);
  weights[0] += 100 - base * items.length;
  return weights;
}

/** Ensures every expert has an exact criterion point allocation whose sum equals matchScore. */
export function evaluateExpertsForCriteria(
  experts: ExpertProfile[],
  criteria: ResearchCriteria,
  options?: {
    strictness?: "flexible" | "balanced" | "strict";
    inclusionPreference?: "balanced" | "strict_inclusion" | "broad_digital";
    learnedConstraints?: string[];
  }
): ExpertProfile[] {
  const strictness = options?.strictness ?? "balanced";
  const inclusionPref = options?.inclusionPreference ?? "balanced";
  const targetGeo = criteria.geography.toLowerCase();
  const targetIndustries = criteria.industries.map((i) => i.toLowerCase());
  const minYears = criteria.minYearsExperience || 0;

  return experts
    .map((expert) => {
      const geoMatch =
        targetGeo.includes("global") ||
        targetGeo.includes(expert.country.toLowerCase()) ||
        expert.location.toLowerCase().includes(targetGeo) ||
        (targetGeo.includes("africa") &&
          ["nigeria", "ghana", "kenya"].includes(expert.country.toLowerCase()));

      const industryOverlap = expert.industries.filter((ind) =>
        targetIndustries.some(
          (target) => target.includes(ind.toLowerCase()) || ind.toLowerCase().includes(target)
        )
      ).length;

      let delta = 0;
      if (!geoMatch) delta -= 12;
      if (expert.yearsExperience < minYears) {
        delta -= (minYears - expert.yearsExperience) * 5;
      }
      if (industryOverlap === 0 && targetIndustries.length > 0) delta -= 14;

      if (inclusionPref === "strict_inclusion") {
        const hasInclusion =
          expert.industries.some((i) => i.toLowerCase().includes("inclusion")) ||
          expert.skills.some((s) =>
            ["agent networks", "rural financial access", "tiered kyc", "mobile money", "agency banking"].includes(
              s.toLowerCase()
            )
          );
        delta += hasInclusion ? 4 : -6;
      } else if (inclusionPref === "broad_digital") {
        const hasDigitalOrSME = expert.skills.some((s) =>
          ["instant payments", "sme banking", "neobanking", "retail banking", "sme acquiring"].includes(
            s.toLowerCase()
          )
        );
        if (hasDigitalOrSME) delta += 3;
      }

      if (strictness === "strict") {
        delta -= expert.informationGaps.length > 1 ? 4 : 2;
      } else if (strictness === "flexible") {
        delta += 2;
      }

      const { penalty: learnedPenalty } = getLearnedPenaltyForExpert(
        expert,
        options?.learnedConstraints
      );
      delta -= learnedPenalty;

      const breakdown = expert.whyMatch.criteriaBreakdown;
      if (breakdown.length === 0) {
        const fallbackScore = Math.max(40, Math.min(98, Math.round(expert.matchScore + delta)));
        return {
          ...expert,
          matchScore: fallbackScore,
          matchLabel: scoreLabelFromNumber(fallbackScore),
        };
      }

      const weights = normalizeWeights(breakdown);

      // Compute raw baseline per criterion (respecting explicit AI scores or strength ratios)
      const rawItems = breakdown.map((item, idx) => {
        const maxScore = weights[idx];
        const explicitScore =
          typeof item.score === "number"
            ? Math.min(maxScore, Math.max(0, Math.round((item.score / (item.maxScore || maxScore)) * maxScore)))
            : Math.round(maxScore * strengthMultiplier(item.strength));
        return { item, maxScore, baselineScore: explicitScore };
      });

      // Align non-overridden criteria proportionally with expert.matchScore + criteria delta
      const hasAnyExplicit = breakdown.some((b) => typeof b.score === "number");
      const targetUnadjusted = hasAnyExplicit
        ? rawItems.reduce((sum, r) => sum + r.baselineScore, 0)
        : expert.matchScore;

      const targetTotal = Math.max(35, Math.min(98, Math.round(targetUnadjusted + delta)));

      // Respect any manual user challenge scores cleanly while scaling untouched criteria if needed
      let lockedSum = 0;
      let unlockedMaxSum = 0;
      let unlockedBaselineSum = 0;
      for (const r of rawItems) {
        if (r.item.userOverride?.adjustedScore !== undefined) {
          lockedSum += Math.min(r.maxScore, Math.max(0, Math.round(r.item.userOverride.adjustedScore)));
        } else {
          unlockedMaxSum += r.maxScore;
          unlockedBaselineSum += r.baselineScore;
        }
      }

      const desiredUnlockedTotal = Math.max(0, Math.min(unlockedMaxSum, targetTotal - lockedSum));

      const updatedBreakdown: CriterionEvaluation[] = rawItems.map((r) => {
        if (r.item.userOverride?.adjustedScore !== undefined) {
          const overridden = Math.min(
            r.maxScore,
            Math.max(0, Math.round(r.item.userOverride.adjustedScore))
          );
          return {
            ...r.item,
            score: overridden,
            maxScore: r.maxScore,
            strength: strengthFromRatio(overridden / r.maxScore),
          };
        }

        const ratio =
          unlockedBaselineSum > 0
            ? (r.baselineScore / unlockedBaselineSum) * desiredUnlockedTotal
            : (r.maxScore / Math.max(1, unlockedMaxSum)) * desiredUnlockedTotal;

        const score = Math.min(r.maxScore, Math.max(0, Math.round(ratio)));
        return {
          ...r.item,
          score,
          maxScore: r.maxScore,
          strength: strengthFromRatio(score / r.maxScore),
        };
      });

      // Reconcile 1-2 pt rounding difference on the first unlocked criterion so sum(score) === matchScore
      const currentSum = updatedBreakdown.reduce((acc, c) => acc + (c.score ?? 0), 0);
      const expectedTotal =
        lockedSum === 0 ? targetTotal : Math.max(0, Math.min(100, lockedSum + desiredUnlockedTotal));
      let residual = expectedTotal - currentSum;

      if (residual !== 0) {
        for (const item of updatedBreakdown) {
          if (item.userOverride?.adjustedScore !== undefined) continue;
          const max = item.maxScore ?? 25;
          const cur = item.score ?? 0;
          const next = Math.min(max, Math.max(0, cur + residual));
          residual -= next - cur;
          item.score = next;
          item.strength = strengthFromRatio(next / max);
          if (residual === 0) break;
        }
      }

      const finalScore = Math.max(
        35,
        Math.min(
          99,
          updatedBreakdown.reduce((acc, item) => acc + (item.score ?? 0), 0)
        )
      );

      return {
        ...expert,
        matchScore: finalScore,
        matchLabel: scoreLabelFromNumber(finalScore),
        whyMatch: {
          ...expert.whyMatch,
          criteriaBreakdown: updatedBreakdown,
        },
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
