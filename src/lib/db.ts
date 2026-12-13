import { neon } from "@neondatabase/serverless";
import {
  DEFAULT_SETTINGS,
  SEED_EXPERTS,
  SEED_OUTREACH_DRAFTS,
  SEED_PROJECTS,
  SEED_RECENT_ACTIVITY,
  SEED_SHORTLIST,
} from "@/lib/seed-data";
import { DEFAULT_PROVIDERS_STATE } from "@/lib/ai-providers";
import type {
  ExpertProfile,
  OutreachDraft,
  ResearchProject,
  ScoutSettings,
  ShortlistEntry,
  WorkspaceActivityEvent,
} from "@/types/scout";

export interface WorkspaceSnapshot {
  projects: ResearchProject[];
  experts: ExpertProfile[];
  shortlist: ShortlistEntry[];
  outreachDrafts: OutreachDraft[];
  recentActivity: WorkspaceActivityEvent[];
  settings: ScoutSettings;
}

export function isNeonDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function getSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(url);
}

function buildStarterSnapshot(userEmail: string, userName: string): WorkspaceSnapshot {
  const initials =
    userName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    userEmail.slice(0, 2).toUpperCase();

  return {
    projects: SEED_PROJECTS,
    experts: SEED_EXPERTS,
    shortlist: SEED_SHORTLIST,
    outreachDrafts: SEED_OUTREACH_DRAFTS,
    recentActivity: SEED_RECENT_ACTIVITY,
    settings: {
      ...DEFAULT_SETTINGS,
      profile: {
        ...DEFAULT_SETTINGS.profile,
        name: userName || DEFAULT_SETTINGS.profile.name,
        email: userEmail || DEFAULT_SETTINGS.profile.email,
        initials,
      },
      ai: {
        ...DEFAULT_SETTINGS.ai,
        providers: structuredClone(DEFAULT_PROVIDERS_STATE),
      },
    },
  };
}

export async function seedUserWorkspaceInNeon(
  userId: string,
  userEmail: string,
  userName: string,
  preserveAiSettings?: ScoutSettings["ai"]
): Promise<WorkspaceSnapshot> {
  const snapshot = buildStarterSnapshot(userEmail, userName);
  if (preserveAiSettings) {
    snapshot.settings.ai = preserveAiSettings;
  }
  await saveWorkspaceToNeon(userId, snapshot);
  return snapshot;
}

