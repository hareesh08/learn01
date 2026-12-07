import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "active";
  size?: "sm" | "md";
  children: ReactNode;
}

export function Button({
  variant = "default",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded border font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue disabled:opacity-40 disabled:cursor-not-allowed";
  const sizes = size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm";
  const variants = {
    default: "border-border bg-surface text-fg hover:bg-surface-alt",
    ghost: "border-transparent bg-transparent text-muted hover:text-fg hover:bg-surface",
    active: "border-fg bg-fg text-bg",
  }[variant];

  return (
    <button className={`${base} ${sizes} ${variants} ${className}`} {...rest}>
      {children}
    </button>
  );
}
