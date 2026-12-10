import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type DonutSegment = { label: string; value: number; color: string };

/** Ring chart with a centred total. Segments are separated by a small gap. */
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
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0);
  const gap = segments.filter((s) => s.value > 0).length > 1 ? 2 : 0;
  let offset = 0;

  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" role="img" aria-label={label}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-chart-grid)" strokeWidth={thickness} />
        {total > 0 &&
          segments.map((s) => {
            const len = (s.value / total) * c;
            const dash = Math.max(len - gap, 0);
            const el = (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={thickness}
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-offset}
              >
                <title>{s.label}</title>
              </circle>
            );
            offset += len;
            return el;
          })}
      </svg>
      {center && <div className="absolute inset-0 grid place-items-center text-center">{center}</div>}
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
  const colors = { brand: "bg-chart-line", warning: "bg-[#e0a42a]", critical: "bg-critical", success: "bg-success" };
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
