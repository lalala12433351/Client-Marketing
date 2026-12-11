import { ArrowRight, CircleAlert, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type Tone } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import { Stat } from "@/components/ui/Stat";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";

export type ClientCardProps = {
  name: string;
  initials: string;
  /** Industry, under the name. */
  meta: string;
  status: { label: string; tone: Tone };
  stats: { label: string; value: ReactNode; delta?: { value: number; label: string; goodWhen?: "up" | "down" } }[];
  /** Why the client needs attention; shown in place of nothing when empty. */
  reasons?: { id: string; text: string }[];
  /** "Updated 2h ago", "Paused Dec 2". */
  updated: string;
  href: string;
  messagesHref: string;
  unread?: number;
  /** Extra controls beside the messages button, such as a menu. */
  actions?: ReactNode;
  /** Deactivated: figures are dimmed, since they no longer update. */
  inactive?: boolean;
};

/** One client workspace in the internal client list: who, how it's doing, and what needs a look. */
export function ClientCard({ name, initials, meta, status, stats, reasons = [], updated, href, messagesHref, unread = 0, actions, inactive }: ClientCardProps) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-start gap-3 px-4 pt-4 sm:px-5">
        <Avatar initials={initials} size="lg" className={inactive ? "opacity-50 grayscale" : undefined} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <Link href={href} className="heading-sub min-w-0 truncate hover:underline">
              {name}
            </Link>
            <Badge tone={status.tone}>{status.label}</Badge>
          </div>
          <p className="caption truncate">{meta}</p>
        </div>
        <div className="-mr-1.5 flex items-center">
        <Tooltip content={unread ? `${unread} unanswered` : "Messages"}>
          <LinkButton
            href={messagesHref}
            variant="tertiary"
            size="sm"
            iconOnly
            aria-label={unread ? `Messages, ${unread} unanswered` : "Messages"}
            className="relative rounded-full"
            icon={<MessageCircle className="size-4" />}
          >
            {unread > 0 && (
              <span className="tabular absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-critical px-1 text-center text-2xs font-semibold leading-4 text-white">
                {unread}
              </span>
            )}
          </LinkButton>
        </Tooltip>
        {actions}
        </div>
      </div>

      <div className={cn("grid grid-cols-3 gap-3 px-4 pt-4 sm:px-5", inactive && "opacity-50")}>
        {stats.map((s) => (
          <div key={s.label}>
            <Stat label={s.label} value={s.value} />
            {s.delta && <Delta value={s.delta.value} label={s.delta.label} goodWhen={s.delta.goodWhen} />}
          </div>
        ))}
      </div>

      {reasons.length > 0 && (
        <ul className="mx-4 mt-4 flex flex-col gap-1 rounded-md bg-critical-bg px-3 py-2 sm:mx-5">
          {reasons.map((r) => (
            <li key={r.id} className="flex items-start gap-2 text-sm text-fg">
              <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-critical" />
              {r.text}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 px-4 pb-4 pt-4 sm:px-5">
        <span className="caption">{updated}</span>
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-link hover:text-link-hover hover:underline">
          Open dashboard <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </Card>
  );
}
