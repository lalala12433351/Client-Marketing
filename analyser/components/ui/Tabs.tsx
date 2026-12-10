"use client";

import Link from "next/link";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CountBadge } from "./Badge";

export type TabItem = { id: string; label: ReactNode; icon?: ReactNode; count?: number; href?: string };

/**
 * Underlined tabs for switching views (Facebook / Instagram / Google Ads, or the internal
 * Overview / Meta / Google Ads / Website tabs). Pass `href` on items for route-based tabs.
 */
export function Tabs({
  items,
  value,
  onChange,
  className,
  label = "Sections",
}: {
  items: TabItem[];
  value: string;
  onChange?: (id: string) => void;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Arrow-key navigation between tabs.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tabs = Array.from(ref.current?.querySelectorAll<HTMLElement>("[role=tab]") ?? []);
    const i = tabs.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]?.focus();
  };

  return (
    <div
      ref={ref}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn("-mb-px flex gap-1 overflow-x-auto border-b border-border [scrollbar-width:none]", className)}
    >
      {items.map((t) => {
        const selected = t.id === value;
        const cls = cn(
          "relative flex h-10 shrink-0 items-center gap-1.5 rounded-t-md px-3 text-base font-medium transition-colors",
          selected
            ? "text-brand after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand"
            : "text-fg-secondary hover:bg-black/[0.04] hover:text-fg",
        );
        const inner = (
          <>
            {t.icon}
            {t.label}
            {t.count != null && <CountBadge count={t.count} />}
          </>
        );
        return t.href ? (
          <Link key={t.id} href={t.href} role="tab" aria-selected={selected} tabIndex={selected ? 0 : -1} className={cls}>
            {inner}
          </Link>
        ) : (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange?.(t.id)}
            className={cls}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

/** Pill filter group: All / Active / Needs attention / Paused, or Leads / Spend / CPL chart toggles. */
export function SegmentedControl({
  items,
  value,
  onChange,
  className,
  label,
}: {
  items: { id: string; label: ReactNode; count?: number }[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex flex-wrap gap-1", className)}>
      {items.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(t.id)}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium transition-colors",
              on ? "bg-brand-soft text-brand" : "text-fg-secondary hover:bg-black/[0.04] hover:text-fg",
            )}
          >
            {t.label}
            {t.count != null && <span className="tabular text-fg-secondary">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
