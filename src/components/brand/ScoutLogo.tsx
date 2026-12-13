"use client";

import React from "react";

interface ScoutLogoProps {
  size?: number;
  showWordmark?: boolean;
  accent?: boolean;
  className?: string;
}

export function ScoutLogo({
  size = 24,
  showWordmark = true,
  accent = false,
  className = "",
}: ScoutLogoProps) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        role="img"
        aria-label="Scout AI symbol"
        className="shrink-0"
      >
        <path
          fill="currentColor"
          d="M73 7 37 24C24 30 18 39 21 49c2 7 8 11 17 14l19 6-22 12-16-9v19l18 10 35-19c13-7 18-18 13-29-3-7-9-11-18-14l-19-6 25-12V7Z"
        />
        {accent ? (
          <path
            d="M39 47 61 54 42 65"
            fill="none"
            stroke="#10B981"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
      </svg>
      {showWordmark ? (
        <span className="text-[15px] tracking-[-0.03em] text-[var(--text-primary)]">
          <span className="font-semibold">Scout</span>{" "}
          <span className="font-light text-[var(--text-secondary)]">AI</span>
        </span>
      ) : null}
    </span>
  );
}
