"use client";

import { Paperclip, Phone, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ChatBubble, QuickReply } from "@/components/data/ChatBubble";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { quickReplies, thread, type Message } from "@/lib/mock/client";

/** Client ↔ account-team chat. Sending is local until the messages API exists. */
export function MessagesView() {
  const [messages, setMessages] = useState<Message[]>(thread);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const time = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();
    setMessages((m) => [...m, { id: `local-${m.length}`, from: "me", text: t, time, status: "Sent" }]);
    setDraft("");
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-var(--spacing-topbar))] max-w-3xl flex-col px-4 py-4 sm:px-6 sm:py-6">
      <Card className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <Avatar initials="A" size="lg" square color="#1a1a1a" className="text-white" />
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-fg">Arcle Team</h1>
            <p className="text-sm text-fg-secondary">Your account team · replies within a few hours</p>
          </div>
          <Badge tone="success">Online</Badge>
          <Button iconOnly aria-label="Request a call" icon={<Phone className="size-4" />} onClick={() => send("Please call me")} />
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto bg-surface-subdued px-4 py-4 sm:px-5" aria-live="polite">
          <div className="mb-4 flex items-center gap-3 text-xs font-medium text-fg-secondary">
            <span className="h-px flex-1 bg-border" />
            Today
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="flex flex-col gap-3">
            {messages.map((m) => (
              <ChatBubble key={m.id} from={m.from} time={m.time} status={m.status} attachment={m.attachment}>
                {m.text}
              </ChatBubble>
            ))}
          </div>
          <div ref={end} />
        </div>

        <div className="border-t border-border px-4 py-3 sm:px-5">
          <div className="mb-3 flex flex-wrap gap-2">
            {quickReplies.map((q) => (
              <QuickReply key={q} onClick={() => send(q)}>
                {q}
              </QuickReply>
            ))}
          </div>
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <Button iconOnly variant="tertiary" aria-label="Attach a file" icon={<Paperclip className="size-4" />} />
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(draft);
                }
              }}
              rows={1}
              aria-label="Message"
              placeholder="Send your query and we’ll contact you at the earliest."
              className="max-h-32 min-h-9 flex-1 resize-none rounded-md border border-border-input bg-surface px-3 py-1.5 text-base text-fg placeholder:text-fg-disabled hover:border-fg-secondary focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
            <Button type="submit" variant="primary" iconOnly aria-label="Send" icon={<SendHorizontal className="size-4" />} disabled={!draft.trim()} />
          </form>
        </div>
      </Card>
    </div>
  );
}
