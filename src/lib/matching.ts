import type { ExpertProfile, MatchStrength, ResearchCriteria } from "@/types/scout";

export function scoreLabelFromNumber(score: number): string {
  if (score >= 90) return "Excellent match";
  if (score >= 80) return "Strong match";
  if (score >= 70) return "Good match";
  return "Partial match";
}

export function matchStrengthLabel(strength: MatchStrength): string {
  switch (strength) {
    case "strong":
      return "Strong match";
    case "good":
      return "Good match";
    case "partial":
      return "Partial match";
    case "gap":
      return "Information gap";
  }
}

export function evaluateExpertsForCriteria(
  experts: ExpertProfile[],
  criteria: ResearchCriteria,
  options?: {
    strictness?: "flexible" | "balanced" | "strict";
    inclusionPreference?: "balanced" | "strict_inclusion" | "broad_digital";
  }
): ExpertProfile[] {
  const strictness = options?.strictness ?? "balanced";
  const inclusionPref = options?.inclusionPreference ?? "balanced";
  const targetGeo = criteria.geography.toLowerCase();
  const targetIndustries = criteria.industries.map((i) => i.toLowerCase());
  const minYears = criteria.minYearsExperience || 0;

  return experts
    .map((expert) => {
      // Preserve carefully authored Nigeria banking scores as baseline when criteria closely match
      let score = expert.matchScore;

      // Adjust for geography match
      const geoMatch =
        targetGeo.includes("global") ||
        targetGeo.includes(expert.country.toLowerCase()) ||
        expert.location.toLowerCase().includes(targetGeo) ||
        (targetGeo.includes("africa") &&
          ["nigeria", "ghana", "kenya"].includes(expert.country.toLowerCase()));

      if (!geoMatch) {
        score = Math.max(48, score - 14);
      }

      // Adjust for experience floor
      if (expert.yearsExperience < minYears) {
        score = Math.max(45, score - (minYears - expert.yearsExperience) * 6);
      }

      // Adjust for industry overlap
      const industryOverlap = expert.industries.filter((ind) =>
        targetIndustries.some(
          (target) => target.includes(ind.toLowerCase()) || ind.toLowerCase().includes(target)
        )
      ).length;

      if (industryOverlap === 0) {
        score = Math.max(46, score - 16);
      }

      // Adjust for clarification choice on inclusion vs broader digital banking
      if (inclusionPref === "strict_inclusion") {
        const hasInclusion =
          expert.industries.some((i) => i.toLowerCase().includes("inclusion")) ||
          expert.skills.some((s) =>
            ["agent networks", "rural financial access", "tiered kyc", "mobile money", "agency banking"].includes(
              s.toLowerCase()
            )
          );
        score = hasInclusion ? Math.min(98, score + 4) : Math.max(58, score - 7);
      } else if (inclusionPref === "broad_digital") {
        const hasDigitalOrSME = expert.skills.some((s) =>
          ["instant payments", "sme banking", "neobanking", "retail banking", "sme acquiring"].includes(
            s.toLowerCase()
          )
        );
        score = hasDigitalOrSME ? Math.min(98, score + 3) : score;
      }

      if (strictness === "strict") {
        score = Math.max(42, score - (expert.informationGaps.length > 1 ? 5 : 2));
      } else if (strictness === "flexible") {
        score = Math.min(97, score + 2);
      }

      const clamped = Math.max(40, Math.min(98, Math.round(score)));
      return {
        ...expert,
        matchScore: clamped,
        matchLabel: scoreLabelFromNumber(clamped),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
