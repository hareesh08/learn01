import type { ReactNode } from "react";
import type { AccentTone } from "../../types/content";

interface BadgeProps {
  tone?: AccentTone | "neutral";
  children: ReactNode;
}

const TONE_CLASS: Record<AccentTone | "neutral", string> = {
  neutral: "border-border bg-surface text-muted",
  yellow: "border-accent-yellow bg-accent-yellow-soft text-accent-yellow",
  red: "border-accent-red bg-accent-red-soft text-accent-red",
  green: "border-accent-green bg-accent-green-soft text-accent-green",
  blue: "border-accent-blue bg-accent-blue-soft text-accent-blue",
  purple: "border-accent-purple bg-accent-purple-soft text-accent-purple",
  orange: "border-accent-orange bg-accent-orange-soft text-accent-orange",
};

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${TONE_CLASS[tone]}`}
    >
      {children}
    </span>
  );
}
