import type { ReactNode } from "react";
import { ProgressRing } from "@/components/charts/Donut";
import { Card, CardSection } from "@/components/ui/Card";

/**
 * Plain card with a title, optional big value, body copy and a footer row
 * (often a progress ring + caption, or a link action).
 */
export function StatCard({
  title,
  value,
  children,
  progress,
  footer,
}: {
  title: ReactNode;
  value?: ReactNode;
  children?: ReactNode;
  /** 0–1; shows a ring next to the footer text. */
  progress?: number;
  footer?: ReactNode;
}) {
  return (
    <Card className="flex flex-col">
      <CardSection className="flex-1">
        <h3 className="text-base font-semibold text-fg">{title}</h3>
        {value != null && <p className="tabular mt-1 text-2xl font-bold tracking-tight">{value}</p>}
        {children && <div className="mt-2 text-base text-fg-secondary">{children}</div>}
      </CardSection>
      {footer && (
        <div className="mx-4 flex items-center gap-3 border-t border-border py-4 text-base text-fg-secondary sm:mx-5">
          {progress != null && <ProgressRing value={progress} size={22} thickness={5} />}
          <div className="min-w-0 flex-1">{footer}</div>
        </div>
      )}
    </Card>
  );
}
