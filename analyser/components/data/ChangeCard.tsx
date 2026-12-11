"use client";

import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MenuItem, Popover } from "@/components/ui/Popover";

export type ChangeCardData = { id: string; date: string; tag: string; title: string; detail: string };

/**
 * One account change as a card: date, what kind of change, what was done and why.
 * The internal view lays these out in a row; the client app shows the same entries as a Timeline.
 */
export function ChangeCard({ change, onEdit, onDelete }: { change: ChangeCardData; onEdit?: () => void; onDelete?: () => void }) {
  const [month, day] = change.date.split(" ");
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="flex w-11 flex-col items-center rounded-md bg-surface-subdued py-1 ring-1 ring-border">
          <span className="tabular text-lg font-bold leading-tight text-fg">{day}</span>
          <span className="text-2xs font-semibold uppercase text-fg-secondary">{month}</span>
        </span>
        <span className="flex items-center gap-1">
          <Badge>{change.tag}</Badge>
          {(onEdit || onDelete) && (
            <Popover
              align="end"
              trigger={({ props }) => (
                <Button variant="tertiary" size="sm" iconOnly aria-label={`Actions for ${change.title}`} icon={<MoreHorizontal className="size-4" />} {...props} />
              )}
            >
              {(close) => (
                <>
                  {onEdit && (
                    <MenuItem
                      icon={<Pencil className="size-4" />}
                      onSelect={() => {
                        close();
                        onEdit();
                      }}
                    >
                      Edit
                    </MenuItem>
                  )}
                  {onDelete && (
                    <MenuItem
                      destructive
                      icon={<Trash2 className="size-4" />}
                      onSelect={() => {
                        close();
                        onDelete();
                      }}
                    >
                      Delete
                    </MenuItem>
                  )}
                </>
              )}
            </Popover>
          )}
        </span>
      </div>
      <div>
        <p className="heading-sub">{change.title}</p>
        {change.detail && <p className="caption mt-1">{change.detail}</p>}
      </div>
    </Card>
  );
}
