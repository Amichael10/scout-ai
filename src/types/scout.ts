export type ThemeMode = "light" | "dark" | "system";

export type AIProviderId = "gemini" | "openai" | "anthropic" | "custom";

export interface UserAIProviderConfig {
  provider: AIProviderId;
  apiKey: string;
  model: string;
  baseUrl?: string;
  verified?: boolean;
  lastTestedAt?: string;
  lastLatencyMs?: number;
}

export interface BYOKCredentials {
  provider: AIProviderId;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  provider: "neon_google" | "neon_email" | "supabase_google" | "supabase_email" | "local";
}

export type ProjectStatus =
  | "draft"
  | "running"
  | "needs_attention"
  | "completed"
  | "paused"
  | "cancelled";

export type WorkflowStepStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "needs_attention"
  | "failed";

export type MatchStrength = "strong" | "good" | "partial" | "gap";

export type ScreeningStatus =
  | "to_screen"
  | "questions_ready"
  | "approved_for_outreach"
  | "scheduled";

export type OutreachTone = "professional" | "friendly" | "concise" | "formal";

export type OutreachApprovalStatus =
  | "ready_for_review"
  | "needs_edits"
  | "approved";

export interface ResearchCriteria {
  objective: string;
  geography: string;
  industries: string[];
  targetProfiles: string[];
  experienceRequirements: string[];
  minYearsExperience: number;
  exclusionCriteria: string[];
  researchQuestions: string[];
  aiGenerated: boolean;
  lastReviewedAt?: string;
}

export interface WorkflowStep {
  id: string;
  number: string; // "01" .. "06"
  title: string;
  description: string;
  status: WorkflowStepStatus;
  detail?: string;
}

export interface AIActivityItem {
  id: string;
  timestamp: string;
  stepNumber: string;
  message: string;
  detail?: string;
  kind: "info" | "discovery" | "evaluation" | "warning" | "approval" | "error";
}

export interface ClarificationQuestion {
  id: string;
  prompt: string;
  context: string;
  options: {
    id: string;
    label: string;
    description: string;
  }[];
  resolved: boolean;
  selectedOptionId?: string;
  customResponse?: string;
}

export type DismissReason =
  | "wrong_subsector"
  | "too_junior"
  | "lacks_operator_depth"
  | "geography_mismatch"
  | "conflict_or_competitor"
  | "other";

export interface CriterionOverride {
  status: "confirmed" | "challenged";
  adjustedScore?: number;
  note?: string;
  updatedAt: string;
}

export interface ProjectFeedbackEntry {
  id: string;
  expertId: string;
  expertName: string;
  kind: "dismissed" | "criterion_challenged" | "restored";
  reason?: DismissReason;
  criterion?: string;
  note: string;
  learnedRule?: string;
  createdAt: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  briefPrompt: string;
  description: string;
  status: ProjectStatus;
  progress: number; // 0 - 100
  discoveredCount: number;
  shortlistedCount: number;
  updatedAt: string;
  createdAt: string;
  criteria: ResearchCriteria;
  workflowSteps: WorkflowStep[];
  activityLog: AIActivityItem[];
  clarification?: ClarificationQuestion;
  expertIds: string[];
  dismissedExpertIds?: string[];
  learnedConstraints?: string[];
  feedbackLog?: ProjectFeedbackEntry[];
  findingsSummary?: string[];
  aiProviderUsed?: string;
}

export interface CriterionEvaluation {
  criterion: string;
  strength: MatchStrength;
  score?: number;
  maxScore?: number;
  summary: string;
  verifiedEvidence: string[];
  aiInferred: string[];
  unverifiedClaims?: string[];
  missingInfo?: string[];
  missingOrUnverified: string[];
  userOverride?: CriterionOverride;
}

export interface CareerEntry {
  role: string;
  company: string;
  period: string;
  location: string;
  highlight: string;
}

export interface ExpertProfile {
  id: string;
  name: string;
  title: string;
  company: string;
  previousCompany?: string;
  location: string;
  country: string;
  yearsExperience: number;
  industries: string[];
  skills: string[];
  matchScore: number; // 0 - 100 illustrative score
  matchLabel: string;
  oneLineSummary: string;
  bio: string;
  careerHistory: CareerEntry[];
  whyMatch: {
    recommendation: string;
    uncertaintyNote: string;
    criteriaBreakdown: CriterionEvaluation[];
  };
  researchRelevance: string;
  informationGaps: string[];
  defaultScreeningQuestions: string[];
  flaggedForReview?: boolean;
  projectIds: string[];
  generatedByAI?: boolean;
  imageUrl?: string;
  sourceUrl?: string;
  sourceProvider?: "exa" | "firecrawl";
  enrichedSummary?: string;
}

export interface ShortlistEntry {
  id: string;
  projectId: string;
  expertId: string;
  addedAt: string;
  screeningStatus: ScreeningStatus;
  notes: string;
  screeningQuestions: string[];
}

export interface OutreachDraft {
  id: string;
  projectId: string;
  expertId: string;
  subject: string;
  body: string;
  tone: OutreachTone;
  status: OutreachApprovalStatus;
  updatedAt: string;
  aiGenerated: boolean;
  rationale: string;
}

export interface WorkspaceActivityEvent {
  id: string;
  projectId?: string;
  projectTitle?: string;
  type:
    | "criteria_updated"
    | "experts_discovered"
    | "experts_shortlisted"
    | "outreach_generated"
    | "brief_completed"
    | "outreach_approved"
    | "clarification_resolved";
  title: string;
  description: string;
  timestamp: string;
}

export interface ScoutSettings {
  profile: {
    name: string;
    role: string;
    organization: string;
    email: string;
    initials: string;
  };
  workspace: {
    defaultView: "overview" | "projects" | "experts";
    timezone: string;
  };
  ai: {
    researchDepth: "focused" | "balanced" | "comprehensive";
    matchingStrictness: "flexible" | "balanced" | "strict";
    askClarificationOnAmbiguity: boolean;
    requireHumanReview: boolean;
    activeProvider: AIProviderId;
    providers: Record<AIProviderId, UserAIProviderConfig>;
  };
  notifications: {
    workflowCompleted: boolean;
    clarificationNeeded: boolean;
    outreachReadyForReview: boolean;
  };
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "warning" | "error";
}
