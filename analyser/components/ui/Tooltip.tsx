"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

const GAP = 6;
const EDGE = 8;

/**
 * Tooltip shown on hover and keyboard focus. Rendered in a portal with fixed
 * positioning so cards (which clip with overflow-hidden) can't cut it off.
 * Use `Term` for metric labels that carry a definition.
 */
export function Tooltip({ content, children, className }: { content: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  const trigger = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  const place = useCallback(() => {
    const el = tip.current;
    const t = trigger.current?.getBoundingClientRect();
    if (!el || !t) return;
    const p = el.getBoundingClientRect();
    // Above the label; flip below when there isn't room.
    const above = t.top - p.height - GAP;
    const top = above >= EDGE ? above : t.bottom + GAP;
    const left = Math.min(Math.max(t.left, EDGE), window.innerWidth - p.width - EDGE);
    el.style.top = `${top}px`;
    el.style.left = `${left}px`;
    el.style.visibility = "visible";
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  const show = () => setOpen(true);
  const hide = () => setOpen(false);

  return (
    <span
      ref={trigger}
      className={cn("relative inline-flex", className)}
      aria-describedby={open ? id : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(e) => e.key === "Escape" && hide()}
    >
      {children}
      {open &&
        createPortal(
          <span
            ref={tip}
            id={id}
            role="tooltip"
            style={{ top: 0, left: 0, visibility: "hidden" }}
            className="pointer-events-none fixed z-[100] w-max max-w-64 animate-fade-in rounded-md bg-tooltip px-2.5 py-1.5 text-sm font-normal text-white shadow-popover"
          >
            {content}
          </span>,
          document.body,
        )}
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
