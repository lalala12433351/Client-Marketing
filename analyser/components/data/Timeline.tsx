import type { ReactNode } from "react";

export type TimelineEntry = {
  id: string;
  date: string;
  title: ReactNode;
  detail?: ReactNode;
};

/** Account-change log: a date gutter on the left, what changed and why on the right. */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="flex flex-col divide-y divide-border">
      {entries.map((e) => (
        <li key={e.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 py-3 first:pt-0 last:pb-0">
          <span className="pt-px text-sm tabular-nums text-fg-secondary">{e.date}</span>
          <div className="min-w-0">
            <p className="text-base font-medium text-fg">{e.title}</p>
            {e.detail && <p className="mt-0.5 text-sm text-fg-secondary">{e.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
