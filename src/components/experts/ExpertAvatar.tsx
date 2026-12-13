"use client";

import React, { useState } from "react";

interface ExpertAvatarProps {
  name: string;
  imageUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const SIZE_CLASSES = {
  sm: "h-8 w-8 rounded-lg text-[11px]",
  md: "h-10 w-10 rounded-xl text-[12px]",
  lg: "h-12 w-12 rounded-xl text-[13.5px]",
};

export function ExpertAvatar({
  name,
  imageUrl,
  size = "md",
  className = "",
}: ExpertAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(imageUrl && !imgFailed);

  if (showImage) {
    return (
      <span
        className={`relative inline-block shrink-0 overflow-hidden border border-[var(--border)] bg-[var(--bg-secondary)] ${SIZE_CLASSES[size]} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border border-[var(--border)] bg-[var(--bg-secondary)] font-semibold tracking-tight text-[var(--text-primary)] ${SIZE_CLASSES[size]} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
