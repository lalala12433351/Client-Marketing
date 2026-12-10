"use client";

import { ArrowUp, Paperclip, Phone, Smile, X } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { ChatBubble, DayDivider, type ChatQuote } from "@/components/data/ChatBubble";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { thread, type Message } from "@/lib/mock/client";

type ChatMessage = Message & { reactions?: string[]; quote?: ChatQuote };

const TEAM = "Arcle Team";
const EMOJI = ["😀", "😂", "😊", "😍", "🙏", "👍", "👏", "🙌", "🔥", "🎉", "💯", "✅", "❤️", "🤔", "😅", "👀"];

const iconButton =
  "grid size-10 shrink-0 place-items-center rounded-full text-chat-meta transition-colors hover:bg-surface-hover hover:text-fg";

function nowLabel() {
  return new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();
}

function fileMeta(file: File) {
  const ext = file.name.split(".").pop()?.toUpperCase() ?? "File";
  const kb = file.size / 1024;
  return `${ext} · ${kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`}`;
}

/** Full-page client ↔ account-team chat. Sending is local until the messages API exists. */
export function MessagesView() {
  const [messages, setMessages] = useState<ChatMessage[]>(thread);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<ChatQuote | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const emojiBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  useEffect(() => {
    if (!emojiOpen) return;
    const close = (e: MouseEvent) => {
      if (!emojiBox.current?.contains(e.target as Node)) setEmojiOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [emojiOpen]);

  const push = (m: Omit<ChatMessage, "id" | "from" | "time" | "status">) => {
    setMessages((all) => [
      ...all,
      { id: `local-${all.length}`, from: "me", time: nowLabel(), status: "Sent", quote: replyTo ?? undefined, ...m },
    ]);
    setReplyTo(null);
  };

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    push({ text: t });
    setDraft("");
    input.current?.focus();
  };

  const react = (id: string, emoji: string) =>
    setMessages((all) =>
      all.map((m) => {
        if (m.id !== id) return m;
        const has = m.reactions?.includes(emoji);
        return { ...m, reactions: has ? m.reactions!.filter((r) => r !== emoji) : [...(m.reactions ?? []), emoji] };
      }),
    );

  const reply = (m: ChatMessage) => {
    setReplyTo({ author: m.from === "me" ? "You" : TEAM, text: m.text ?? m.attachment?.name ?? "" });
    input.current?.focus();
  };

  const canSend = draft.trim().length > 0;

  return (
    <div className="flex h-[calc(100dvh-var(--spacing-topbar))] flex-col bg-chat-bg">
      <header className="flex shrink-0 items-center gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6">
        <Avatar initials="AT" size="lg" />
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold leading-6 text-fg">{TEAM}</h1>
          <p className="truncate text-sm text-chat-meta">Online · usually replies within a few hours</p>
        </div>
        <button type="button" aria-label="Request a call" className={iconButton} onClick={() => send("Please call me")}>
          <Phone className="size-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6" aria-live="polite">
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const next = messages[i + 1];
          const day = m.day ?? "Today";
          const newDay = !prev || (prev.day ?? "Today") !== day;
          return (
            <Fragment key={m.id}>
              {newDay && <DayDivider>{day}</DayDivider>}
              <ChatBubble
                from={m.from}
                time={m.time}
                status={m.status}
                attachment={m.attachment}
                quote={m.quote}
                reactions={m.reactions}
                first={newDay || prev.from !== m.from}
                last={!next || next.from !== m.from || (next.day ?? "Today") !== day}
                onReact={(e) => react(m.id, e)}
                onReply={() => reply(m)}
              >
                {m.text}
              </ChatBubble>
            </Fragment>
          );
        })}
        <div ref={end} />
      </div>

      <div className="shrink-0 border-t border-border bg-surface px-4 pb-3 pt-3 sm:px-6">
        {replyTo && (
          <div className="mb-2 flex items-start gap-3 rounded-lg border-l-2 border-chat-out bg-chat-bg px-3 py-2 sm:ml-[5.5rem]">
            <div className="min-w-0 flex-1 text-sm">
              <span className="block text-xs font-semibold text-fg">Replying to {replyTo.author}</span>
              <span className="block truncate text-fg-secondary">{replyTo.text}</span>
            </div>
            <button type="button" aria-label="Cancel reply" onClick={() => setReplyTo(null)} className="text-chat-meta hover:text-fg">
              <X className="size-4" />
            </button>
          </div>
        )}

        <form
          className="flex items-end gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <input
            ref={file}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) push({ attachment: { name: f.name, meta: fileMeta(f) } });
              e.target.value = "";
            }}
          />
          <button type="button" aria-label="Attach a file" className={iconButton} onClick={() => file.current?.click()}>
            <Paperclip className="size-5" />
          </button>
          <div ref={emojiBox} className="relative">
            <button
              type="button"
              aria-label="Emoji"
              aria-expanded={emojiOpen}
              className={cn(iconButton, emojiOpen && "bg-surface-hover text-fg")}
              onClick={() => setEmojiOpen((o) => !o)}
            >
              <Smile className="size-5" />
            </button>
            {emojiOpen && (
              <div className="absolute bottom-full left-0 z-20 mb-2 grid w-64 animate-pop-in grid-cols-8 gap-0.5 rounded-xl border border-border bg-surface p-2 shadow-popover">
                {EMOJI.map((e) => (
                  <button
                    key={e}
                    type="button"
                    className="grid size-7 place-items-center rounded-md text-lg hover:bg-surface-hover"
                    onClick={() => {
                      setDraft((d) => d + e);
                      input.current?.focus();
                    }}
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>
          <textarea
            ref={input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
              if (e.key === "Escape") setReplyTo(null);
            }}
            rows={1}
            aria-label={`Message ${TEAM}`}
            placeholder={`Message ${TEAM}`}
            className="field-sizing-content ml-1 max-h-40 min-h-11 flex-1 resize-none rounded-2xl border border-border-strong bg-surface px-4 py-2.5 text-base leading-6 text-fg transition-[border-color,box-shadow] placeholder:text-chat-meta hover:border-fg-disabled focus:border-chat-out focus:outline-none focus:ring-4 focus:ring-chat-out/10"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!canSend}
            className={cn(
              "ml-1 grid size-11 shrink-0 place-items-center rounded-full text-white transition-colors",
              canSend ? "bg-chat-out hover:bg-chat-out-hover" : "bg-chat-send-disabled",
            )}
          >
            <ArrowUp className="size-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
