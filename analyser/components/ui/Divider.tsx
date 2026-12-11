import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Hairline separator. Horizontal by default; pass `label` for a centred caption ("Today", "Yesterday").
 * Vertical dividers separate groups of controls in a toolbar and take the height of a small button.
 */
export function Divider({
  orientation = "horizontal",
  label,
  className,
}: {
  orientation?: "horizontal" | "vertical";
  label?: ReactNode;
  className?: string;
}) {
  if (orientation === "vertical") {
    return <span aria-hidden className={cn("h-5 w-px shrink-0 bg-border", className)} />;
  }
  if (label) {
    return (
      <div role="separator" className={cn("caption flex items-center gap-3", className)}>
        <span aria-hidden className="h-px flex-1 bg-border" />
        {label}
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
    );
  }
  return <hr className={cn("h-px border-0 bg-border", className)} />;
}
