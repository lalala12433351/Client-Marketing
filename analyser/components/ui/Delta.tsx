import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Change indicator. Colour follows whether the change is good, not its sign:
 * cost per lead going down is green, spend going up is neutral.
 */
export function Delta({
  value,
  label,
  goodWhen = "up",
  caption,
  className,
}: {
  /** Signed change; only the sign is used for the arrow and colour. */
  value: number;
  /** Already formatted, e.g. "+8.2%" or "−0.12 pts". */
  label: ReactNode;
  goodWhen?: "up" | "down" | "neutral";
  /** e.g. "vs last month". */
  caption?: ReactNode;
  className?: string;
}) {
  const dir = value > 0 ? "up" : value < 0 ? "down" : "flat";
  const tone =
    dir === "flat" || goodWhen === "neutral" ? "text-fg-secondary" : dir === goodWhen ? "text-success" : "text-critical";
  const Icon = dir === "up" ? ArrowUpRight : dir === "down" ? ArrowDownRight : Minus;
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-1 text-sm", className)}>
      <span className={cn("tabular inline-flex items-center gap-0.5 font-semibold", tone)}>
        <Icon className="size-3.5" strokeWidth={2.5} />
        {label}
      </span>
      {caption && <span className="text-fg-secondary">{caption}</span>}
    </span>
  );
}
