"use client";

import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useScout } from "@/context/ScoutContext";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useScout();

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-none border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        title={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
        aria-label="Toggle color theme"
      >
        {resolvedTheme === "dark" ? (
          <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
        ) : (
          <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
        )}
      </button>
    );
  }

  return (
    <div
      className="inline-flex items-center border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5"
      role="group"
      aria-label="Theme mode"
    >
      {(
        [
          { id: "light", label: "Light", Icon: Sun },
          { id: "dark", label: "Dark", Icon: Moon },
          { id: "system", label: "System", Icon: Monitor },
        ] as const
      ).map(({ id, label, Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-none px-2.5 py-1 text-[12px] font-medium transition-all duration-150 ${
              active
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
            aria-pressed={active}
          >
            <Icon className="h-3 w-3" strokeWidth={1.75} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
