"use client";

import { Area, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { cn } from "@/lib/cn";

export type BarPoint = { label: string; value: number; previous?: number };

const tick = { fill: "var(--color-fg-secondary)", fontSize: 12 };

export type TrendType = "bar" | "line";

/**
 * Daily values on a light grid (Recharts), as rounded bars or as a line with the previous period
 * dashed behind it. Hover, or focus and arrow keys, show the day's value and the same day in the previous period.
 */
export function BarTrend({
  data,
  formatValue = (v) => String(v),
  formatAxis = formatValue,
  height = 220,
  color = "var(--color-chart-line)",
  type = "bar",
  label,
  className,
}: {
  data: BarPoint[];
  formatValue?: (v: number) => string;
  formatAxis?: (v: number) => string;
  height?: number;
  /** Bar colour; any CSS colour. */
  color?: string;
  /** Bars, or a line with the previous period as a dashed grey line. */
  type?: TrendType;
  label: string;
  className?: string;
}) {
  return (
    <figure className={cn("w-full", className)} aria-label={label} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="20%" title={label}>
          <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
          <XAxis
            dataKey="label"
            tick={tick}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
            tickMargin={8}
          />
          <YAxis
            tick={tick}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => formatAxis(v)}
            width={48}
            tickCount={4}
            allowDecimals={false}
          />
          <Tooltip
            cursor={type === "bar" ? { fill: "var(--color-chart-grid)" } : { stroke: "var(--color-border-strong)", strokeWidth: 1 }}
            content={(p: TooltipContentProps<ValueType, NameType>) => <TrendTooltip {...p} formatValue={formatValue} />}
            isAnimationActive={false}
          />
          {type === "bar" ? (
            <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} maxBarSize={20} animationDuration={400} />
          ) : (
            <>
              <Line
                dataKey="previous"
                type="monotone"
                stroke="var(--color-chart-previous)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
                activeDot={false}
                animationDuration={400}
              />
              <Area
                dataKey="value"
                type="monotone"
                stroke={color}
                strokeWidth={2}
                fill={color}
                fillOpacity={0.06}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--color-surface)", fill: color }}
                animationDuration={400}
              />
            </>
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </figure>
  );
}

function TrendTooltip({
  active,
  payload,
  formatValue,
}: TooltipContentProps<ValueType, NameType> & { formatValue: (v: number) => string }) {
  const p = payload?.[0]?.payload as BarPoint | undefined;
  if (!active || !p) return null;
  return (
    <div className="min-w-40 rounded-lg bg-surface px-3 py-2 text-sm shadow-popover">
      <div className="mb-1 text-xs text-fg-secondary">{p.label}</div>
      <div className="tabular text-base font-semibold text-fg">{formatValue(p.value)}</div>
      {p.previous != null && <div className="tabular text-xs text-fg-secondary">Previous period {formatValue(p.previous)}</div>}
    </div>
  );
}
