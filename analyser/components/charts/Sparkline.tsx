"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { areaPath, scalePoints, smoothPath } from "./path";

/** Decorative trend line with soft area fill. Stretches to its container. */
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
  const id = useId();
  const W = 200;
  const H = 60;
  const pts = scalePoints(values, W, H - 2, { pad: 0.15 }).map((p) => ({ x: p.x, y: p.y + 1 }));
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={cn("block h-16 w-full", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.12" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={areaPath(pts, H)} fill={`url(#${id})`} />}
      <path d={smoothPath(pts)} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
