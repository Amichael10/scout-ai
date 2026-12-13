"use client";

import React from "react";
import Link from "next/link";

interface SharedActionProps {
  children: React.ReactNode;
  variant?: "accent" | "paper";
  size?: "sm" | "md" | "lg";
  className?: string;
}

type LinkActionProps = SharedActionProps & {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

type ButtonActionProps = SharedActionProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> & {
    href?: undefined;
  };

export type AnimatedSquareButtonProps = LinkActionProps | ButtonActionProps;

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-9 px-3.5 gap-2 text-[11.5px]",
  md: "h-10 px-4 gap-2.5 text-[12px]",
  lg: "min-h-[48px] px-5 py-3 gap-4 text-[12px]",
};

/** Square button with CSS Studio-style diagonal clip-path wipe transition on hover. */
export function AnimatedSquareButton({
  variant = "accent",
  size = "md",
  className = "",
  children,
  ...rest
}: AnimatedSquareButtonProps) {
  const baseClasses = [
    "scout-btn-wipe inline-flex items-center justify-between font-mono font-semibold uppercase tracking-[0.09em] whitespace-nowrap",
    variant === "paper" ? "scout-btn-wipe--paper" : "",
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const innerLayers = (
    <>
      <span className="scout-btn-wipe-layer">{children}</span>
      <span aria-hidden="true" className="scout-btn-wipe-hover">
        {children}
      </span>
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, onClick } = rest as LinkActionProps;
    return (
      <Link href={href} onClick={onClick} className={baseClasses}>
        {innerLayers}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<
    ButtonActionProps,
    keyof SharedActionProps
  >;

  return (
    <button type={type} className={baseClasses} {...buttonProps}>
      {innerLayers}
    </button>
  );
}
