import type { ReactNode } from "react";

/** Small label/value pair for rows of secondary stats inside a card. For headline numbers use KpiCard. */
export function Stat({ label, value, className }: { label: ReactNode; value: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="caption">{label}</div>
      <div className="metric-sm mt-0.5 text-fg">{value}</div>
    </div>
  );
}
