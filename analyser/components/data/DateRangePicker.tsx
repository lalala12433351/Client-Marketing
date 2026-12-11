"use client";

import { Calendar } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { MenuDivider, MenuItem, Popover } from "@/components/ui/Popover";
import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";

export type DateRange = { from: string; to: string }; // ISO yyyy-mm-dd

export type RangePreset = "yesterday" | "last7" | "last30" | "thisMonth" | "lastMonth" | "custom";

const presetLabels: Record<Exclude<RangePreset, "custom">, string> = {
  yesterday: "Yesterday",
  last7: "Last 7 days",
  last30: "Last 30 days",
  thisMonth: "This month",
  lastMonth: "Last month",
};

// Local-date helpers: toISOString() would shift the day in timezones ahead of UTC (IST).
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Resolve a preset to a concrete range relative to `today`. Yesterday is the product default. */
export function resolvePreset(preset: Exclude<RangePreset, "custom">, today = new Date()): DateRange {
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  switch (preset) {
    case "yesterday":
      return { from: iso(addDays(t, -1)), to: iso(addDays(t, -1)) };
    case "last7":
      return { from: iso(addDays(t, -7)), to: iso(addDays(t, -1)) };
    case "last30":
      return { from: iso(addDays(t, -30)), to: iso(addDays(t, -1)) };
    case "thisMonth":
      return { from: iso(new Date(t.getFullYear(), t.getMonth(), 1)), to: iso(addDays(t, -1)) };
    case "lastMonth":
      return { from: iso(new Date(t.getFullYear(), t.getMonth() - 1, 1)), to: iso(new Date(t.getFullYear(), t.getMonth(), 0)) };
  }
}

/** The equal-length period immediately before `range`. */
export function previousPeriod(range: DateRange): DateRange {
  const from = parse(range.from);
  const to = parse(range.to);
  const days = Math.round((to.getTime() - from.getTime()) / 864e5) + 1;
  return { from: iso(addDays(from, -days)), to: iso(addDays(from, -1)) };
}

const fmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fmtNoYear = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });

export function formatRange(r: DateRange) {
  const a = parse(r.from);
  const b = parse(r.to);
  if (r.from === r.to) return fmt.format(a);
  if (a.getFullYear() === b.getFullYear()) return `${fmtNoYear.format(a)} – ${fmt.format(b)}`;
  return `${fmt.format(a)} – ${fmt.format(b)}`;
}

/**
 * Date-range button with presets and a custom range, plus the "compared to …" caption.
 */
export function DateRangePicker({
  value,
  preset,
  onChange,
  showComparison = true,
  today,
  iconOnly = false,
  className,
}: {
  value: DateRange;
  preset: RangePreset;
  onChange: (range: DateRange, preset: RangePreset) => void;
  showComparison?: boolean;
  /** Reference day for presets; defaults to now. */
  today?: Date;
  /** Plain calendar icon as the trigger; the range shows in a tooltip. */
  iconOnly?: boolean;
  className?: string;
}) {
  const label = `${preset !== "custom" ? `${presetLabels[preset]} · ` : ""}${formatRange(value)}`;
  const [draft, setDraft] = useState<DateRange>(value);

  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
      <Popover
        trigger={({ props }) =>
          iconOnly ? (
            <Tooltip content={label}>
              <Button {...props} variant="tertiary" iconOnly aria-label={`Date range: ${label}`} icon={<Calendar className="size-[18px]" />} />
            </Tooltip>
          ) : (
            <Button {...props} variant="tertiary" className="border border-fg" icon={<Calendar className="size-4" />}>
              {label}
            </Button>
          )
        }
      >
        {(close) => (
          <div className="w-64">
            {(Object.keys(presetLabels) as (keyof typeof presetLabels)[]).map((p) => (
              <MenuItem
                key={p}
                selected={preset === p}
                onSelect={() => {
                  onChange(resolvePreset(p, today), p);
                  close();
                }}
              >
                {presetLabels[p]}
              </MenuItem>
            ))}
            <MenuDivider />
            <form
              className="flex flex-col gap-2 p-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.from && draft.to && draft.from <= draft.to) {
                  onChange(draft, "custom");
                  close();
                }
              }}
            >
              <span className="text-sm font-semibold text-fg-secondary">Custom range</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  aria-label="From"
                  value={draft.from}
                  max={draft.to}
                  onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}
                  className="h-8 rounded-md border border-border-input px-2 text-sm"
                />
                <input
                  type="date"
                  aria-label="To"
                  value={draft.to}
                  min={draft.from}
                  onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))}
                  className="h-8 rounded-md border border-border-input px-2 text-sm"
                />
              </div>
              <Button type="submit" variant="primary" size="sm">
                Apply
              </Button>
            </form>
          </div>
        )}
      </Popover>
      {showComparison && (
        <span className="text-base text-fg-secondary">compared to {formatRange(previousPeriod(value))}</span>
      )}
    </div>
  );
}
