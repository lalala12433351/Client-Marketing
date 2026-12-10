import { cn } from "@/lib/cn";

/** Arcle wordmark. */
export function Logo({ className, inverse = true }: { className?: string; inverse?: boolean }) {
  return (
    <span className={cn("text-lg font-bold tracking-tight", inverse ? "text-white" : "text-fg", className)}>Arcle</span>
  );
}
