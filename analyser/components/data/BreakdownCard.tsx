import { ChevronRight, ListFilter } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Donut, type DonutSegment } from "@/components/charts/Donut";
import { Card, CardHeader } from "@/components/ui/Card";
import { Term } from "@/components/ui/Tooltip";

export type BreakdownRow = DonutSegment & { href?: string; display: string; meta?: string };

/**
 * Donut with centred total, plus a legend list with share and amount. Used for spend by channel, traffic sources, leads by source.
 */
export function BreakdownCard({
  title,
  definition,
  total,
  rows,
  filterLabel,
  viewAllHref,
  viewAllLabel = "View all",
  emptyText = "No data for this period",
}: {
  title: string;
  definition?: ReactNode;
  total: string;
  rows: BreakdownRow[];
  filterLabel?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  emptyText?: string;
}) {
  const sum = rows.reduce((t, r) => t + r.value, 0);
  return (
    <Card>
      <CardHeader
        divider
        title={definition ? <Term definition={definition}>{title}</Term> : title}
        action={
          filterLabel && (
            <span className="inline-flex items-center gap-1.5 text-base font-medium text-fg">
              <ListFilter className="size-4" />
              {filterLabel}
            </span>
          )
        }
      />
      <div className="flex flex-col items-center gap-6 px-4 py-6 sm:flex-row sm:gap-10 sm:px-8">
        <Donut
          segments={rows}
          size={180}
          thickness={22}
          label={`${title}: ${rows.map((r) => `${r.label} ${r.display}`).join(", ")}`}
          center={
            <span className="flex flex-col items-center">
              <span className="tabular text-xl font-bold">{total}</span>
              <span className="text-xs text-fg-secondary">Total</span>
            </span>
          }
        />
        <div className="w-full min-w-0 flex-1">
          {rows.length === 0 ? (
            <p className="py-4 text-base text-fg-secondary">{emptyText}</p>
          ) : (
            <ul className="divide-y divide-border">
              {rows.map((r) => {
                const inner = (
                  <>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base text-fg">{r.label}</span>
                      {r.meta && <span className="block truncate text-sm text-fg-secondary">{r.meta}</span>}
                    </span>
                    <span className="tabular text-sm font-semibold" style={{ color: r.color }}>{sum > 0 ? Math.round((r.value / sum) * 100) : 0}%</span>
                    <span className="tabular w-24 text-right text-base font-medium text-fg">{r.display}</span>
                    {r.href && <ChevronRight className="size-4 text-fg-secondary" />}
                  </>
                );
                return (
                  <li key={r.label}>
                    {r.href ? (
                      <Link href={r.href} className="-mx-2 flex items-center gap-3 rounded-md px-2 py-3 hover:bg-surface-hover">
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 py-3">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {viewAllHref && (
            <div className="flex justify-end pt-3">
              <Link href={viewAllHref} className="inline-flex items-center gap-1 text-base font-medium text-link hover:underline">
                {viewAllLabel}
                <ChevronRight className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
