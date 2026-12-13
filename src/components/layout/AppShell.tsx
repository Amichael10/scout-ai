"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  ChevronRight,
  FolderKanban,
  KeyRound,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useScout } from "@/context/ScoutContext";
import { ScoutLogo } from "@/components/brand/ScoutLogo";
import { AnimatedSquareButton } from "@/components/ui/AnimatedSquareButton";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, match: (p: string) => p === "/dashboard" },
  {
    href: "/projects",
    label: "Research projects",
    icon: FolderKanban,
    match: (p: string) => p.startsWith("/projects"),
  },
  {
    href: "/experts",
    label: "Experts",
    icon: Users,
    match: (p: string) => p.startsWith("/experts"),
  },
  {
    href: "/shortlists",
    label: "Shortlists",
    icon: Bookmark,
    match: (p: string) => p.startsWith("/shortlists") || p.startsWith("/outreach"),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    match: (p: string) => p.startsWith("/settings"),
  },
];

function isPublicRoute(pathname: string): boolean {
  return pathname === "/" || pathname === "/login" || pathname.startsWith("/auth/");
}

function SidebarNavLinks({
  pendingApprovals,
  onNavigate,
}: {
  pendingApprovals: number;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const { projects } = useScout();

  return (
    <>
      <nav aria-label="Main navigation" className="space-y-0.5">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center justify-between rounded-none border-l-2 px-2.5 py-2 text-[13px] transition-colors duration-150 ${
                active
                  ? "border-[var(--scout-emerald-deep)] bg-[var(--bg-surface)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
                  : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/60 hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </span>
              {item.href === "/shortlists" && pendingApprovals > 0 ? (
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {String(pendingApprovals).padStart(2, "0")}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-[var(--border)] pt-4">
        <div className="flex items-center justify-between px-2.5 pb-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Recent projects
          </span>
        </div>
        <div className="space-y-0.5">
          {projects.slice(0, 4).map((project) => {
            const active = pathname === `/projects/${project.id}`;
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                onClick={onNavigate}
                className={`group flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors duration-150 ${
                  active
                    ? "bg-[var(--bg-surface)] font-medium text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/50 hover:text-[var(--text-primary)]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    project.status === "needs_attention"
                      ? "bg-[var(--status-warning)]"
                      : project.status === "running"
                        ? "bg-[var(--text-primary)] animate-pulse-dot"
                        : project.status === "completed"
                          ? "bg-[var(--status-success)]"
                          : "bg-[var(--text-muted)]"
                  }`}
                />
                <span className="truncate">{project.title}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}

function TopbarBreadcrumbs() {
  const pathname = usePathname();
  const { projects } = useScout();

  const breadcrumbs = useMemo(() => {
    if (pathname === "/dashboard") return [{ label: "Overview", href: "/dashboard" }];
    if (pathname === "/projects/new") {
      return [
        { label: "Research projects", href: "/projects" },
        { label: "New research brief", href: "/projects/new" },
      ];
    }
    if (pathname.startsWith("/projects/")) {
      const id = pathname.replace("/projects/", "");
      const proj = projects.find((p) => p.id === id);
      return [
        { label: "Research projects", href: "/projects" },
        { label: proj?.title ?? "Workspace", href: pathname },
      ];
    }
    if (pathname === "/projects") return [{ label: "Research projects", href: "/projects" }];
    if (pathname === "/experts") return [{ label: "Experts", href: "/experts" }];
    if (pathname === "/shortlists") return [{ label: "Shortlists", href: "/shortlists" }];
    if (pathname === "/outreach") {
      return [
        { label: "Shortlists", href: "/shortlists" },
        { label: "Outreach preparation", href: "/outreach" },
      ];
    }
    if (pathname === "/settings") return [{ label: "Settings", href: "/settings" }];
    return [{ label: "Workspace", href: "/dashboard" }];
  }, [pathname, projects]);

  const pageTitle = breadcrumbs[breadcrumbs.length - 1]?.label ?? "Scout AI";

  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
      {breadcrumbs.map((crumb, index) => {
        const isLast = index === breadcrumbs.length - 1;
        return (
          <React.Fragment key={crumb.href}>
            {index > 0 ? (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            ) : null}
            {isLast ? (
              <span className="truncate font-medium text-[var(--text-primary)]">{pageTitle}</span>
            ) : (
              <Link
                href={crumb.href}
                className="hidden truncate text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:inline"
              >
                {crumb.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    authLoading,
    signOut,
    settings,
    setCommandOpen,
    recentActivity,
    outreachDrafts,
    hasAiAccess,
    activeProviderLabel,
  } = useScout();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isPublic = isPublicRoute(pathname);

  useEffect(() => {
    if (!isPublic && !authLoading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isPublic, authLoading, user, pathname, router]);

  const pendingApprovals = useMemo(
    () => outreachDrafts.filter((d) => d.status !== "approved").length,
    [outreachDrafts]
  );

  if (isPublic) {
    return <>{children}</>;
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-main)] text-[var(--text-secondary)]">
        <div className="flex items-center gap-2.5 text-[13px]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--bg-secondary)] px-3.5 py-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-4">
          <Link
            href="/"
            onClick={() => setMobileNavOpen(false)}
            className="group flex items-center gap-2.5"
          >
            <ScoutLogo size={22} accent />
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-1 pb-4">
          <AnimatedSquareButton
            href="/projects/new"
            onClick={() => setMobileNavOpen(false)}
            variant="accent"
            size="sm"
            className="w-full justify-center"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            <span>New research</span>
          </AnimatedSquareButton>
        </div>

        <SidebarNavLinks
          pendingApprovals={pendingApprovals}
          onNavigate={() => setMobileNavOpen(false)}
        />
      </div>

      <div className="space-y-3 border-t border-[var(--border)] pt-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-[11.5px] text-[var(--text-secondary)]">Appearance</span>
          <ThemeToggle compact />
        </div>

        <Link
          href="/settings"
          onClick={() => setMobileNavOpen(false)}
          className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-[var(--bg-surface)]"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--text-primary)]">
            {user.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-[var(--text-primary)]">
              {settings.profile.name || user.name}
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">{user.email}</p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <aside className="hidden w-60 shrink-0 border-r border-[var(--border)] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileNavOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-68 max-w-[85vw] border-r border-[var(--border)] shadow-[var(--shadow-popover)]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-main)]/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-none border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>

            <TopbarBreadcrumbs />
          </div>

          <div className="flex items-center gap-2">
            {/* Active AI provider pill */}
            <Link
              href="/settings#ai-providers"
              className="hidden items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11.5px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] md:inline-flex"
            >
              {hasAiAccess ? (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
              ) : (
                <KeyRound className="h-3 w-3 text-[var(--status-warning)]" />
              )}
              <span>{hasAiAccess ? activeProviderLabel : "Connect AI key"}</span>
            </Link>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-none border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-secondary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              aria-label="Open search and command menu"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden border border-[var(--border)] bg-[var(--bg-subtle)] px-1 py-0.5 font-mono text-[10px] text-[var(--text-muted)] sm:inline">
                ⌘K
              </kbd>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-none border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell className="h-3.5 w-3.5" strokeWidth={1.75} />
                {pendingApprovals > 0 ? (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--status-warning)]" />
                ) : null}
              </button>

              {notificationsOpen ? (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotificationsOpen(false)} />
                  <div className="absolute right-0 z-40 mt-2 w-80 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-popover)] animate-fade-in">
                    <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                      <span className="text-[12.5px] font-medium text-[var(--text-primary)]">
                        Workspace updates
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {pendingApprovals} pending
                      </span>
                    </div>
                    <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                      {recentActivity.slice(0, 4).map((item) => (
                        <Link
                          key={item.id}
                          href={item.projectId ? `/projects/${item.projectId}` : "/dashboard"}
                          onClick={() => setNotificationsOpen(false)}
                          className="block rounded-lg p-2 transition-colors hover:bg-[var(--bg-subtle)]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-medium text-[var(--text-primary)]">
                              {item.title}
                            </span>
                            <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-secondary)]">
                            {item.description}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotificationsOpen(false);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[11.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
                aria-label="User profile menu"
                aria-expanded={profileOpen}
              >
                {user.initials}
              </button>

              {profileOpen ? (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 z-40 mt-2 w-60 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-popover)] animate-fade-in">
                    <div className="border-b border-[var(--border)] px-2.5 py-2">
                      <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                        {settings.profile.name || user.name}
                      </p>
                      <p className="truncate text-[11.5px] text-[var(--text-secondary)]">
                        {user.email}
                      </p>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link
                        href="/settings#ai-providers"
                        onClick={() => setProfileOpen(false)}
                        className="block rounded-lg px-2.5 py-1.5 text-[12.5px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      >
                        AI providers (BYOK)
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setProfileOpen(false)}
                        className="block rounded-lg px-2.5 py-1.5 text-[12.5px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      >
                        Workspace settings
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          void signOut().then(() => router.push("/"));
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-main)]" />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
