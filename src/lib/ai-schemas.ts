import { z } from "zod";

export const BYOKCredentialsSchema = z
  .object({
    provider: z.enum(["gemini", "openai", "anthropic", "custom"]),
    apiKey: z.string().trim(),
    model: z.string().trim().min(1),
    baseUrl: z.string().trim().optional(),
  })
  .superRefine((val, ctx) => {
    const isLocalCustom =
      val.provider === "custom" &&
      Boolean(val.baseUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(val.baseUrl));
    if (!isLocalCustom && !val.apiKey) {
      ctx.addIssue({
        code: "custom",
        path: ["apiKey"],
        message: "API key is required.",
      });
    }
  });

export const VerifyKeyRequestSchema = BYOKCredentialsSchema;

export const AnalyzeBriefRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(10, "Please describe your research objective in at least 10 characters."),
  researchDepth: z.enum(["focused", "balanced", "comprehensive"]).optional().default("balanced"),
  byok: BYOKCredentialsSchema.optional(),
});

export const AnalyzeBriefResponseSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  objective: z.string().min(10),
  geography: z.string().min(2),
  industries: z.array(z.string()).min(1).max(10),
  targetProfiles: z.array(z.string()).min(1).max(10),
  experienceRequirements: z.array(z.string()).min(1).max(8),
  minYearsExperience: z.number().int().min(0).max(30),
  exclusionCriteria: z.array(z.string()).max(8),
  researchQuestions: z.array(z.string()).min(2).max(8),
  mode: z.enum(["live_ai"]),
  modelLabel: z.string(),
});

export const DiscoverExpertsRequestSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(2),
  criteria: z.object({
    objective: z.string().min(5),
    geography: z.string().min(2),
    industries: z.array(z.string()),
    targetProfiles: z.array(z.string()),
    experienceRequirements: z.array(z.string()),
    minYearsExperience: z.number().int().min(0).max(30),
    exclusionCriteria: z.array(z.string()),
    researchQuestions: z.array(z.string()),
  }),
  count: z.number().int().min(3).max(10).optional().default(6),
  learnedConstraints: z.array(z.string()).optional(),
  byok: BYOKCredentialsSchema.optional(),
});

export const GeneratedExpertSchema = z.object({
  name: z.string().min(2),
  title: z.string().min(2),
  company: z.string().min(2),
  previousCompany: z.string().optional(),
  location: z.string().min(2),
  country: z.string().min(2),
  yearsExperience: z.number().int().min(1).max(45),
  industries: z.array(z.string()).min(1).max(6),
  skills: z.array(z.string()).min(2).max(8),
  matchScore: z.number().int().min(40).max(98),
  oneLineSummary: z.string().min(10),
  bio: z.string().min(20),
  careerHistory: z
    .array(
      z.object({
        role: z.string(),
        company: z.string(),
        period: z.string(),
        location: z.string(),
        highlight: z.string(),
      })
    )
    .min(1)
    .max(4),
  recommendation: z.string().min(10),
  uncertaintyNote: z.string().min(10),
  criteriaBreakdown: z
    .array(
      z.object({
        criterion: z.string(),
        strength: z.enum(["strong", "good", "partial", "gap"]),
        score: z.number().int().min(0).max(40).optional(),
        maxScore: z.number().int().min(5).max(40).optional(),
        summary: z.string(),
        verifiedEvidence: z.array(z.string()),
        aiInferred: z.array(z.string()),
        unverifiedClaims: z.array(z.string()).optional(),
        missingInfo: z.array(z.string()).optional(),
        missingOrUnverified: z.array(z.string()),
      })
    )
    .min(1)
    .max(5),
  researchRelevance: z.string().min(10),
  informationGaps: z.array(z.string()).min(1).max(4),
  defaultScreeningQuestions: z.array(z.string()).min(2).max(5),
  imageUrl: z.string().optional(),
  sourceUrl: z.string().optional(),
  sourceProvider: z.enum(["exa", "firecrawl"]).optional(),
});

export const DiscoverExpertsResponseSchema = z.object({
  experts: z.array(GeneratedExpertSchema).min(1),
  findingsSummary: z.array(z.string()).min(1).max(5),
  clarification: z
    .object({
      prompt: z.string(),
      context: z.string(),
      options: z
        .array(
          z.object({
            id: z.string(),
            label: z.string(),
            description: z.string(),
          })
        )
        .min(2)
        .max(4),
    })
    .optional(),
  mode: z.enum(["live_ai", "exa_index"]),
  modelLabel: z.string(),
});

export const ScreeningQuestionsRequestSchema = z.object({
  expertName: z.string(),
  expertTitle: z.string(),
  expertCompany: z.string(),
  researchObjective: z.string(),
  informationGaps: z.array(z.string()).default([]),
  byok: BYOKCredentialsSchema.optional(),
});

export const ScreeningQuestionsResponseSchema = z.object({
  questions: z.array(z.string()).min(3).max(6),
  mode: z.enum(["live_ai"]),
});

export const OutreachRequestSchema = z.object({
  expertName: z.string(),
  expertTitle: z.string(),
  expertCompany: z.string(),
  expertLocation: z.string(),
  relevantExperience: z.string(),
  researchObjective: z.string(),
  tone: z.enum(["professional", "friendly", "concise", "formal"]),
  byok: BYOKCredentialsSchema.optional(),
});

export const OutreachResponseSchema = z.object({
  subject: z.string().min(5),
  body: z.string().min(20),
  rationale: z.string(),
  mode: z.enum(["live_ai"]),
});