export async function loadWorkspaceFromNeon(
  userId: string,
  userEmail: string,
  userName: string
): Promise<WorkspaceSnapshot> {
  const sql = getSql();

  const settingsRows = await sql`
    SELECT settings, activity_feed
    FROM public.scout_user_settings
    WHERE user_id = ${userId}
    LIMIT 1
  `;

  if (settingsRows.length === 0) {
    return seedUserWorkspaceInNeon(userId, userEmail, userName);
  }

  const [projectRows, expertRows, shortlistRows, outreachRows] = await Promise.all([
    sql`
      SELECT id, title, brief_prompt, description, status, progress,
             discovered_count, shortlisted_count, updated_at_label,
             criteria, workflow_steps, activity_log, clarification,
             expert_ids, findings_summary, ai_provider_used, created_at
      FROM public.scout_projects
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `,
    sql`
      SELECT id, data
      FROM public.scout_experts
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `,
    sql`
      SELECT id, project_id, expert_id, screening_status, notes, screening_questions, added_at
      FROM public.scout_shortlists
      WHERE user_id = ${userId}
      ORDER BY added_at DESC
    `,
    sql`
      SELECT id, project_id, expert_id, subject, body, tone, status, rationale,
             ai_generated, updated_at_label
      FROM public.scout_outreach_drafts
      WHERE user_id = ${userId}
      ORDER BY updated_at DESC
    `,
  ]);

  const rawSettings = settingsRows[0].settings as Partial<ScoutSettings>;
  const starter = buildStarterSnapshot(userEmail, userName);

  const settings: ScoutSettings = {
    ...starter.settings,
    ...rawSettings,
    profile: { ...starter.settings.profile, ...(rawSettings.profile ?? {}) },
    workspace: { ...starter.settings.workspace, ...(rawSettings.workspace ?? {}) },
    ai: {
      ...starter.settings.ai,
      ...(rawSettings.ai ?? {}),
      providers: {
        ...DEFAULT_PROVIDERS_STATE,
        ...(rawSettings.ai?.providers ?? {}),
      },
    },
    notifications: { ...starter.settings.notifications, ...(rawSettings.notifications ?? {}) },
  };

  const projects: ResearchProject[] = projectRows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    briefPrompt: String(r.brief_prompt),
    description: String(r.description),
    status: r.status as ResearchProject["status"],
    progress: Number(r.progress),
    discoveredCount: Number(r.discovered_count),
    shortlistedCount: Number(r.shortlisted_count),
    updatedAt: String(r.updated_at_label),
    createdAt: new Date(r.created_at as string).toISOString(),
    criteria: r.criteria as ResearchProject["criteria"],
    workflowSteps: r.workflow_steps as ResearchProject["workflowSteps"],
    activityLog: r.activity_log as ResearchProject["activityLog"],
    clarification: (r.clarification as ResearchProject["clarification"]) || undefined,
    expertIds: (r.expert_ids as string[]) ?? [],
    findingsSummary: (r.findings_summary as string[]) ?? [],
    aiProviderUsed: r.ai_provider_used ? String(r.ai_provider_used) : undefined,
  }));

  const experts: ExpertProfile[] = expertRows.map((r) => r.data as ExpertProfile);

  const shortlist: ShortlistEntry[] = shortlistRows.map((r) => ({
    id: String(r.id),
    projectId: String(r.project_id),
    expertId: String(r.expert_id),
    addedAt: new Date(r.added_at as string).toISOString(),
    screeningStatus: r.screening_status as ShortlistEntry["screeningStatus"],
    notes: String(r.notes ?? ""),
    screeningQuestions: (r.screening_questions as string[]) ?? [],
  }));

  const outreachDrafts: OutreachDraft[] = outreachRows.map((r) => ({
    id: String(r.id),
    projectId: String(r.project_id),
    expertId: String(r.expert_id),
    subject: String(r.subject),
    body: String(r.body),
    tone: r.tone as OutreachDraft["tone"],
    status: r.status as OutreachDraft["status"],
    rationale: String(r.rationale ?? ""),
    aiGenerated: Boolean(r.ai_generated),
    updatedAt: String(r.updated_at_label),
  }));

  const recentActivity = (settingsRows[0].activity_feed as WorkspaceActivityEvent[]) ?? [];

  return {
    projects,
    experts,
    shortlist,
    outreachDrafts,
    recentActivity,
    settings,
  };
}

