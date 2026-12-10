import type { ReactNode } from "react";
import { Badge, type Tone } from "@/components/ui/Badge";

export type TimelineEntry = {
  id: string;
  tag: string;
  tagTone?: Tone;
  title: ReactNode;
  detail?: ReactNode;
  date?: string;
};

/** Account-change log grouped by month: what the agency changed and why. */
export function Timeline({ groups }: { groups: { label: string; entries: TimelineEntry[] }[] }) {
  return (
    <div className="flex flex-col gap-4">
      {groups.map((g) => (
        <section key={g.label}>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-secondary">{g.label}</h4>
          <ol className="flex flex-col divide-y divide-border">
            {g.entries.map((e) => (
              <li key={e.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={e.tagTone ?? "neutral"}>{e.tag}</Badge>
                  {e.date && <span className="text-sm text-fg-secondary">{e.date}</span>}
                </div>
                <p className="mt-1 text-base font-medium text-fg">{e.title}</p>
                {e.detail && <p className="text-sm text-fg-secondary">{e.detail}</p>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
