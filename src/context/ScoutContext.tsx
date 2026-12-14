"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_SETTINGS,
  DEFAULT_WORKFLOW_STEPS,
  SEED_EXPERTS,
  SEED_OUTREACH_DRAFTS,
  SEED_PROJECTS,
  SEED_RECENT_ACTIVITY,
  SEED_SHORTLIST,
} from "@/lib/seed-data";
import { DEFAULT_PROVIDERS_STATE, normalizeProviderModel } from "@/lib/ai-providers";
import {
  DISMISS_REASON_LABELS,
  evaluateExpertsForCriteria,
  scoreLabelFromNumber,
} from "@/lib/matching";
import { authClient } from "@/lib/auth/client";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import type {
  AIActivityItem,
  AIProviderId,
  AuthUser,
  BYOKCredentials,
  DismissReason,
  ExpertProfile,
  OutreachApprovalStatus,
  OutreachDraft,
  ProjectFeedbackEntry,
  ResearchCriteria,
  ResearchProject,
  ScoutSettings,
  ScreeningStatus,
  ShortlistEntry,
  ThemeMode,
  ToastMessage,
  UserAIProviderConfig,
  WorkspaceActivityEvent,
} from "@/types/scout";

const AUTH_SESSION_KEY = "scout-auth-user-v1";
const WORKSPACE_PREFIX = "scout-ai-workspace-v2:";
const THEME_STORAGE_KEY = "scout-theme";

interface PersistedWorkspaceState {
  projects: ResearchProject[];
  experts: ExpertProfile[];
  shortlist: ShortlistEntry[];
  outreachDrafts: OutreachDraft[];
  recentActivity: WorkspaceActivityEvent[];
  settings: ScoutSettings;
}

interface ScoutContextValue extends PersistedWorkspaceState {
  hydrated: boolean;
  user: AuthUser | null;
  authLoading: boolean;
  supabaseEnabled: boolean;
  neonEnabled: boolean;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;

  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;

  aiStatus: {
    available: boolean;
    provider: string;
    label: string;
    exaAvailable?: boolean;
    firecrawlAvailable?: boolean;
    neonAuthAvailable?: boolean;
    neonDatabaseAvailable?: boolean;
  };
  activeByok: BYOKCredentials | undefined;
  hasAiAccess: boolean;
  activeProviderLabel: string;
  setActiveProvider: (provider: AIProviderId) => void;
  updateProviderConfig: (
    provider: AIProviderId,
    patch: Partial<UserAIProviderConfig>
  ) => void;
  updateExpertEnrichment: (
    expertId: string,
    enrichedSummary: string,
    imageUrl?: string
  ) => void;

  commandOpen: boolean;
  setCommandOpen: React.Dispatch<React.SetStateAction<boolean>>;
  inspectedExpertId: string | null;
  setInspectedExpertId: (id: string | null) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;

  metrics: {
    activeProjects: number;
    expertsDiscovered: number;
    expertsShortlisted: number;
    outreachAwaitingApproval: number;
  };

  createProject: (input: {
    title: string;
    briefPrompt: string;
    description: string;
    criteria: ResearchCriteria;
    aiProviderUsed?: string;
  }) => ResearchProject;
  runLiveDiscoveryForProject: (projectId: string) => Promise<void>;
  updateProjectCriteria: (projectId: string, criteria: ResearchCriteria) => void;
  pauseWorkflow: (projectId: string) => void;
  resumeWorkflow: (projectId: string) => void;
  cancelResearch: (projectId: string) => void;
  retryFailedStep: (projectId: string) => void;
  simulateStepFailure: (projectId: string) => void;
  advanceWorkflowStep: (projectId: string) => void;
  resolveClarification: (
    projectId: string,
    optionId: string,
    customResponse?: string
  ) => void;

  toggleExpertFlag: (expertId: string) => void;
  challengeCriterionScore: (input: {
    expertId: string;
    projectId?: string;
    criterionName: string;
    status: "confirmed" | "challenged";
    adjustedScore?: number;
    note?: string;
    learnedRule?: string;
  }) => void;
  dismissExpertFromProject: (input: {
    projectId: string;
    expertId: string;
    reason: DismissReason;
    note?: string;
    learnedRule?: string;
  }) => void;
  restoreExpertToProject: (projectId: string, expertId: string) => void;
  rerunDiscoveryWithFeedback: (projectId: string) => Promise<void>;
  isShortlisted: (expertId: string, projectId?: string) => boolean;
  addToShortlist: (expertId: string, projectId?: string) => void;
  removeFromShortlist: (expertId: string, projectId?: string) => void;
  bulkAddToShortlist: (expertIds: string[], projectId?: string) => void;
  updateShortlistEntry: (
    entryId: string,
    patch: Partial<Pick<ShortlistEntry, "notes" | "screeningStatus" | "screeningQuestions">>
  ) => void;
  saveExpertScreeningQuestions: (
    expertId: string,
    questions: string[],
    projectId?: string
  ) => void;

  ensureOutreachDraft: (expertId: string, projectId?: string) => OutreachDraft | null;
  updateOutreachDraft: (
    draftId: string,
    patch: Partial<Pick<OutreachDraft, "subject" | "body" | "tone" | "status" | "rationale">>
  ) => void;
  approveOutreachDraft: (draftId: string) => void;

  updateSettings: (patch: Partial<ScoutSettings>) => void;
  resetTemplateWorkspace: () => void;
}

const ScoutContext = createContext<ScoutContextValue | null>(null);

function formatNowTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

