"use client";

import { Check } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Anchored popover. `trigger` receives the open state and toggle props to spread on a button.
 * Closes on outside click and Escape, and returns focus to the trigger.
 */
export function Popover({
  trigger,
  children,
  align = "start",
  className,
}: {
  trigger: (p: { open: boolean; props: { onClick: () => void; "aria-expanded": boolean; "aria-controls": string } }) => ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
  align?: "start" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector<HTMLElement>("[aria-controls]")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={root} className="relative inline-block">
      {trigger({ open, props: { onClick: () => setOpen((o) => !o), "aria-expanded": open, "aria-controls": id } })}
      {open && (
        <div
          id={id}
          className={cn(
            "absolute top-[calc(100%+6px)] z-50 min-w-48 origin-top animate-pop-in rounded-lg bg-surface p-1.5 shadow-popover",
            align === "end" ? "right-0" : "left-0",
            className,
          )}
        >
          {typeof children === "function" ? children(close) : children}
        </div>
      )}
    </div>
  );
}

export function MenuItem({
  children,
  icon,
  selected,
  onSelect,
  destructive,
  description,
}: {
  children: ReactNode;
  icon?: ReactNode;
  selected?: boolean;
  onSelect?: () => void;
  destructive?: boolean;
  description?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-base hover:bg-surface-hover focus-visible:bg-surface-hover",
        destructive ? "text-critical" : "text-fg",
        selected && "bg-surface-hover font-semibold",
      )}
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{children}</span>
        {description && <span className="block truncate text-sm font-normal text-fg-secondary">{description}</span>}
      </span>
      {selected && <Check className="size-4 shrink-0" />}
    </button>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <div className="px-2 pb-1 pt-2 text-sm font-semibold text-fg-secondary">{children}</div>;
}

export function MenuDivider() {
  return <div className="my-1 h-px bg-border" />;
}
