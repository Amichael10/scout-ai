"use client";

import React from "react";
import { OutreachEditor } from "@/components/outreach/OutreachEditor";

export default function OutreachPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="border-b border-[var(--border)] pb-5">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Outreach preparation
        </h1>
        <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
          Review, refine, and approve personalised invitations before sending. Scout never sends messages automatically.
        </p>
      </div>
      <OutreachEditor />
    </div>
  );
}
