import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * CSS-only tooltip shown on hover and keyboard focus.
 * Use `Term` for metric labels that carry a definition.
 */
export function Tooltip({ content, children, className }: { content: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cn("group/tt relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-[calc(100%+6px)] left-0 z-50 w-max max-w-64 rounded-md bg-topbar px-2.5 py-1.5 text-sm font-normal text-white opacity-0 shadow-popover transition-opacity duration-100 group-focus-within/tt:visible group-focus-within/tt:opacity-100 group-hover/tt:visible group-hover/tt:opacity-100"
      >
        {content}
      </span>
    </span>
  );
}

/** Metric label with dotted underline and a definition on hover ("Cost per lead"). */
export function Term({ children, definition, className }: { children: ReactNode; definition: ReactNode; className?: string }) {
  return (
    <Tooltip content={definition}>
      <span tabIndex={0} className={cn("term cursor-help font-semibold text-fg focus-visible:rounded-sm", className)}>
        {children}
      </span>
    </Tooltip>
  );
}
