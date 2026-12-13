"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Info, Loader2 } from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { ScoutLogo } from "@/components/brand/ScoutLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "signin";
  const nextPath = searchParams.get("next") || "/dashboard";

  const {
    user,
    authLoading,
    supabaseEnabled,
    aiStatus,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
  } = useScout();

  const neonAuthEnabled = Boolean(aiStatus.neonAuthAvailable);

  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(nextPath);
    }
  }, [authLoading, user, router, nextPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      const res =
        mode === "signup"
          ? await signUpWithEmail(name, email, password)
          : await signInWithEmail(email, password);

      if (res.error) {
        setErrorMsg(res.error);
      } else if (supabaseEnabled && mode === "signup") {
        setInfoMsg(
          "Account created. If email confirmation is enabled in Supabase, check your inbox or sign in directly."
        );
      } else {
        router.replace(nextPath);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    const res = await signInWithGoogle();
    if (res.error) {
      setErrorMsg(res.error);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      <header className="flex h-16 items-center justify-between border-b border-[var(--border)] px-4 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Scout AI</span>
        </Link>
        <ThemeToggle compact />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6 animate-fade-in">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex justify-center">
              <ScoutLogo size={28} showWordmark={false} accent />
            </div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em]">
              {mode === "signup" ? "Create your Scout workspace" : "Sign in to Scout AI"}
            </h1>
            <p className="text-[13.5px] text-[var(--text-secondary)]">
              {mode === "signup"
                ? "Your projects, shortlists, and AI provider keys stay isolated to your account."
                : "Access your research briefs, shortlisted experts, and personal AI keys."}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-subtle)]">
            {/* Google OAuth via Supabase */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading}
              className="flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[13.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[var(--border)]" />
              <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                or email
              </span>
              <div className="h-px flex-1 bg-[var(--border)]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" ? (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-[12px] font-medium text-[var(--text-secondary)]"
                  >
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
                  />
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-[12px] font-medium text-[var(--text-secondary)]"
                >
                  Work email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-[12px] font-medium text-[var(--text-secondary)]"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
              </div>

              {errorMsg ? (
                <div className="rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3 py-2 text-[12.5px] text-[var(--status-danger)]">
                  {errorMsg}
                </div>
              ) : null}

              {infoMsg ? (
                <div className="rounded-lg border border-[var(--status-success-border)] bg-[var(--status-success-bg)] px-3 py-2 text-[12.5px] text-[var(--status-success)]">
                  {infoMsg}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--action-primary)] px-4 text-[13.5px] font-medium text-[var(--action-primary-text)] transition-colors hover:bg-[var(--action-primary-hover)] disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>{mode === "signup" ? "Create workspace" : "Sign in"}</span>
                {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
              </button>
            </form>

            <div className="mt-5 border-t border-[var(--border)] pt-4 text-center text-[12.5px] text-[var(--text-secondary)]">
              {mode === "signup" ? (
                <>
                  Already have a workspace?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signin");
                      setErrorMsg(null);
                    }}
                    className="font-medium text-[var(--text-primary)] hover:underline"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  New to Scout AI?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signup");
                      setErrorMsg(null);
                    }}
                    className="font-medium text-[var(--text-primary)] hover:underline"
                  >
                    Create workspace
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Auth backend status note */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5 text-[12px] text-[var(--text-secondary)]">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              <div>
                {neonAuthEnabled ? (
                  <span>
                    <strong className="font-medium text-[var(--text-primary)]">
                      Neon Auth &amp; Postgres connected.
                    </strong>{" "}
                    Sign in with Google OAuth or email/password—your projects and shortlists sync to
                    Neon Serverless Postgres.
                  </span>
                ) : supabaseEnabled ? (
                  <span>
                    <strong className="font-medium text-[var(--text-primary)]">
                      Supabase Auth connected.
                    </strong>{" "}
                    Sign in with Google OAuth or email/password.
                  </span>
                ) : (
                  <span>
                    <strong className="font-medium text-[var(--text-primary)]">
                      Local account mode active.
                    </strong>{" "}
                    Email/password sign-in isolates workspaces locally right away.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-main)]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
