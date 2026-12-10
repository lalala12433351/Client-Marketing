import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Message in the client ↔ account-team thread. */
export function ChatBubble({
  from,
  children,
  time,
  status,
  attachment,
}: {
  from: "me" | "them";
  children?: ReactNode;
  time: string;
  status?: string;
  attachment?: { name: string; meta: string; href?: string };
}) {
  const mine = from === "me";
  return (
    <div className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start")}>
      {children && (
        <div
          className={cn(
            "max-w-[min(32rem,85%)] rounded-xl px-3.5 py-2 text-base",
            mine ? "rounded-br-sm bg-primary text-primary-fg" : "rounded-bl-sm bg-surface text-fg shadow-card",
          )}
        >
          {children}
        </div>
      )}
      {attachment && (
        <a
          href={attachment.href ?? "#"}
          className="flex max-w-xs items-center gap-3 rounded-xl bg-surface px-3 py-2.5 shadow-card hover:bg-surface-hover"
        >
          <span className="grid size-9 place-items-center rounded-md bg-critical-bg text-critical">
            <FileText className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-base font-medium">{attachment.name}</span>
            <span className="block text-sm text-fg-secondary">{attachment.meta}</span>
          </span>
        </a>
      )}
      <span className="px-1 text-xs text-fg-secondary">
        {time}
        {status && ` · ${status}`}
      </span>
    </div>
  );
}

/** Quick-reply chip under the composer. */
export function QuickReply({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-8 rounded-full bg-surface px-3 text-sm font-medium text-fg shadow-card hover:bg-surface-hover"
    >
      {children}
    </button>
  );
}