function initialsFromName(name: string, email: string): string {
  const src = name.trim() || email.split("@")[0] || "U";
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

function getDefaultState(user?: AuthUser | null): PersistedWorkspaceState {
  const profile = user
    ? {
        ...DEFAULT_SETTINGS.profile,
        name: user.name,
        email: user.email,
        initials: user.initials,
      }
    : DEFAULT_SETTINGS.profile;

  return {
    projects: SEED_PROJECTS,
    experts: SEED_EXPERTS,
    shortlist: SEED_SHORTLIST,
    outreachDrafts: SEED_OUTREACH_DRAFTS,
    recentActivity: SEED_RECENT_ACTIVITY,
    settings: {
      ...DEFAULT_SETTINGS,
      profile,
      ai: {
        ...DEFAULT_SETTINGS.ai,
        providers: structuredClone(DEFAULT_PROVIDERS_STATE),
      },
    },
  };
}

function normalizeProvidersMap(
  incoming?: Partial<Record<AIProviderId, UserAIProviderConfig>>
): Record<AIProviderId, UserAIProviderConfig> {
  const base = structuredClone(DEFAULT_PROVIDERS_STATE);
  if (!incoming) return base;
  for (const id of ["gemini", "openai", "anthropic", "custom"] as const) {
    if (incoming[id]) {
      base[id] = {
        ...base[id],
        ...incoming[id],
        model: normalizeProviderModel(id, incoming[id]?.model),
      };
    }
  }
  return base;
}

function loadLocalUserWorkspace(user: AuthUser): PersistedWorkspaceState {
  const key = `${WORKSPACE_PREFIX}${user.email.toLowerCase()}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceState>;
      const fallback = getDefaultState(user);
      return {
        projects: parsed.projects?.length ? parsed.projects : fallback.projects,
        experts: parsed.experts?.length ? parsed.experts : fallback.experts,
        shortlist: parsed.shortlist ?? fallback.shortlist,
        outreachDrafts: parsed.outreachDrafts ?? fallback.outreachDrafts,
        recentActivity: parsed.recentActivity ?? fallback.recentActivity,
        settings: parsed.settings
          ? {
              ...fallback.settings,
              ...parsed.settings,
              profile: {
                ...fallback.settings.profile,
                ...(parsed.settings.profile ?? {}),
              },
              ai: {
                ...fallback.settings.ai,
                ...(parsed.settings.ai ?? {}),
                providers: normalizeProvidersMap(parsed.settings.ai?.providers),
              },
            }
          : fallback.settings,
      };
    }
  } catch {
    // Fallback
  }
  return getDefaultState(user);
}

export function ScoutProvider({ children }: { children: React.ReactNode }) {
  const supabaseEnabled = isSupabaseConfigured();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [state, setState] = useState<PersistedWorkspaceState>(() => getDefaultState(null));
  const [hydrated, setHydrated] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  const skipNextCloudSaveRef = useRef(false);
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");
  const [commandOpen, setCommandOpen] = useState(false);
  const [inspectedExpertId, setInspectedExpertId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [aiStatus, setAiStatus] = useState<{
    available: boolean;
    provider: string;
    label: string;
    exaAvailable?: boolean;
    firecrawlAvailable?: boolean;
    neonAuthAvailable?: boolean;
    neonDatabaseAvailable?: boolean;
  }>({
    available: false,
    provider: "none",
    label: "Checking AI status...",
  });

  const neonEnabled = Boolean(aiStatus.neonAuthAvailable && aiStatus.neonDatabaseAvailable);

  const hydrateWorkspaceForUser = useCallback(
    async (authUser: AuthUser, useNeonDb: boolean) => {
      if (useNeonDb) {
        try {
          const res = await fetch("/api/workspace");
          if (res.ok) {
            const data = await res.json();
            if (data?.workspace) {
              const ws = data.workspace as PersistedWorkspaceState;
              skipNextCloudSaveRef.current = true;
              setState({
                ...ws,
                settings: {
                  ...ws.settings,
                  ai: {
                    ...ws.settings.ai,
                    providers: normalizeProvidersMap(ws.settings?.ai?.providers),
                  },
                },
              });
              setCloudSynced(true);
              return;
            }
          }
        } catch {
          // Fall back to local cache if network fails transiently
        }
      }
      setState(loadLocalUserWorkspace(authUser));
    },
    []
  );

  // Hydrate auth + theme + workspace asynchronously
  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();

    const init = async () => {
      try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
        if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
          if (active) setThemeState(savedTheme);
        }

        const statusRes = await fetch("/api/ai/status").catch(() => null);
        const statusData = statusRes?.ok ? await statusRes.json().catch(() => null) : null;
        if (statusData && active) {
          setAiStatus(statusData);
        }

        const useNeonAuth = Boolean(statusData?.neonAuthAvailable);
        const useNeonDb = Boolean(statusData?.neonDatabaseAvailable);

        if (useNeonAuth) {
          const sessionRes = await authClient.getSession().catch(() => null);
          const neonUser = sessionRes?.data?.user;
          if (neonUser && active) {
            const email = neonUser.email || "";
            const name = neonUser.name || email.split("@")[0] || "Researcher";
            const authUser: AuthUser = {
              id: neonUser.id,
              email,
              name,
              initials: initialsFromName(name, email),
              avatarUrl: neonUser.image ?? undefined,
              provider: "neon_email",
            };
            setUser(authUser);
            await hydrateWorkspaceForUser(authUser, useNeonDb);
          }
        } else if (supabase) {
          const { data } = await supabase.auth.getUser();
          if (data.user && active) {
            const metaName =
              (data.user.user_metadata?.full_name as string | undefined) ||
              (data.user.user_metadata?.name as string | undefined) ||
              data.user.email?.split("@")[0] ||
              "Researcher";
            const email = data.user.email || "";
            const authUser: AuthUser = {
              id: data.user.id,
              email,
              name: metaName,
              initials: initialsFromName(metaName, email),
              avatarUrl: data.user.user_metadata?.avatar_url as string | undefined,
              provider:
                data.user.app_metadata?.provider === "google"
                  ? "supabase_google"
                  : "supabase_email",
            };
            setUser(authUser);
            setState(loadLocalUserWorkspace(authUser));
          }
        } else {
          const rawSession = localStorage.getItem(AUTH_SESSION_KEY);
          if (rawSession && active) {
            const parsedUser = JSON.parse(rawSession) as AuthUser;
            if (parsedUser?.email) {
              setUser(parsedUser);
              setState(loadLocalUserWorkspace(parsedUser));
            }
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        if (active) {
          setAuthLoading(false);
          setHydrated(true);
        }
      }
    };

    const timer = window.setTimeout(init, 0);

    const authSub = supabase?.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        const metaName =
          (session.user.user_metadata?.full_name as string | undefined) ||
          (session.user.user_metadata?.name as string | undefined) ||
          session.user.email?.split("@")[0] ||
          "Researcher";
        const email = session.user.email || "";
        const authUser: AuthUser = {
          id: session.user.id,
          email,
          name: metaName,
          initials: initialsFromName(metaName, email),
          avatarUrl: session.user.user_metadata?.avatar_url as string | undefined,
          provider:
            session.user.app_metadata?.provider === "google"
              ? "supabase_google"
              : "supabase_email",
        };
        setUser(authUser);
        setState(loadLocalUserWorkspace(authUser));
      } else {
        setUser(null);
      }
    });

    return () => {
      active = false;
      window.clearTimeout(timer);
      authSub?.data.subscription.unsubscribe();
    };
  }, [hydrateWorkspaceForUser]);

  // Persist per-user workspace state to localStorage + debounced Neon Postgres
  useEffect(() => {
    if (!hydrated || !user) return;
    try {
      const key = `${WORKSPACE_PREFIX}${user.email.toLowerCase()}`;
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }

    if (!neonEnabled || !cloudSynced) return;
    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }

    const syncTimer = window.setTimeout(() => {
      fetch("/api/workspace", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspace: state }),
      }).catch(() => {});
    }, 650);

    return () => window.clearTimeout(syncTimer);
  }, [state, hydrated, user, neonEnabled, cloudSynced]);

  // Apply theme to <html>
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      setResolvedTheme(dark ? "dark" : "light");
    };
    apply();
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
    const listener = () => {
      if (theme === "system") apply();
    };
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [theme]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCommandOpen(false);
        setInspectedExpertId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => dismissToast(id), 3800);
    },
    [dismissToast]
  );

  // Auth methods (Neon Auth primary -> Supabase fallback -> Local fallback)
  const signInWithGoogle = useCallback(async (): Promise<{ error?: string }> => {
    if (aiStatus.neonAuthAvailable) {
      try {
        await authClient.signIn.social({
          provider: "google",
          callbackURL: `${window.location.origin}/dashboard`,
        });
        return {};
      } catch (err) {
        return {
          error: err instanceof Error ? err.message : "Google sign-in via Neon Auth failed.",
        };
      }
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return {
        error:
          "Neither Neon Auth nor Supabase is configured yet. Check NEON_AUTH_BASE_URL or Supabase env variables.",
      };
    }
    const redirectTo = `${window.location.origin}/auth/callback`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) return { error: error.message };
    return {};
  }, [aiStatus.neonAuthAvailable]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<{ error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { error: "Please enter both email and password." };
      }

      if (aiStatus.neonAuthAvailable) {
        try {
          const res = await authClient.signIn.email({ email: cleanEmail, password });
          if (res?.error) {
            return { error: res.error.message || "Invalid email or password." };
          }
          const sessionRes = await authClient.getSession();
          const neonUser = sessionRes?.data?.user;
          if (neonUser) {
            const name = neonUser.name || cleanEmail.split("@")[0];
            const authUser: AuthUser = {
              id: neonUser.id,
              email: neonUser.email || cleanEmail,
              name,
              initials: initialsFromName(name, cleanEmail),
              avatarUrl: neonUser.image ?? undefined,
              provider: "neon_email",
            };
            setUser(authUser);
            await hydrateWorkspaceForUser(authUser, Boolean(aiStatus.neonDatabaseAvailable));
            pushToast({ title: `Signed in as ${name}`, variant: "success" });
          }
          return {};
        } catch (err) {
          return { error: err instanceof Error ? err.message : "Sign in failed." };
        }
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) return { error: error.message };
        return {};
      }

      // Local fallback
      const rawAccounts = localStorage.getItem("scout-local-accounts-v1");
      const accounts = rawAccounts
        ? (JSON.parse(rawAccounts) as Array<{
            id: string;
            name: string;
            email: string;
            password: string;
          }>)
        : [];
      const found = accounts.find((a) => a.email === cleanEmail);
      if (found && found.password !== password) {
        return { error: "Incorrect password for this local account." };
      }

      const name = found?.name || cleanEmail.split("@")[0].replace(/[._-]/g, " ");
      const formattedName = name.replace(/\b\w/g, (c) => c.toUpperCase());
      const authUser: AuthUser = {
        id: found?.id || `local-${cleanEmail}`,
        email: cleanEmail,
        name: formattedName,
        initials: initialsFromName(formattedName, cleanEmail),
        provider: "local",
      };

      if (!found) {
        localStorage.setItem(
          "scout-local-accounts-v1",
          JSON.stringify([
            ...accounts,
            { id: authUser.id, name: formattedName, email: cleanEmail, password },
          ])
        );
      }

      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(authUser));
      setUser(authUser);
      setState(loadLocalUserWorkspace(authUser));
      pushToast({ title: `Signed in as ${formattedName}`, variant: "success" });
      return {};
    },
    [aiStatus.neonAuthAvailable, aiStatus.neonDatabaseAvailable, hydrateWorkspaceForUser, pushToast]
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string): Promise<{ error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();
      if (!cleanName || !cleanEmail || password.length < 6) {
        return { error: "Provide your name, a valid email, and a password (6+ characters)." };
      }

      if (aiStatus.neonAuthAvailable) {
        try {
          const res = await authClient.signUp.email({
            name: cleanName,
            email: cleanEmail,
            password,
          });
          if (res?.error) {
            return { error: res.error.message || "Could not create account." };
          }
          const sessionRes = await authClient.getSession();
          const neonUser = sessionRes?.data?.user;
          if (neonUser) {
            const authUser: AuthUser = {
              id: neonUser.id,
              email: neonUser.email || cleanEmail,
              name: neonUser.name || cleanName,
              initials: initialsFromName(neonUser.name || cleanName, cleanEmail),
              avatarUrl: neonUser.image ?? undefined,
              provider: "neon_email",
            };
            setUser(authUser);
            await hydrateWorkspaceForUser(authUser, Boolean(aiStatus.neonDatabaseAvailable));
            pushToast({ title: "Neon workspace account created", variant: "success" });
          }
          return {};
        } catch (err) {
          return { error: err instanceof Error ? err.message : "Could not create account." };
        }
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: cleanName },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) return { error: error.message };
        return {};
      }

      const rawAccounts = localStorage.getItem("scout-local-accounts-v1");
      const accounts = rawAccounts
        ? (JSON.parse(rawAccounts) as Array<{
            id: string;
            name: string;
            email: string;
            password: string;
          }>)
        : [];
      if (accounts.some((a) => a.email === cleanEmail)) {
        return { error: "An account with this email already exists. Try signing in." };
      }

      const authUser: AuthUser = {
        id: `local-${Date.now()}`,
        email: cleanEmail,
        name: cleanName,
        initials: initialsFromName(cleanName, cleanEmail),
        provider: "local",
      };
      localStorage.setItem(
        "scout-local-accounts-v1",
        JSON.stringify([
          ...accounts,
          { id: authUser.id, name: cleanName, email: cleanEmail, password },
        ])
      );
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(authUser));
      setUser(authUser);
      setState(loadLocalUserWorkspace(authUser));
      pushToast({ title: "Workspace account created", variant: "success" });
      return {};
    },
    [aiStatus.neonAuthAvailable, aiStatus.neonDatabaseAvailable, hydrateWorkspaceForUser, pushToast]
  );

  const signOut = useCallback(async () => {
    if (aiStatus.neonAuthAvailable) {
      await authClient.signOut().catch(() => {});
    }
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    localStorage.removeItem(AUTH_SESSION_KEY);
    setUser(null);
    setCloudSynced(false);
    setInspectedExpertId(null);
    pushToast({ title: "Signed out" });
  }, [aiStatus.neonAuthAvailable, pushToast]);

  // Active BYOK derivation
  const activeByok = useMemo<BYOKCredentials | undefined>(() => {
    const isUsableConfig = (cfg?: UserAIProviderConfig) => {
      if (!cfg) return false;
      if (cfg.apiKey?.trim()) return true;
      return (
        cfg.provider === "custom" &&
        Boolean(cfg.baseUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(cfg.baseUrl))
      );
    };

    const activeId = state.settings.ai.activeProvider || "gemini";
    const cfg = state.settings.ai.providers?.[activeId];
    if (isUsableConfig(cfg) && cfg) {
      return {
        provider: cfg.provider,
        apiKey: cfg.apiKey.trim(),
        model: normalizeProviderModel(cfg.provider, cfg.model),
        baseUrl: cfg.baseUrl,
      };
    }
    const firstConfigured = Object.values(state.settings.ai.providers || {}).find(isUsableConfig);
    if (firstConfigured) {
      return {
        provider: firstConfigured.provider,
        apiKey: firstConfigured.apiKey.trim(),
        model: normalizeProviderModel(firstConfigured.provider, firstConfigured.model),
        baseUrl: firstConfigured.baseUrl,
      };
    }
    return undefined;
  }, [state.settings.ai]);

  const hasAiAccess = Boolean(activeByok || aiStatus.available);

  const activeProviderLabel = useMemo(() => {
    if (activeByok) {
      const name =
        activeByok.provider === "gemini"
          ? "Gemini"
          : activeByok.provider === "openai"
            ? "ChatGPT"
            : activeByok.provider === "anthropic"
              ? "Claude"
              : "Custom AI";
      return `${name} · ${activeByok.model}`;
    }
    if (aiStatus.available && aiStatus.exaAvailable) {
      return `Exa + ${aiStatus.label}`;
    }
    if (aiStatus.available) return aiStatus.label;
    if (aiStatus.exaAvailable) return "Exa Search Active";
    return "AI not configured";
  }, [activeByok, aiStatus]);

  const setActiveProvider = useCallback((provider: AIProviderId) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ai: { ...prev.settings.ai, activeProvider: provider },
      },
    }));
  }, []);

  const updateProviderConfig = useCallback(
    (provider: AIProviderId, patch: Partial<UserAIProviderConfig>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ai: {
            ...prev.settings.ai,
            providers: {
              ...prev.settings.ai.providers,
              [provider]: {
                ...prev.settings.ai.providers[provider],
                ...patch,
                provider,
              },
            },
          },
        },
      }));
    },
    []
  );

  const setTheme = useCallback((next: ThemeMode) => setThemeState(next), []);
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      if (prev === "system") return resolvedTheme === "dark" ? "light" : "dark";
      return prev === "dark" ? "light" : "dark";
    });
  }, [resolvedTheme]);

  const metrics = useMemo(() => {
    const activeProjects = state.projects.filter(
      (p) => p.status !== "cancelled"
    ).length;
    const expertsDiscovered = state.experts.length;
    const expertsShortlisted = state.shortlist.length;
    const pendingDrafts = state.outreachDrafts.filter((d) => d.status !== "approved").length;

    return {
      activeProjects,
      expertsDiscovered,
      expertsShortlisted,
      outreachAwaitingApproval: pendingDrafts,
    };
  }, [state.projects, state.experts.length, state.shortlist.length, state.outreachDrafts]);

  const createProject = useCallback(
    (input: {
      title: string;
      briefPrompt: string;
      description: string;
      criteria: ResearchCriteria;
      aiProviderUsed?: string;
    }) => {
      const id = `proj-${Date.now()}`;

      const newProject: ResearchProject = {
        id,
        title: input.title,
        briefPrompt: input.briefPrompt,
        description: input.description,
        status: "running",
        progress: 18,
        discoveredCount: 0,
        shortlistedCount: 0,
        updatedAt: "Just now",
        createdAt: new Date().toISOString(),
        criteria: {
          ...input.criteria,
          lastReviewedAt: new Date().toISOString(),
        },
        aiProviderUsed: input.aiProviderUsed || activeProviderLabel,
        workflowSteps: DEFAULT_WORKFLOW_STEPS.map((s, idx) => ({
          ...s,
          status: idx === 0 ? "completed" : idx === 1 ? "in_progress" : "pending",
          detail:
            idx === 0
              ? "Structured brief confirmed by consultant"
              : idx === 1
                ? `Preparing live search using ${activeProviderLabel}...`
                : undefined,
        })),
        activityLog: [
          {
            id: `act-${Date.now()}-1`,
            timestamp: formatNowTime(),
            stepNumber: "01",
            message: "Research brief confirmed and locked.",
            detail: `Geography: ${input.criteria.geography} · ${input.criteria.industries.join(", ")}`,
            kind: "approval",
          },
          {
            id: `act-${Date.now()}-2`,
            timestamp: formatNowTime(),
            stepNumber: "02",
            message: `Executing expert discovery via ${activeProviderLabel}...`,
            detail: input.criteria.targetProfiles.slice(0, 3).join(", "),
            kind: "info",
          },
        ],
        expertIds: [],
        findingsSummary: [],
      };

      setState((prev) => ({
        ...prev,
        projects: [newProject, ...prev.projects],
        recentActivity: [
          {
            id: `ev-${Date.now()}`,
            projectId: id,
            projectTitle: input.title,
            type: "brief_completed",
            title: "New research project started",
            description: `Confirmed brief and launched discovery workflow for ${input.title}.`,
            timestamp: "Just now",
          },
          ...prev.recentActivity,
        ],
      }));

      pushToast({
        title: "Research workflow launched",
        description: `Scout is discovering and evaluating experts for "${input.title}".`,
        variant: "success",
      });

      return newProject;
    },
    [activeProviderLabel, pushToast]
  );

  const runLiveDiscoveryForProject = useCallback(
    async (projectId: string) => {
      const target = state.projects.find((p) => p.id === projectId);
      if (!target || target.expertIds.length > 0) return;

      try {
        const res = await fetch("/api/ai/discover-experts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectId: target.id,
            title: target.title,
            criteria: {
              objective: target.criteria.objective,
              geography: target.criteria.geography,
              industries: target.criteria.industries,
              targetProfiles: target.criteria.targetProfiles,
              experienceRequirements: target.criteria.experienceRequirements,
              minYearsExperience: target.criteria.minYearsExperience,
              exclusionCriteria: target.criteria.exclusionCriteria,
              researchQuestions: target.criteria.researchQuestions,
            },
            count: 6,
            learnedConstraints: target.learnedConstraints,
            byok: activeByok,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Discovery API returned an error.");
        }

        const generatedExperts: ExpertProfile[] = data.experts.map(
          (
            raw: {
              name: string;
              title: string;
              company: string;
              previousCompany?: string;
              location: string;
              country: string;
              yearsExperience: number;
              industries: string[];
              skills: string[];
              matchScore: number;
              oneLineSummary: string;
              bio: string;
              careerHistory: ExpertProfile["careerHistory"];
              recommendation: string;
              uncertaintyNote: string;
              criteriaBreakdown: ExpertProfile["whyMatch"]["criteriaBreakdown"];
              researchRelevance: string;
              informationGaps: string[];
              defaultScreeningQuestions: string[];
              imageUrl?: string;
              sourceUrl?: string;
              sourceProvider?: "exa" | "firecrawl";
            },
            idx: number
          ) => ({
            id: `exp-${projectId}-${idx}-${Date.now()}`,
            name: raw.name,
            title: raw.title,
            company: raw.company,
            previousCompany: raw.previousCompany,
            location: raw.location,
            country: raw.country,
            yearsExperience: raw.yearsExperience,
            industries: raw.industries,
            skills: raw.skills,
            matchScore: raw.matchScore,
            matchLabel: scoreLabelFromNumber(raw.matchScore),
            oneLineSummary: raw.oneLineSummary,
            bio: raw.bio,
            careerHistory: raw.careerHistory,
            whyMatch: {
              recommendation: raw.recommendation,
              uncertaintyNote: raw.uncertaintyNote,
              criteriaBreakdown: raw.criteriaBreakdown,
            },
            researchRelevance: raw.researchRelevance,
            informationGaps: raw.informationGaps,
            defaultScreeningQuestions: raw.defaultScreeningQuestions,
            projectIds: [projectId],
            generatedByAI: data.mode === "live_ai",
            imageUrl: raw.imageUrl,
            sourceUrl: raw.sourceUrl,
            sourceProvider: raw.sourceProvider,
          })
        );

        const newIds = generatedExperts.map((e) => e.id);
        const hasClarification = Boolean(
          data.clarification && state.settings.ai.askClarificationOnAmbiguity
        );

        setState((prev) => ({
          ...prev,
          experts: [...generatedExperts, ...prev.experts],
          projects: prev.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              status: hasClarification ? "needs_attention" : "completed",
              progress: hasClarification ? 72 : 100,
              discoveredCount: generatedExperts.length,
              expertIds: newIds,
              findingsSummary: data.findingsSummary,
              aiProviderUsed: data.modelLabel,
              clarification: hasClarification
                ? {
                    id: `clar-${Date.now()}`,
                    prompt: data.clarification.prompt,
                    context: data.clarification.context,
                    options: data.clarification.options,
                    resolved: false,
                  }
                : undefined,
              workflowSteps: p.workflowSteps.map((step, i) => {
                if (i <= 2) {
                  return {
                    ...step,
                    status: "completed" as const,
                    detail:
                      i === 2
                        ? `${generatedExperts.length} profiles evaluated (${data.modelLabel})`
                        : "Completed",
                  };
                }
                if (i === 3) {
                  return {
                    ...step,
                    status: hasClarification ? ("needs_attention" as const) : ("completed" as const),
                    detail: hasClarification
                      ? "Awaiting human clarification on brief trade-off"
                      : "Completed",
                  };
                }
                return {
                  ...step,
                  status: hasClarification ? ("pending" as const) : ("completed" as const),
                  detail: hasClarification ? "Queued after clarification" : "Completed",
                };
              }),
              activityLog: [
                ...p.activityLog,
                {
                  id: `act-${Date.now()}-disc`,
                  timestamp: formatNowTime(),
                  stepNumber: "03",
                  message: `Discovered and structured ${generatedExperts.length} candidate profiles.`,
                  detail: `Engine: ${data.modelLabel}`,
                  kind: "discovery",
                },
                ...(hasClarification
                  ? [
                      {
                        id: `act-${Date.now()}-clar`,
                        timestamp: formatNowTime(),
                        stepNumber: "04",
                        message: "Ambiguity detected — requesting human decision before final ranking.",
                        detail: data.clarification.prompt,
                        kind: "warning" as const,
                      },
                    ]
                  : [
                      {
                        id: `act-${Date.now()}-done`,
                        timestamp: formatNowTime(),
                        stepNumber: "06",
                        message: "Evaluation complete. Candidates ready for review.",
                        kind: "approval" as const,
                      },
                    ]),
              ],
            };
          }),
          recentActivity: [
            {
              id: `ev-${Date.now()}`,
              projectId,
              projectTitle: target.title,
              type: "experts_discovered",
              title: `${generatedExperts.length} experts evaluated`,
              description: `Generated structured candidates and match explanations via ${data.modelLabel}.`,
              timestamp: "Just now",
            },
            ...prev.recentActivity,
          ],
        }));
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Live discovery failed.";
        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  status: "needs_attention",
                  workflowSteps: p.workflowSteps.map((s, idx) =>
                    idx === 2 ? { ...s, status: "failed" as const, detail: msg } : s
                  ),
                  activityLog: [
                    ...p.activityLog,
                    {
                      id: `act-${Date.now()}-err`,
                      timestamp: formatNowTime(),
                      stepNumber: "03",
                      message: `Discovery error: ${msg}`,
                      detail:
                        "Check your API key in Settings -> AI Providers, then click Retry failed task.",
                      kind: "error",
                    },
                  ],
                }
              : p
          ),
        }));
        pushToast({
          title: "AI discovery failed",
          description: msg,
          variant: "error",
        });
      }
    },
    [state.projects, activeByok, state.settings.ai.askClarificationOnAmbiguity, pushToast]
  );

  const updateProjectCriteria = useCallback(
    (projectId: string, criteria: ResearchCriteria) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const act: AIActivityItem = {
            id: `act-${Date.now()}`,
            timestamp: formatNowTime(),
            stepNumber: "02",
            message: "Research criteria updated by human reviewer.",
            detail: `${criteria.industries.join(", ")} · ${criteria.geography} · ${criteria.minYearsExperience}+ yrs`,
            kind: "approval",
          };
          return {
            ...p,
            criteria: { ...criteria, lastReviewedAt: new Date().toISOString() },
            updatedAt: "Just now",
            activityLog: [...p.activityLog, act],
          };
        }),
        recentActivity: [
          {
            id: `ev-${Date.now()}`,
            projectId,
            type: "criteria_updated",
            title: "Research criteria updated",
            description: `Updated target industries, geography (${criteria.geography}), or experience filters.`,
            timestamp: "Just now",
          },
          ...prev.recentActivity,
        ],
      }));
      pushToast({
        title: "Criteria updated",
        description: "Match evaluations reflect your revised criteria.",
        variant: "success",
      });
    },
    [pushToast]
  );

  const advanceWorkflowStep = useCallback((projectId: string) => {
    setState((prev) => {
      const target = prev.projects.find((p) => p.id === projectId);
      if (
        !target ||
        target.status === "paused" ||
        target.status === "cancelled" ||
        target.status === "completed" ||
        target.expertIds.length === 0
      ) {
        return prev;
      }

      const steps = [...target.workflowSteps];
      const activeIdx = steps.findIndex((s) => s.status === "in_progress");
      const hasNeedsAttention = steps.some((s) => s.status === "needs_attention");
      const hasFailed = steps.some((s) => s.status === "failed");
      if (hasNeedsAttention || hasFailed) return prev;

      if (activeIdx === -1) {
        const firstPending = steps.findIndex((s) => s.status === "pending");
        if (firstPending === -1) return prev;
        steps[firstPending] = { ...steps[firstPending], status: "in_progress" };
        return {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId ? { ...p, workflowSteps: steps } : p
          ),
        };
      }

      steps[activeIdx] = {
        ...steps[activeIdx],
        status: "completed",
        detail: steps[activeIdx].detail || "Completed cleanly",
      };

      const nextIdx = activeIdx + 1;
      if (nextIdx < steps.length) {
        steps[nextIdx] = { ...steps[nextIdx], status: "in_progress" };
        const progress = Math.min(95, Math.round(((nextIdx + 0.5) / steps.length) * 100));
        return {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? { ...p, status: "running", progress, updatedAt: "Just now", workflowSteps: steps }
              : p
          ),
        };
      }

      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                status: "completed",
                progress: 100,
                updatedAt: "Just now",
                workflowSteps: steps,
                activityLog: [
                  ...p.activityLog,
                  {
                    id: `act-${Date.now()}-done`,
                    timestamp: formatNowTime(),
                    stepNumber: "06",
                    message: "Research workflow complete. Experts ready for human review.",
                    kind: "approval",
                  },
                ],
              }
            : p
        ),
      };
    });
  }, []);

  const pauseWorkflow = useCallback(
    (projectId: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                status: "paused",
                updatedAt: "Just now",
                activityLog: [
                  ...p.activityLog,
                  {
                    id: `act-${Date.now()}`,
                    timestamp: formatNowTime(),
                    stepNumber: "—",
                    message: "Workflow paused by user.",
                    kind: "info",
                  },
                ],
              }
            : p
        ),
      }));
      pushToast({ title: "Workflow paused" });
    },
    [pushToast]
  );

  const resumeWorkflow = useCallback(
    (projectId: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const hasClar = p.workflowSteps.some((s) => s.status === "needs_attention");
          return {
            ...p,
            status: hasClar ? "needs_attention" : "running",
            updatedAt: "Just now",
            activityLog: [
              ...p.activityLog,
              {
                id: `act-${Date.now()}`,
                timestamp: formatNowTime(),
                stepNumber: "—",
                message: "Workflow resumed.",
                kind: "info",
              },
            ],
          };
        }),
      }));
      pushToast({ title: "Workflow resumed", variant: "success" });
    },
    [pushToast]
  );

  const cancelResearch = useCallback(
    (projectId: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                status: "cancelled",
                updatedAt: "Just now",
                activityLog: [
                  ...p.activityLog,
                  {
                    id: `act-${Date.now()}`,
                    timestamp: formatNowTime(),
                    stepNumber: "—",
                    message: "Research workflow cancelled by user.",
                    kind: "warning",
                  },
                ],
              }
            : p
        ),
      }));
      pushToast({ title: "Research cancelled", variant: "warning" });
    },
    [pushToast]
  );

  const simulateStepFailure = useCallback(
    (projectId: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const idx = p.workflowSteps.findIndex(
            (s) =>
              s.status === "in_progress" || s.status === "needs_attention" || s.status === "pending"
          );
          const targetIdx = idx === -1 ? 3 : idx;
          const steps = p.workflowSteps.map((s, i) =>
            i === targetIdx
              ? { ...s, status: "failed" as const, detail: "Source index timeout — ready to retry" }
              : s
          );
          return {
            ...p,
            status: "needs_attention",
            updatedAt: "Just now",
            workflowSteps: steps,
            activityLog: [
              ...p.activityLog,
              {
                id: `act-${Date.now()}`,
                timestamp: formatNowTime(),
                stepNumber: steps[targetIdx].number,
                message: `Task "${steps[targetIdx].title}" interrupted by transient timeout.`,
                detail: "Human retry available without losing completed steps.",
                kind: "error",
              },
            ],
          };
        }),
      }));
      pushToast({
        title: "Step failed (simulated)",
        description: "Click Retry failed task to recover cleanly.",
        variant: "error",
      });
    },
    [pushToast]
  );

  const retryFailedStep = useCallback(
    (projectId: string) => {
      const target = state.projects.find((p) => p.id === projectId);
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const steps = p.workflowSteps.map((s) =>
            s.status === "failed"
              ? { ...s, status: "in_progress" as const, detail: "Retrying task..." }
              : s
          );
          return {
            ...p,
            status: "running",
            updatedAt: "Just now",
            workflowSteps: steps,
            activityLog: [
              ...p.activityLog,
              {
                id: `act-${Date.now()}`,
                timestamp: formatNowTime(),
                stepNumber: "—",
                message: "Retrying interrupted step with preserved state...",
                kind: "info",
              },
            ],
          };
        }),
      }));
      if (target && target.expertIds.length === 0) {
        void runLiveDiscoveryForProject(projectId);
      }
      pushToast({ title: "Retrying failed task", variant: "success" });
    },
    [state.projects, runLiveDiscoveryForProject, pushToast]
  );

  const resolveClarification = useCallback(
    (projectId: string, optionId: string, customResponse?: string) => {
      setState((prev) => {
        const proj = prev.projects.find((p) => p.id === projectId);
        if (!proj || !proj.clarification) return prev;
        const chosen = proj.clarification.options.find((o) => o.id === optionId);
        const label = customResponse?.trim() || chosen?.label || optionId;

        const updatedSteps = proj.workflowSteps.map((s) =>
          s.status === "needs_attention"
            ? { ...s, status: "completed" as const, detail: `Guided by human choice: ${label}` }
            : s
        );

        const nextPendingIdx = updatedSteps.findIndex((s) => s.status === "pending");
        if (nextPendingIdx !== -1) {
          updatedSteps[nextPendingIdx] = {
            ...updatedSteps[nextPendingIdx],
            status: "in_progress",
            detail: "Applying human guidance to ranking weights...",
          };
        }

        const updatedExperts =
          projectId === "proj-nigeria-banking" &&
          (optionId === "strict_inclusion" || optionId === "broad_digital" || optionId === "balanced")
            ? evaluateExpertsForCriteria(prev.experts, proj.criteria, {
                strictness: prev.settings.ai.matchingStrictness,
                inclusionPreference: optionId as "balanced" | "strict_inclusion" | "broad_digital",
              })
            : prev.experts;

        return {
          ...prev,
          experts: updatedExperts,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  status: "running",
                  progress: 84,
                  updatedAt: "Just now",
                  workflowSteps: updatedSteps,
                  clarification: p.clarification
                    ? {
                        ...p.clarification,
                        resolved: true,
                        selectedOptionId: optionId,
                        customResponse,
                      }
                    : undefined,
                  activityLog: [
                    ...p.activityLog,
                    {
                      id: `act-${Date.now()}`,
                      timestamp: formatNowTime(),
                      stepNumber: "04",
                      message: `Clarification confirmed: "${label}"`,
                      detail: "Re-scoring candidate pool and advancing to final ranking.",
                      kind: "approval",
                    },
                  ],
                }
              : p
          ),
          recentActivity: [
            {
              id: `ev-${Date.now()}`,
              projectId,
              projectTitle: proj.title,
              type: "clarification_resolved",
              title: "Clarification resolved",
              description: `Confirmed direction: ${label}`,
              timestamp: "Just now",
            },
            ...prev.recentActivity,
          ],
        };
      });
      pushToast({ title: "Clarification saved", variant: "success" });
    },
    [pushToast]
  );

  const toggleExpertFlag = useCallback(
    (expertId: string) => {
      setState((prev) => ({
        ...prev,
        experts: prev.experts.map((e) =>
          e.id === expertId ? { ...e, flaggedForReview: !e.flaggedForReview } : e
        ),
      }));
      pushToast({ title: "Review flag updated" });
    },
    [pushToast]
  );

  const challengeCriterionScore = useCallback(
    (input: {
      expertId: string;
      projectId?: string;
      criterionName: string;
      status: "confirmed" | "challenged";
      adjustedScore?: number;
      note?: string;
      learnedRule?: string;
    }) => {
      const nowIso = new Date().toISOString();
      const trimmedRule = input.learnedRule?.trim();

      setState((prev) => {
        const targetExpert = prev.experts.find((e) => e.id === input.expertId);
        if (!targetExpert) return prev;

        const targetProjectId = input.projectId || targetExpert.projectIds[0];
        const targetProject = prev.projects.find((p) => p.id === targetProjectId);

        const nextExperts = prev.experts.map((e) => {
          if (e.id !== input.expertId) return e;
          const updatedBreakdown = e.whyMatch.criteriaBreakdown.map((item) => {
            if (item.criterion !== input.criterionName) return item;
            return {
              ...item,
              userOverride: {
                status: input.status,
                adjustedScore: input.adjustedScore,
                note: input.note?.trim() || undefined,
                updatedAt: nowIso,
              },
            };
          });

          const candidateWithOverride: ExpertProfile = {
            ...e,
            whyMatch: {
              ...e.whyMatch,
              criteriaBreakdown: updatedBreakdown,
            },
          };

          if (targetProject) {
            return evaluateExpertsForCriteria([candidateWithOverride], targetProject.criteria, {
              learnedConstraints: trimmedRule
                ? Array.from(new Set([...(targetProject.learnedConstraints ?? []), trimmedRule]))
                : targetProject.learnedConstraints,
            })[0];
          }
          return candidateWithOverride;
        });

        const nextProjects = prev.projects.map((p) => {
          if (p.id !== targetProjectId) return p;
          const updatedConstraints = trimmedRule
            ? Array.from(new Set([...(p.learnedConstraints ?? []), trimmedRule]))
            : p.learnedConstraints;
          const updatedExclusions = trimmedRule
            ? Array.from(new Set([...p.criteria.exclusionCriteria, trimmedRule]))
            : p.criteria.exclusionCriteria;

          const feedbackItem: ProjectFeedbackEntry = {
            id: `fb-${Date.now()}`,
            expertId: input.expertId,
            expertName: targetExpert.name,
            kind: "criterion_challenged",
            criterion: input.criterionName,
            note:
              input.note?.trim() ||
              `${input.status === "challenged" ? "Challenged" : "Confirmed"} "${input.criterionName}"${
                input.adjustedScore !== undefined ? ` (${input.adjustedScore} pts)` : ""
              }.`,
            learnedRule: trimmedRule || undefined,
            createdAt: "Just now",
          };

          return {
            ...p,
            updatedAt: "Just now",
            learnedConstraints: updatedConstraints,
            criteria: {
              ...p.criteria,
              exclusionCriteria: updatedExclusions,
            },
            feedbackLog: [feedbackItem, ...(p.feedbackLog ?? [])],
            activityLog: [
              ...p.activityLog,
              {
                id: `act-${Date.now()}`,
                timestamp: formatNowTime(),
                stepNumber: "05",
                message: `${
                  input.status === "challenged" ? "Reviewer challenged" : "Reviewer confirmed"
                } ${targetExpert.name}'s "${input.criterionName}" score.`,
                detail: trimmedRule
                  ? `Learned project rule: "${trimmedRule}"`
                  : input.note?.trim() || undefined,
                kind: input.status === "challenged" ? ("warning" as const) : ("approval" as const),
              },
            ],
          };
        });

        return {
          ...prev,
          experts: nextExperts,
          projects: nextProjects,
        };
      });

      pushToast({
        title:
          input.status === "challenged"
            ? "Score override & correction saved"
            : "Criterion confirmed",
        description: trimmedRule
          ? `Added project rule: "${trimmedRule}"`
          : "Match score updated immediately from criterion weights.",
        variant: "success",
      });
    },
    [pushToast]
  );

  const dismissExpertFromProject = useCallback(
    (input: {
      projectId: string;
      expertId: string;
      reason: DismissReason;
      note?: string;
      learnedRule?: string;
    }) => {
      const reasonLabel = DISMISS_REASON_LABELS[input.reason];
      const cleanedRule =
        input.learnedRule?.trim() ||
        (input.note?.trim() ? `Avoid: ${input.note.trim()}` : `Avoid: ${reasonLabel}`);

      setState((prev) => {
        const expert = prev.experts.find((e) => e.id === input.expertId);
        const project = prev.projects.find((p) => p.id === input.projectId);
        if (!expert || !project) return prev;

        const alreadyDismissed = (project.dismissedExpertIds ?? []).includes(input.expertId);
        const nextDismissed = alreadyDismissed
          ? project.dismissedExpertIds ?? []
          : [...(project.dismissedExpertIds ?? []), input.expertId];

        const nextConstraints = Array.from(
          new Set([...(project.learnedConstraints ?? []), cleanedRule])
        );
        const nextExclusions = Array.from(
          new Set([...project.criteria.exclusionCriteria, cleanedRule])
        );

        const nextShortlist = prev.shortlist.filter(
          (s) => !(s.projectId === input.projectId && s.expertId === input.expertId)
        );
        const removedShortlistCount = prev.shortlist.length - nextShortlist.length;

        const feedbackItem: ProjectFeedbackEntry = {
          id: `fb-${Date.now()}`,
          expertId: input.expertId,
          expertName: expert.name,
          kind: "dismissed",
          reason: input.reason,
          note: input.note?.trim() || reasonLabel,
          learnedRule: cleanedRule,
          createdAt: "Just now",
        };

        return {
          ...prev,
          shortlist: nextShortlist,
          projects: prev.projects.map((p) =>
            p.id !== input.projectId
              ? p
              : {
                  ...p,
                  updatedAt: "Just now",
                  shortlistedCount: Math.max(0, p.shortlistedCount - removedShortlistCount),
                  dismissedExpertIds: nextDismissed,
                  learnedConstraints: nextConstraints,
                  criteria: {
                    ...p.criteria,
                    exclusionCriteria: nextExclusions,
                  },
                  feedbackLog: [feedbackItem, ...(p.feedbackLog ?? [])],
                  activityLog: [
                    ...p.activityLog,
                    {
                      id: `act-${Date.now()}`,
                      timestamp: formatNowTime(),
                      stepNumber: "05",
                      message: `Marked ${expert.name} as not relevant (${reasonLabel}).`,
                      detail: `Learned constraint for this project: "${cleanedRule}". Remaining experts re-ranked.`,
                      kind: "warning",
                    },
                  ],
                }
          ),
        };
      });

      pushToast({
        title: "Marked not relevant",
        description: `Learned rule applied to this project: "${cleanedRule}"`,
        variant: "warning",
      });
    },
    [pushToast]
  );

  const restoreExpertToProject = useCallback(
    (projectId: string, expertId: string) => {
      setState((prev) => {
        const expert = prev.experts.find((e) => e.id === expertId);
        if (!expert) return prev;
        return {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id !== projectId
              ? p
              : {
                  ...p,
                  updatedAt: "Just now",
                  dismissedExpertIds: (p.dismissedExpertIds ?? []).filter((id) => id !== expertId),
                  feedbackLog: [
                    {
                      id: `fb-${Date.now()}`,
                      expertId,
                      expertName: expert.name,
                      kind: "restored",
                      note: "Restored to active project candidates.",
                      createdAt: "Just now",
                    },
                    ...(p.feedbackLog ?? []),
                  ],
                  activityLog: [
                    ...p.activityLog,
                    {
                      id: `act-${Date.now()}`,
                      timestamp: formatNowTime(),
                      stepNumber: "05",
                      message: `Restored ${expert.name} to active evaluation pool.`,
                      kind: "info",
                    },
                  ],
                }
          ),
        };
      });
      pushToast({ title: "Candidate restored", variant: "success" });
    },
    [pushToast]
  );

  const rerunDiscoveryWithFeedback = useCallback(
    async (projectId: string) => {
      const target = state.projects.find((p) => p.id === projectId);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id !== projectId
            ? p
            : {
                ...p,
                status: "running",
                progress: 45,
                updatedAt: "Just now",
                activityLog: [
                  ...p.activityLog,
                  {
                    id: `act-${Date.now()}-rerun`,
                    timestamp: formatNowTime(),
                    stepNumber: "03",
                    message: `Re-running discovery with ${p.learnedConstraints?.length ?? 0} human feedback rules...`,
                    detail: p.learnedConstraints?.slice(0, 3).join(" · "),
                    kind: "discovery",
                  },
                ],
              }
        ),
      }));

      try {
        const res = await fetch("/api/ai/discover-experts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectId: target.id,
            title: target.title,
            criteria: {
              objective: target.criteria.objective,
              geography: target.criteria.geography,
              industries: target.criteria.industries,
              targetProfiles: target.criteria.targetProfiles,
              experienceRequirements: target.criteria.experienceRequirements,
              minYearsExperience: target.criteria.minYearsExperience,
              exclusionCriteria: target.criteria.exclusionCriteria,
              researchQuestions: target.criteria.researchQuestions,
            },
            count: 5,
            learnedConstraints: target.learnedConstraints,
            byok: activeByok,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Discovery re-run failed.");
        }

        const existingNames = new Set(
          state.experts
            .filter((e) => target.expertIds.includes(e.id))
            .map((e) => e.name.toLowerCase())
        );

        const freshExperts: ExpertProfile[] = data.experts
          .filter((raw: { name: string }) => !existingNames.has(raw.name.toLowerCase()))
          .map(
            (
              raw: {
                name: string;
                title: string;
                company: string;
                previousCompany?: string;
                location: string;
                country: string;
                yearsExperience: number;
                industries: string[];
                skills: string[];
                matchScore: number;
                oneLineSummary: string;
                bio: string;
                careerHistory: ExpertProfile["careerHistory"];
                recommendation: string;
                uncertaintyNote: string;
                criteriaBreakdown: ExpertProfile["whyMatch"]["criteriaBreakdown"];
                researchRelevance: string;
                informationGaps: string[];
                defaultScreeningQuestions: string[];
                imageUrl?: string;
                sourceUrl?: string;
                sourceProvider?: "exa" | "firecrawl";
              },
              idx: number
            ) => ({
              id: `exp-${projectId}-r-${idx}-${Date.now()}`,
              name: raw.name,
              title: raw.title,
              company: raw.company,
              previousCompany: raw.previousCompany,
              location: raw.location,
              country: raw.country,
              yearsExperience: raw.yearsExperience,
              industries: raw.industries,
              skills: raw.skills,
              matchScore: raw.matchScore,
              matchLabel: scoreLabelFromNumber(raw.matchScore),
              oneLineSummary: raw.oneLineSummary,
              bio: raw.bio,
              careerHistory: raw.careerHistory,
              whyMatch: {
                recommendation: raw.recommendation,
                uncertaintyNote: raw.uncertaintyNote,
                criteriaBreakdown: raw.criteriaBreakdown,
              },
              researchRelevance: raw.researchRelevance,
              informationGaps: raw.informationGaps,
              defaultScreeningQuestions: raw.defaultScreeningQuestions,
              projectIds: [projectId],
              generatedByAI: data.mode === "live_ai",
              imageUrl: raw.imageUrl,
              sourceUrl: raw.sourceUrl,
              sourceProvider: raw.sourceProvider,
            })
          );

        setState((prev) => ({
          ...prev,
          experts: [...freshExperts, ...prev.experts],
          projects: prev.projects.map((p) => {
            if (p.id !== projectId) return p;
            const mergedIds = [...freshExperts.map((e) => e.id), ...p.expertIds];
            return {
              ...p,
              status: "completed",
              progress: 100,
              updatedAt: "Just now",
              discoveredCount: mergedIds.length,
              expertIds: mergedIds,
              findingsSummary: data.findingsSummary?.length ? data.findingsSummary : p.findingsSummary,
              aiProviderUsed: data.modelLabel,
              workflowSteps: p.workflowSteps.map((s) => ({
                ...s,
                status: "completed" as const,
                detail: "Refined with project feedback",
              })),
              activityLog: [
                ...p.activityLog,
                {
                  id: `act-${Date.now()}-refreshed`,
                  timestamp: formatNowTime(),
                  stepNumber: "06",
                  message: `Added ${freshExperts.length} refined candidates using learned exclusions.`,
                  detail: data.modelLabel,
                  kind: "approval",
                },
              ],
            };
          }),
        }));

        pushToast({
          title: `Discovered ${freshExperts.length} refined candidates`,
          description: "Exclusions & criterion corrections were applied.",
          variant: "success",
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to re-run discovery.";
        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId ? { ...p, status: "completed", progress: 100 } : p
          ),
        }));
        pushToast({ title: "Feedback re-run failed", description: msg, variant: "error" });
      }
    },
    [state.projects, state.experts, activeByok, pushToast]
  );

  const updateExpertEnrichment = useCallback(
    (expertId: string, enrichedSummary: string, imageUrl?: string) => {
      setState((prev) => ({
        ...prev,
        experts: prev.experts.map((e) =>
          e.id === expertId
            ? {
                ...e,
                enrichedSummary,
                imageUrl: imageUrl || e.imageUrl,
                sourceProvider: "firecrawl" as const,
              }
            : e
        ),
      }));
      pushToast({
        title: "Profile enriched via Firecrawl",
        variant: "success",
      });
    },
    [pushToast]
  );

  const isShortlisted = useCallback(
    (expertId: string, projectId?: string) =>
      state.shortlist.some(
        (s) => s.expertId === expertId && (!projectId || s.projectId === projectId)
      ),
    [state.shortlist]
  );

  const addToShortlist = useCallback(
    (expertId: string, projectId = "proj-nigeria-banking") => {
      const expert = state.experts.find((e) => e.id === expertId);
      if (!expert) return;
      if (state.shortlist.some((s) => s.expertId === expertId && s.projectId === projectId)) return;

      const entry: ShortlistEntry = {
        id: `sl-${Date.now()}-${expertId}`,
        projectId,
        expertId,
        addedAt: new Date().toISOString(),
        screeningStatus: "to_screen",
        notes: "",
        screeningQuestions: [...expert.defaultScreeningQuestions],
      };

      setState((prev) => ({
        ...prev,
        shortlist: [entry, ...prev.shortlist],
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, shortlistedCount: p.shortlistedCount + 1 } : p
        ),
        recentActivity: [
          {
            id: `ev-${Date.now()}`,
            projectId,
            type: "experts_shortlisted",
            title: "Expert shortlisted",
            description: `Added ${expert.name} (${expert.title}) to shortlist.`,
            timestamp: "Just now",
          },
          ...prev.recentActivity,
        ],
      }));
      pushToast({ title: "Added to shortlist", description: expert.name, variant: "success" });
    },
    [state.experts, state.shortlist, pushToast]
  );

  const removeFromShortlist = useCallback(
    (expertId: string, projectId?: string) => {
      const expert = state.experts.find((e) => e.id === expertId);
      setState((prev) => ({
        ...prev,
        shortlist: prev.shortlist.filter(
          (s) => !(s.expertId === expertId && (!projectId || s.projectId === projectId))
        ),
        projects: prev.projects.map((p) =>
          !projectId || p.id === projectId
            ? { ...p, shortlistedCount: Math.max(0, p.shortlistedCount - 1) }
            : p
        ),
      }));
      pushToast({ title: "Removed from shortlist", description: expert?.name });
    },
    [state.experts, pushToast]
  );

  const bulkAddToShortlist = useCallback(
    (expertIds: string[], projectId = "proj-nigeria-banking") => {
      let addedCount = 0;
      setState((prev) => {
        const existingSet = new Set(
          prev.shortlist.filter((s) => s.projectId === projectId).map((s) => s.expertId)
        );
        const newEntries: ShortlistEntry[] = [];
        for (const id of expertIds) {
          if (existingSet.has(id)) continue;
          const exp = prev.experts.find((e) => e.id === id);
          if (!exp) continue;
          addedCount++;
          newEntries.push({
            id: `sl-${Date.now()}-${id}`,
            projectId,
            expertId: id,
            addedAt: new Date().toISOString(),
            screeningStatus: "to_screen",
            notes: "",
            screeningQuestions: [...exp.defaultScreeningQuestions],
          });
        }
        if (newEntries.length === 0) return prev;
        return {
          ...prev,
          shortlist: [...newEntries, ...prev.shortlist],
          projects: prev.projects.map((p) =>
            p.id === projectId ? { ...p, shortlistedCount: p.shortlistedCount + newEntries.length } : p
          ),
        };
      });
      if (addedCount > 0) {
        pushToast({
          title: `Shortlisted ${addedCount} expert${addedCount > 1 ? "s" : ""}`,
          variant: "success",
        });
      }
    },
    [pushToast]
  );

  const updateShortlistEntry = useCallback(
    (
      entryId: string,
      patch: Partial<Pick<ShortlistEntry, "notes" | "screeningStatus" | "screeningQuestions">>
    ) => {
      setState((prev) => ({
        ...prev,
        shortlist: prev.shortlist.map((s) => (s.id === entryId ? { ...s, ...patch } : s)),
      }));
    },
    []
  );

  const saveExpertScreeningQuestions = useCallback(
    (expertId: string, questions: string[], projectId = "proj-nigeria-banking") => {
      setState((prev) => {
        const exists = prev.shortlist.some(
          (s) => s.expertId === expertId && s.projectId === projectId
        );
        return {
          ...prev,
          experts: prev.experts.map((e) =>
            e.id === expertId ? { ...e, defaultScreeningQuestions: questions } : e
          ),
          shortlist: exists
            ? prev.shortlist.map((s) =>
                s.expertId === expertId && s.projectId === projectId
                  ? {
                      ...s,
                      screeningQuestions: questions,
                      screeningStatus:
                        s.screeningStatus === "to_screen"
                          ? ("questions_ready" as ScreeningStatus)
                          : s.screeningStatus,
                    }
                  : s
              )
            : prev.shortlist,
        };
      });
      pushToast({ title: "Screening questions saved", variant: "success" });
    },
    [pushToast]
  );

  const ensureOutreachDraft = useCallback(
    (expertId: string, projectId = "proj-nigeria-banking"): OutreachDraft | null => {
      const existing = state.outreachDrafts.find(
        (d) => d.expertId === expertId && d.projectId === projectId
      );
      if (existing) return existing;

      const expert = state.experts.find((e) => e.id === expertId);
      const project =
        state.projects.find((p) => p.id === expert?.projectIds[0]) ??
        state.projects.find((p) => p.id === projectId) ??
        state.projects[0];
      if (!expert || !project) return null;

      const firstName = expert.name.split(" ")[0];
      const newDraft: OutreachDraft = {
        id: `out-${Date.now()}-${expertId}`,
        projectId: project.id,
        expertId,
        subject: `Invitation to share insights on ${project.title}`,
        body: `Hello ${firstName},\n\nI'm reaching out as part of a research study examining ${project.criteria.objective.toLowerCase()}\n\nGiven your experience as ${expert.title} (${expert.company.split("·")[0].trim()}), we'd be interested in hearing your perspective on the practical opportunities and challenges shaping the market.\n\nWould you be available for a 45-minute confidential conversation next week?`,
        tone: "professional",
        status: "ready_for_review",
        updatedAt: "Just now",
        aiGenerated: true,
        rationale: `Drafted from ${expert.name}'s profile and ${project.title} research brief.`,
      };

      setState((prev) => ({
        ...prev,
        outreachDrafts: [newDraft, ...prev.outreachDrafts],
      }));
      return newDraft;
    },
    [state.outreachDrafts, state.experts, state.projects]
  );

  const updateOutreachDraft = useCallback(
    (
      draftId: string,
      patch: Partial<Pick<OutreachDraft, "subject" | "body" | "tone" | "status" | "rationale">>
    ) => {
      setState((prev) => ({
        ...prev,
        outreachDrafts: prev.outreachDrafts.map((d) =>
          d.id === draftId ? { ...d, ...patch, updatedAt: "Just now" } : d
        ),
      }));
    },
    []
  );

  const approveOutreachDraft = useCallback(
    (draftId: string) => {
      setState((prev) => {
        const draft = prev.outreachDrafts.find((d) => d.id === draftId);
        const expert = draft ? prev.experts.find((e) => e.id === draft.expertId) : undefined;
        return {
          ...prev,
          outreachDrafts: prev.outreachDrafts.map((d) =>
            d.id === draftId
              ? { ...d, status: "approved" as OutreachApprovalStatus, updatedAt: "Just now" }
              : d
          ),
          shortlist: draft
            ? prev.shortlist.map((s) =>
                s.expertId === draft.expertId && s.projectId === draft.projectId
                  ? { ...s, screeningStatus: "approved_for_outreach" as ScreeningStatus }
                  : s
              )
            : prev.shortlist,
          recentActivity: [
            {
              id: `ev-${Date.now()}`,
              projectId: draft?.projectId,
              type: "outreach_approved",
              title: "Outreach draft approved",
              description: expert
                ? `Approved invitation draft for ${expert.name}.`
                : "Outreach draft approved.",
              timestamp: "Just now",
            },
            ...prev.recentActivity,
          ],
        };
      });
      pushToast({ title: "Outreach draft approved", variant: "success" });
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<ScoutSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
          profile: { ...prev.settings.profile, ...(patch.profile ?? {}) },
          workspace: { ...prev.settings.workspace, ...(patch.workspace ?? {}) },
          ai: {
            ...prev.settings.ai,
            ...(patch.ai ?? {}),
            providers: {
              ...prev.settings.ai.providers,
              ...(patch.ai?.providers ?? {}),
            },
          },
          notifications: { ...prev.settings.notifications, ...(patch.notifications ?? {}) },
        },
      }));
      pushToast({ title: "Preferences saved", variant: "success" });
    },
    [pushToast]
  );

  const resetTemplateWorkspace = useCallback(() => {
    const preservedAi = state.settings.ai;
    const fresh = getDefaultState(user);
    setState({
      ...fresh,
      settings: {
        ...fresh.settings,
        ai: preservedAi,
      },
    });
    if (neonEnabled) {
      fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset", preserveAiSettings: preservedAi }),
      }).catch(() => {});
    }
    pushToast({
      title: "Starter templates restored",
      description: "Your connected AI provider keys were preserved.",
    });
  }, [user, state.settings.ai, neonEnabled, pushToast]);

  const value: ScoutContextValue = {
    ...state,
    hydrated,
    user,
    authLoading,
    supabaseEnabled,
    neonEnabled,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    aiStatus,
    activeByok,
    hasAiAccess,
    activeProviderLabel,
    setActiveProvider,
    updateProviderConfig,
    updateExpertEnrichment,
    commandOpen,
    setCommandOpen,
    inspectedExpertId,
    setInspectedExpertId,
    toasts,
    pushToast,
    dismissToast,
    metrics,
    createProject,
    runLiveDiscoveryForProject,
    updateProjectCriteria,
    pauseWorkflow,
    resumeWorkflow,
    cancelResearch,
    retryFailedStep,
    simulateStepFailure,
    advanceWorkflowStep,
    resolveClarification,
    toggleExpertFlag,
    challengeCriterionScore,
    dismissExpertFromProject,
    restoreExpertToProject,
    rerunDiscoveryWithFeedback,
    isShortlisted,
    addToShortlist,
    removeFromShortlist,
    bulkAddToShortlist,
    updateShortlistEntry,
    saveExpertScreeningQuestions,
    ensureOutreachDraft,
    updateOutreachDraft,
    approveOutreachDraft,
    updateSettings,
    resetTemplateWorkspace,
  };

  return <ScoutContext.Provider value={value}>{children}</ScoutContext.Provider>;
}

export function useScout() {
  const ctx = useContext(ScoutContext);
  if (!ctx) {
    throw new Error("useScout must be used within ScoutProvider");
  }
  return ctx;
}
