"use client";

import { Inbox, Send } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Conversation } from "@/components/data/Conversation";
import { Page } from "@/components/shell/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardSection } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/Feedback";
import { Textarea } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useAdminStore } from "@/lib/admin/store";
import { cn } from "@/lib/cn";
import { initials, unreadCount, type AdminClient } from "@/lib/mock/admin";

const QUICK_REPLIES = ["On it, I’ll get back to you today.", "Done. You’ll see the change in tomorrow’s numbers.", "I’ll call you this afternoon."];

/** Client requests from every workspace, unanswered first, with a reply box. The team side of Messages. */
export function InboxView() {
  const { clients, dispatch } = useAdminStore();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [filter, setFilter] = useState<"unanswered" | "all">("all");
  const [draft, setDraft] = useState("");

  const threads = clients
    .filter((c) => c.messages.length && c.status !== "Archived")
    .map((c) => ({ c, unread: unreadCount(c), last: c.messages.at(-1)! }))
    .sort((a, b) => b.unread - a.unread);
  const shown = filter === "unanswered" ? threads.filter((t) => t.unread) : threads;
  const selectedId = params.get("client") ?? shown[0]?.c.id;
  const selected = clients.find((c) => c.id === selectedId);
  const unanswered = threads.filter((t) => t.unread).length;

  const send = (text: string, c: AdminClient) => {
    if (!text.trim()) return;
    dispatch({ type: "reply", id: c.id, text: text.trim() });
    setDraft("");
    // Keep this thread open: once answered it no longer sorts first.
    if (!params.get("client")) router.replace(`/admin/inbox?client=${c.id}`, { scroll: false });
    toast(`Reply sent to ${c.contact.firstName}`);
  };

  return (
    <Page title="Inbox" description={unanswered ? `${unanswered} waiting for a reply` : "All caught up"}>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card>
          <CardSection className="border-b border-border py-3">
            <SegmentedControl
              label="Show"
              value={filter}
              onChange={(v) => setFilter(v as typeof filter)}
              items={[
                { id: "all", label: "All", count: threads.length },
                { id: "unanswered", label: "Unanswered", count: unanswered },
              ]}
            />
          </CardSection>
          {shown.length ? (
            <ul className="divide-y divide-border">
              {shown.map(({ c, unread, last }) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => router.replace(`/admin/inbox?client=${c.id}`, { scroll: false })}
                    aria-current={c.id === selectedId || undefined}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors sm:px-5",
                      c.id === selectedId ? "bg-surface-subdued" : "hover:bg-surface-hover",
                    )}
                  >
                    <Avatar initials={initials(c.name)} size="md" square />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={cn("truncate text-base", unread ? "font-semibold text-fg" : "font-medium text-fg")}>{c.name}</span>
                        <span className="caption tabular shrink-0">{last.day && last.day !== "Today" ? last.day : last.time}</span>
                      </span>
                      <span className="flex items-center justify-between gap-2">
                        <span className={cn("block truncate text-sm", unread ? "text-fg" : "text-fg-secondary")}>
                          {last.from === "them" ? "You: " : `${c.contact.firstName}: `}
                          {last.text ?? last.attachment?.name}
                        </span>
                        {unread > 0 && (
                          <span className="tabular shrink-0 rounded-md bg-critical px-1.5 text-xs font-semibold text-white">{unread}</span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Inbox} title="Nothing waiting" description="Every client request has a reply." />
          )}
        </Card>

        {selected ? (
          <Card>
            <CardHeader
              divider
              title={selected.name}
              description={`${selected.contact.firstName} · ${selected.contact.email}`}
              action={
                <Link href={`/admin/clients/${selected.id}`} className="text-sm font-semibold text-link hover:underline">
                  Open dashboard
                </Link>
              }
            />
            {selected.messages.length ? (
              <Conversation messages={selected.messages} names={{ me: selected.contact.firstName, them: "Arcle Team" }} />
            ) : (
              <EmptyState title="No messages yet" description={`Start the conversation with ${selected.contact.firstName}.`} />
            )}
            <form
              className="flex flex-col gap-2 border-t border-border px-4 py-3 sm:px-5"
              onSubmit={(e) => {
                e.preventDefault();
                send(draft, selected);
              }}
            >
              <div className="flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((q) => (
                  <Button key={q} size="sm" variant="tertiary" className="bg-surface-subdued" onClick={() => setDraft(q)}>
                    {q}
                  </Button>
                ))}
              </div>
              <Textarea
                aria-label={`Reply to ${selected.contact.firstName}`}
                placeholder={`Reply to ${selected.contact.firstName}…`}
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    send(draft, selected);
                  }
                }}
              />
              <div className="flex items-center justify-between gap-3">
                <span className="caption">⌘ Enter to send. {selected.contact.firstName} also gets an email.</span>
                <Button type="submit" variant="primary" icon={<Send className="size-4" />} disabled={!draft.trim()}>
                  Send
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <Card>
            <EmptyState icon={Inbox} title="Pick a conversation" />
          </Card>
        )}
      </div>
    </Page>
  );
}
