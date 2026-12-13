"use client";

import React from "react";
import { motion } from "framer-motion";

export const SCOUT_EASE = [0.2, 0.8, 0.2, 1] as const;

export const VIEWPORT_ONCE = { once: true, amount: 0.16 } as const;

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/**
 * Cal-style subtle scroll reveal: fades in and glides up 20px once on viewport entry.
 */
export function ScrollReveal({
  children,
  delay = 0,
  y = 22,
  className = "",
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.55, delay, ease: SCOUT_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
