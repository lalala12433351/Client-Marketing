"use client";

import { Area, AreaChart, Line, LineChart, ResponsiveContainer, YAxis } from "recharts";
import { cn } from "@/lib/cn";

/** Small trend line (Recharts) for table rows and compact cards. Stretches to its container. */
export function Sparkline({
  values,
  className,
  color = "var(--color-chart-line)",
  fill = false,
  label,
}: {
  values: number[];
  className?: string;
  color?: string;
  fill?: boolean;
  /** Accessible summary, e.g. "Net sales trend, rising". Omit for purely decorative use. */
  label?: string;
}) {
  const data = values.map((v, i) => ({ i, v }));
  const margin = { top: 2, right: 1, bottom: 2, left: 1 };
  const domain: [number, string] = [Math.min(0, ...values), "dataMax"];
  return (
    <div
      className={cn("block h-16 w-full", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <ResponsiveContainer width="100%" height="100%">
        {fill ? (
          <AreaChart data={data} margin={margin}>
            <YAxis hide domain={domain} />
            <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={color} fillOpacity={0.08} isAnimationActive={false} dot={false} />
          </AreaChart>
        ) : (
          <LineChart data={data} margin={margin}>
            <YAxis hide domain={domain} />
            <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