export async function saveWorkspaceToNeon(
  userId: string,
  snapshot: WorkspaceSnapshot
): Promise<void> {
  const sql = getSql();

  await sql`
    INSERT INTO public.scout_user_settings (user_id, settings, activity_feed, updated_at)
    VALUES (${userId}, ${JSON.stringify(snapshot.settings)}::jsonb, ${JSON.stringify(snapshot.recentActivity)}::jsonb, NOW())
    ON CONFLICT (user_id) DO UPDATE SET
      settings = EXCLUDED.settings,
      activity_feed = EXCLUDED.activity_feed,
      updated_at = NOW()
  `;

  // Sync projects
  const projectIds = snapshot.projects.map((p) => p.id);
  if (projectIds.length > 0) {
    await sql`
      DELETE FROM public.scout_projects
      WHERE user_id = ${userId} AND NOT (id = ANY(${projectIds}::text[]))
    `;
  } else {
    await sql`DELETE FROM public.scout_projects WHERE user_id = ${userId}`;
  }

  for (const p of snapshot.projects) {
    await sql`
      INSERT INTO public.scout_projects (
        id, user_id, title, brief_prompt, description, status, progress,
        discovered_count, shortlisted_count, updated_at_label,
        criteria, workflow_steps, activity_log, clarification,
        expert_ids, findings_summary, ai_provider_used, updated_at
      ) VALUES (
        ${p.id}, ${userId}, ${p.title}, ${p.briefPrompt}, ${p.description}, ${p.status}, ${p.progress},
        ${p.discoveredCount}, ${p.shortlistedCount}, ${p.updatedAt},
        ${JSON.stringify(p.criteria)}::jsonb,
        ${JSON.stringify(p.workflowSteps)}::jsonb,
        ${JSON.stringify(p.activityLog)}::jsonb,
        ${p.clarification ? JSON.stringify(p.clarification) : null}::jsonb,
        ${JSON.stringify(p.expertIds)}::jsonb,
        ${JSON.stringify(p.findingsSummary ?? [])}::jsonb,
        ${p.aiProviderUsed ?? null},
        NOW()
      )
      ON CONFLICT (user_id, id) DO UPDATE SET
        title = EXCLUDED.title,
        brief_prompt = EXCLUDED.brief_prompt,
        description = EXCLUDED.description,
        status = EXCLUDED.status,
        progress = EXCLUDED.progress,
        discovered_count = EXCLUDED.discovered_count,
        shortlisted_count = EXCLUDED.shortlisted_count,
        updated_at_label = EXCLUDED.updated_at_label,
        criteria = EXCLUDED.criteria,
        workflow_steps = EXCLUDED.workflow_steps,
        activity_log = EXCLUDED.activity_log,
        clarification = EXCLUDED.clarification,
        expert_ids = EXCLUDED.expert_ids,
        findings_summary = EXCLUDED.findings_summary,
        ai_provider_used = EXCLUDED.ai_provider_used,
        updated_at = NOW()
    `;
  }

  // Sync experts
  const expertIds = snapshot.experts.map((e) => e.id);
  if (expertIds.length > 0) {
    await sql`
      DELETE FROM public.scout_experts
      WHERE user_id = ${userId} AND NOT (id = ANY(${expertIds}::text[]))
    `;
  } else {
    await sql`DELETE FROM public.scout_experts WHERE user_id = ${userId}`;
  }

  for (const exp of snapshot.experts) {
    await sql`
      INSERT INTO public.scout_experts (id, user_id, data, updated_at)
      VALUES (${exp.id}, ${userId}, ${JSON.stringify(exp)}::jsonb, NOW())
      ON CONFLICT (user_id, id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = NOW()
    `;
  }

  // Sync shortlists
  const shortlistIds = snapshot.shortlist.map((s) => s.id);
  if (shortlistIds.length > 0) {
    await sql`
      DELETE FROM public.scout_shortlists
      WHERE user_id = ${userId} AND NOT (id = ANY(${shortlistIds}::text[]))
    `;
  } else {
    await sql`DELETE FROM public.scout_shortlists WHERE user_id = ${userId}`;
  }

  for (const s of snapshot.shortlist) {
    await sql`
      INSERT INTO public.scout_shortlists (
        id, user_id, project_id, expert_id, screening_status, notes, screening_questions
      ) VALUES (
        ${s.id}, ${userId}, ${s.projectId}, ${s.expertId}, ${s.screeningStatus}, ${s.notes},
        ${JSON.stringify(s.screeningQuestions)}::jsonb
      )
      ON CONFLICT (user_id, id) DO UPDATE SET
        screening_status = EXCLUDED.screening_status,
        notes = EXCLUDED.notes,
        screening_questions = EXCLUDED.screening_questions
    `;
  }

  // Sync outreach drafts
  const outreachIds = snapshot.outreachDrafts.map((d) => d.id);
  if (outreachIds.length > 0) {
    await sql`
      DELETE FROM public.scout_outreach_drafts
      WHERE user_id = ${userId} AND NOT (id = ANY(${outreachIds}::text[]))
    `;
  } else {
    await sql`DELETE FROM public.scout_outreach_drafts WHERE user_id = ${userId}`;
  }

  for (const d of snapshot.outreachDrafts) {
    await sql`
      INSERT INTO public.scout_outreach_drafts (
        id, user_id, project_id, expert_id, subject, body, tone, status,
        rationale, ai_generated, updated_at_label, updated_at
      ) VALUES (
        ${d.id}, ${userId}, ${d.projectId}, ${d.expertId}, ${d.subject}, ${d.body},
        ${d.tone}, ${d.status}, ${d.rationale}, ${d.aiGenerated}, ${d.updatedAt}, NOW()
      )
      ON CONFLICT (user_id, id) DO UPDATE SET
        subject = EXCLUDED.subject,
        body = EXCLUDED.body,
        tone = EXCLUDED.tone,
        status = EXCLUDED.status,
        rationale = EXCLUDED.rationale,
        updated_at_label = EXCLUDED.updated_at_label,
        updated_at = NOW()
    `;
  }
}
