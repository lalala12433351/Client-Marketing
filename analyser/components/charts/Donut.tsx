"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Cell, Pie, PieChart, Tooltip, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { cn } from "@/lib/cn";

export type DonutSegment = { label: string; value: number; color: string };

/** Ring chart (Recharts) with a centred total. Segments are separated by a small gap. */
export function Donut({
  segments,
  center,
  size = 200,
  thickness = 24,
  className,
  label,
}: {
  segments: DonutSegment[];
  center?: ReactNode;
  size?: number;
  thickness?: number;
  className?: string;
  label: string;
}) {
  const data = segments.filter((s) => s.value > 0);
  const outer = size / 2;
  const inner = outer - thickness;
  // Recharts generates ids with Math.random(), so draw it on the client only; the server sends an empty track.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }} role="img" aria-label={label}>
      {!mounted ? (
        <div className="size-full rounded-full" style={{ border: `${thickness}px solid var(--color-chart-grid)` }} />
      ) : (
        <PieChart width={size} height={size} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <Pie
            data={[{ value: 1 }]}
            dataKey="value"
            innerRadius={inner}
            outerRadius={outer}
            fill="var(--color-chart-grid)"
            stroke="none"
            isAnimationActive={false}
            tooltipType="none"
          />
          {data.length > 0 && (
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius={inner}
              outerRadius={outer}
              startAngle={90}
              endAngle={-270}
              paddingAngle={data.length > 1 ? 1.5 : 0}
              cornerRadius={2}
              stroke="none"
              animationDuration={500}
            >
              {data.map((s) => (
                <Cell key={s.label} fill={s.color} />
              ))}
            </Pie>
          )}
          <Tooltip content={DonutTooltip} isAnimationActive={false} wrapperStyle={{ zIndex: 10 }} />
        </PieChart>
      )}
      {center && <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">{center}</div>}
    </div>
  );
}

const noop = () => () => {};

function DonutTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  const p = payload?.[0];
  if (!active || !p || p.name == null) return null;
  return (
    <div className="rounded-lg bg-surface px-3 py-2 text-sm shadow-popover">
      <div className="text-xs text-fg-secondary">{p.name}</div>
      <div className="tabular font-semibold text-fg">{(p.payload as { display?: string }).display ?? Number(p.value).toLocaleString("en-IN")}</div>
    </div>
  );
}

/** Small progress ring for captions ("3 of 5 connected", "84% of budget used"). */
export function ProgressRing({
  value,
  size = 20,
  thickness = 4,
  color = "var(--color-chart-line)",
  track = "var(--color-neutral-bg)",
  className,
  label,
}: {
  /** 0–1 */
  value: number;
  size?: number;
  thickness?: number;
  color?: string;
  track?: string;
  className?: string;
  label?: string;
}) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, value));
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className={cn("shrink-0 -rotate-90", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={thickness} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={thickness}
        strokeLinecap="round"
        strokeDasharray={`${v * c} ${c}`}
      />
    </svg>
  );
}

/** Linear bar for budget pacing and form completion rates. */
export function ProgressBar({
  value,
  marker,
  tone = "brand",
  color,
  className,
  label,
}: {
  value: number;
  /** Optional 0–1 position of an "expected by today" tick. */
  marker?: number;
  tone?: "brand" | "warning" | "critical" | "success";
  /** Any CSS colour; overrides tone. */
  color?: string;
  className?: string;
  label: string;
}) {
  const colors = { brand: "bg-chart-line", warning: "bg-warning-fill", critical: "bg-critical", success: "bg-success" };
  const v = Math.min(1, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      className={cn("relative h-2 w-full rounded-full bg-neutral-bg", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", !color && colors[tone])}
        style={{ width: `${v * 100}%`, background: color }}
      />
      {marker != null && (
        <div className="absolute -top-1 h-4 w-0.5 rounded-full bg-fg" style={{ left: `${Math.min(1, Math.max(0, marker)) * 100}%` }} />
      )}
    </div>
  );
}
