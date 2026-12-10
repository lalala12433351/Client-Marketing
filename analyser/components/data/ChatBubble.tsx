import { Download, FileText, Reply } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const REACTIONS = ["👍", "❤️", "😂"] as const;

export type ChatQuote = { author: string; text: string };

/**
 * One message in the client ↔ account-team thread.
 * Own messages are navy on the right, the team's are white on the left. The
 * time sits under the last bubble of a run; hovering a bubble shows quick
 * reactions and reply.
 */
export function ChatBubble({
  from,
  children,
  time,
  status,
  attachment,
  quote,
  reactions,
  first = true,
  last = true,
  onReact,
  onReply,
}: {
  from: "me" | "them";
  children?: ReactNode;
  time: string;
  status?: string;
  attachment?: { name: string; meta: string; href?: string };
  quote?: ChatQuote;
  reactions?: string[];
  /** First message in a run from the same sender: adds space above. */
  first?: boolean;
  /** Last message in a run: shows the time underneath. */
  last?: boolean;
  onReact?: (emoji: string) => void;
  onReply?: () => void;
}) {
  const mine = from === "me";

  return (
    <div className={cn("group/msg flex flex-col", mine ? "items-end" : "items-start", first ? "mt-4 first:mt-0" : "mt-1")}>
      <div className={cn("relative flex max-w-[min(36rem,78%)] items-center gap-2", mine && "flex-row-reverse")}>
        <div
          title={time}
          className={cn(
            "min-w-0 rounded-2xl text-base leading-6",
            mine ? "bg-chat-out text-white" : "border border-border bg-chat-in text-fg shadow-bubble",
            attachment ? "p-1.5" : "px-4 py-2.5",
          )}
        >
          {quote && (
            <div
              className={cn(
                "mb-1.5 rounded-lg border-l-2 px-2.5 py-1.5 text-sm",
                mine ? "border-white/50 bg-white/10 text-white/80" : "border-chat-out bg-chat-bg text-fg-secondary",
              )}
            >
              <span className={cn("block text-xs font-semibold", mine ? "text-white" : "text-fg")}>{quote.author}</span>
              <span className="line-clamp-2">{quote.text}</span>
            </div>
          )}
          {attachment && (
            <a
              href={attachment.href ?? "#"}
              className={cn(
                "flex min-w-64 items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                mine ? "hover:bg-white/10" : "hover:bg-chat-bg",
              )}
            >
              <FileText className={cn("size-8 shrink-0", mine ? "text-white/80" : "text-fg-secondary")} strokeWidth={1.5} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-medium">{attachment.name}</span>
                <span className={cn("block text-xs", mine ? "text-white/70" : "text-chat-meta")}>{attachment.meta}</span>
              </span>
              <Download className={cn("size-4 shrink-0", mine ? "text-white/70" : "text-chat-meta")} />
            </a>
          )}
          {children && <p className="whitespace-pre-wrap break-words">{children}</p>}
        </div>

        {(onReact || onReply) && (
          <div
            className={cn(
              "flex shrink-0 items-center gap-0.5 rounded-full border border-border bg-surface p-0.5 shadow-popover",
              "invisible opacity-0 transition-opacity duration-100 group-hover/msg:visible group-hover/msg:opacity-100 group-focus-within/msg:visible group-focus-within/msg:opacity-100",
            )}
          >
            {onReact &&
              REACTIONS.map((e) => (
                <button
                  key={e}
                  type="button"
                  aria-label={`React ${e}`}
                  aria-pressed={reactions?.includes(e)}
                  onClick={() => onReact(e)}
                  className={cn(
                    "grid size-7 place-items-center rounded-full text-base transition-transform hover:scale-110 hover:bg-surface-hover",
                    reactions?.includes(e) && "bg-chat-pill",
                  )}
                >
                  {e}
                </button>
              ))}
            {onReply && (
              <button
                type="button"
                aria-label="Reply"
                onClick={onReply}
                className="grid size-7 place-items-center rounded-full text-chat-meta hover:bg-surface-hover hover:text-fg"
              >
                <Reply className="size-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {reactions && reactions.length > 0 && (
        <div className={cn("relative z-[1] -mt-1.5 flex gap-0.5 rounded-full border border-border bg-surface px-1.5 py-0.5 text-sm shadow-bubble", mine ? "mr-3" : "ml-3")}>
          {reactions.map((r) => (
            <button key={r} type="button" aria-label={`Remove ${r}`} onClick={() => onReact?.(r)}>
              {r}
            </button>
          ))}
        </div>
      )}

      {last && (
        <span className="mt-1 px-1 text-xs text-chat-meta">
          {time}
          {mine && status && ` · ${status}`}
        </span>
      )}
    </div>
  );
}

/** Date divider between days: "Today", "6 Dec 2026". */
export function DayDivider({ children }: { children: ReactNode }) {
  return (
    <div className="my-5 flex justify-center first:mt-0">
      <span className="rounded-full bg-chat-pill px-3 py-1 text-xs font-medium text-chat-meta">{children}</span>
    </div>
  );
}
