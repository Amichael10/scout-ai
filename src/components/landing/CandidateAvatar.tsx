"use client";

import React from "react";
import Image from "next/image";

interface CandidateAvatarProps {
  src?: string;
  initials: string;
  alt: string;
  className?: string;
  sizes?: string;
}

export function CandidateAvatar({
  src,
  initials,
  alt,
  className = "h-9 w-9 rounded-lg",
  sizes = "48px",
}: CandidateAvatarProps) {
  if (src) {
    return (
      <span
        className={`relative block shrink-0 overflow-hidden bg-[var(--cal-field)] ring-1 ring-black/10 dark:ring-white/15 ${className}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover object-top"
        />
      </span>
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-[var(--cal-ink)] text-[11px] font-semibold text-[var(--cal-page)] ${className}`}
    >
      {initials}
    </span>
  );
}
