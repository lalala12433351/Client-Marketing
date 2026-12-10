import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Tone = "neutral" | "success" | "warning" | "critical" | "info" | "brand" | "violet" | "pink" | "orange" | "teal";

const tones: Record<Tone, string> = {
  neutral: "bg-neutral-bg text-fg",
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  critical: "bg-critical-bg text-critical",
  info: "bg-info-bg text-info",
  brand: "bg-brand-soft text-brand",
  violet: "bg-accent-violet-soft text-accent-violet-ink",
  pink: "bg-accent-pink-soft text-accent-pink-ink",
  orange: "bg-accent-orange-soft text-accent-orange-ink",
  teal: "bg-accent-teal-soft text-accent-teal-ink",
};

export function Badge({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-md px-2 text-sm font-medium", tones[tone], className)}
    >
      {icon}
      {children}
    </span>
  );
}

/** Numeric count pill for nav items and tabs. */
export function CountBadge({ count, className }: { count: number; className?: string }) {
  return (
    <span className={cn("tabular inline-grid h-5 min-w-5 place-items-center rounded-md bg-neutral-bg px-1.5 text-xs font-semibold", className)}>
      {count}
    </span>
  );
}
