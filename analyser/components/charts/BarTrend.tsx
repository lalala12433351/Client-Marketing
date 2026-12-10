"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type BarPoint = { label: string; value: number; previous?: number };

/**
 * Daily values as rounded bars on a light grid. Hover or arrow keys show the day's value
 * and the same day in the previous period.
 */
export function BarTrend({
  data,
  formatValue = (v) => String(v),
  formatAxis = formatValue,
  height = 220,
  color = "var(--color-chart-line)",
  label,
  className,
}: {
  data: BarPoint[];
  formatValue?: (v: number) => string;
  formatAxis?: (v: number) => string;
  height?: number;
  /** Bar colour; any CSS colour. */
  color?: string;
  label: string;
  className?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.value), 1) * 1.08);
  const grid = [0, 0.5, 1].map((f) => max * f);
  const ticks = [0, Math.floor((data.length - 1) / 2), data.length - 1];
  const a = active != null ? data[active] : null;

  return (
    <figure className={cn("flex flex-col gap-2", className)} aria-label={label}>
      <div className="flex">
        <div className="tabular relative w-12 shrink-0 text-right text-xs text-fg-secondary" style={{ height }}>
          {grid.map((g) => (
            <span key={g} className="absolute right-2" style={{ bottom: `${(g / max) * 100}%`, transform: "translateY(50%)" }}>
              {formatAxis(g)}
            </span>
          ))}
        </div>
        <div
          className="relative min-w-0 flex-1 outline-none"
          style={{ height }}
          tabIndex={0}
          role="img"
          aria-label={`${label}. Use left and right arrow keys to read values.`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setActive((i) => Math.min(data.length - 1, (i ?? -1) + 1));
            if (e.key === "ArrowLeft") setActive((i) => Math.max(0, (i ?? data.length) - 1));
            if (e.key === "Escape") setActive(null);
          }}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
        >
          {grid.map((g) => (
            <div key={g} className="absolute inset-x-0 border-t border-chart-grid" style={{ bottom: `${(g / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-1 sm:gap-1.5">
            {data.map((d, i) => (
              <div key={i} className="flex h-full flex-1 items-end" onPointerEnter={() => setActive(i)}>
                <div
                  className="mx-auto w-full max-w-5 rounded-t transition-opacity"
                  style={{
                    height: `${Math.max((d.value / max) * 100, d.value > 0 ? 1 : 0)}%`,
                    background: color,
                    opacity: active === i ? 1 : active == null ? 0.85 : 0.3,
                  }}
                />
              </div>
            ))}
          </div>

          {a && (
            <div
              className={cn(
                "pointer-events-none absolute top-0 z-10 min-w-40 rounded-lg bg-surface px-3 py-2 text-sm shadow-popover",
                active! > data.length / 2 ? "-translate-x-[calc(100%+8px)]" : "translate-x-2",
              )}
              style={{ left: `${((active! + 0.5) / data.length) * 100}%` }}
            >
              <div className="mb-1 text-xs text-fg-secondary">{a.label}</div>
              <div className="tabular text-base font-semibold text-fg">{formatValue(a.value)}</div>
              {a.previous != null && (
                <div className="tabular text-xs text-fg-secondary">Previous period {formatValue(a.previous)}</div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="relative ml-12 h-4 text-xs text-fg-secondary">
        {ticks.map((i, k) => (
          <span
            key={i}
            className={cn("absolute whitespace-nowrap", k === 0 ? "" : k === ticks.length - 1 ? "right-0" : "-translate-x-1/2")}
            style={k === ticks.length - 1 ? undefined : { left: `${((i + (k === 0 ? 0 : 0.5)) / data.length) * 100}%` }}
          >
            {data[i]?.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

function niceMax(v: number) {
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const nice = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => f <= n) ?? 10;
  return nice * exp;
}
