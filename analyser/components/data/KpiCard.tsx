import { Minus } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { accentFill, type Accent } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { Sparkline } from "@/components/charts/Sparkline";
import { Card } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import { Term } from "@/components/ui/Tooltip";

export type KpiCardProps = {
  label: string;
  definition?: ReactNode;
  value: ReactNode;
  delta?: { value: number; label: string; goodWhen?: "up" | "down" | "neutral"; caption?: string };
  /** Plain caption shown instead of a delta, e.g. "84% of ₹90,000 this month". */
  caption?: ReactNode;
  trend?: number[];
  /** Hue for the sparkline and selected ring. */
  accent?: Accent;
  /** When set, the card is a toggle that drives a larger chart. */
  selected?: boolean;
  onSelect?: () => void;
  footer?: ReactNode;
  className?: string;
};

/**
 * Headline metric: dotted-underline label, big value, change vs previous period,
 * sparkline bleeding to the bottom edge.
 */
export function KpiCard({ label, definition, value, delta, caption, trend, accent, selected, onSelect, footer, className }: KpiCardProps) {
  const selectable = onSelect != null;
  const color = accent ? accentFill(accent) : undefined;
  const body = (
    <>
      <div className="px-4 pt-4 sm:px-5">
        <div className="flex items-start justify-between gap-2">
          {definition ? (
            <Term definition={definition}>{label}</Term>
          ) : (
            <span className="text-base font-semibold text-fg">{label}</span>
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="tabular text-2xl font-bold tracking-tight text-fg">{value}</span>
          {!delta && !caption && <Minus className="size-4 text-fg-disabled" aria-label="No comparison" />}
        </div>
        {delta && (
          <Delta className="mt-1" value={delta.value} label={delta.label} goodWhen={delta.goodWhen} caption={delta.caption} />
        )}
        {caption && !delta && <p className="mt-1 text-sm text-fg-secondary">{caption}</p>}
      </div>
      {trend && trend.length > 1 ? <div className="px-4 pb-4 pt-3 sm:px-5"><Sparkline values={trend} className="h-10" color={color} fill={!!accent} /></div> : <div className="h-4" />}
      {footer && <div className="border-t border-border px-4 py-3 text-sm text-fg-secondary sm:px-5">{footer}</div>}
    </>
  );

  if (!selectable) return <Card className={cn("flex flex-col justify-between", className)}>{body}</Card>;

  return (
    <Card
      className={cn(
        "flex flex-col justify-between transition-[box-shadow]",
        selected ? "ring-2" : "hover:ring-1 hover:ring-border-strong",
        className,
      )}
      style={selected ? ({ "--tw-ring-color": color ?? "var(--color-brand)" } as CSSProperties) : undefined}
    >
      <button type="button" aria-pressed={selected} onClick={onSelect} className="flex h-full flex-col justify-between text-left">
        {body}
      </button>
    </Card>
  );
}
