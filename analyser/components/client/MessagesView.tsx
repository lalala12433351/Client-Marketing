"use client";

import { useState } from "react";
import { Conversation } from "@/components/data/Conversation";
import { Page } from "@/components/shell/AppShell";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Banner } from "@/components/ui/Feedback";
import { Select } from "@/components/ui/Field";
import { List, ListItem } from "@/components/ui/List";
import { channels, thread, type ChannelId, type Message } from "@/lib/mock/client";

const TEAM = "Arcle Team";

const campaigns = (Object.keys(channels) as ChannelId[]).flatMap((id) => channels[id]!.campaigns.map((c) => c.name));

type Template = {
  id: string;
  title: string;
  description: string;
  /** One choice the client fills in; the message is built from it. */
  field?: { label: string; options: string[] };
  message: (value: string) => string;
};

/** The only requests a client can send. Each one maps to a task the team already handles. */
const TEMPLATES: Template[] = [
  {
    id: "call",
    title: "Request a call",
    description: "Someone from the team calls you at a time that suits you.",
    field: { label: "When", options: ["Today", "Tomorrow morning", "Tomorrow afternoon", "This week"] },
    message: (v) => `Please call me ${v.toLowerCase()}.`,
  },
  {
    id: "report",
    title: "Send me a report",
    description: "A PDF summary of spend, leads and sales.",
    field: { label: "Period", options: ["Last 7 days", "Last 30 days", "This month", "Last month"] },
    message: (v) => `Please send me a performance report for ${v.toLowerCase()}.`,
  },
  {
    id: "pause",
    title: "Pause a campaign",
    description: "Stop spending on one campaign until you ask to restart it.",
    field: { label: "Campaign", options: campaigns },
    message: (v) => `Please pause “${v}”.`,
  },
  {
    id: "budget",
    title: "Increase a budget",
    description: "Put more money behind a campaign that’s working.",
    field: { label: "Campaign", options: campaigns },
    message: (v) => `I’d like to increase the budget on “${v}”. Please suggest an amount.`,
  },
  {
    id: "leads",
    title: "Flag poor-quality leads",
    description: "Leads aren’t answering or aren’t the right fit.",
    field: { label: "Channel", options: (Object.keys(channels) as ChannelId[]).map((id) => channels[id]!.name) },
    message: (v) => `Leads from ${v} aren’t converting well. Can you take a look?`,
  },
];

function nowLabel() {
  return new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();
}

/** Client → account team requests, picked from fixed templates. Sending is local until the messages API exists. */
export function MessagesView() {
  const [messages, setMessages] = useState<Message[]>(thread);
  const [selected, setSelected] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const template = TEMPLATES.find((t) => t.id === selected);
  const value = template ? (values[template.id] ?? template.field?.options[0] ?? "") : "";
  const preview = template?.message(value);

  const send = () => {
    if (!preview) return;
    setMessages((all) => [...all, { id: `local-${all.length}`, from: "me", time: nowLabel(), status: "Sent", text: preview }]);
    setSelected(null);
    setSent(true);
  };

  return (
    <Page title="Messages">
      {sent && (
        <Banner tone="success" title="Request sent">
          {TEAM} will reply here.
        </Banner>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader title="New request" description="Pick what you need and we’ll take it from there." divider />
          <List>
            {TEMPLATES.map((t) => {
              const active = t.id === selected;
              return (
                <ListItem
                  key={t.id}
                  title={t.title}
                  description={t.description}
                  selected={active}
                  onSelect={() => {
                    setSelected(active ? null : t.id);
                    setSent(false);
                  }}
                >
                      {t.field && (
                        <Select
                          label={t.field.label}
                          value={value}
                          onChange={(e) => setValues((v) => ({ ...v, [t.id]: e.target.value }))}
                          options={t.field.options.map((o) => ({ value: o, label: o }))}
                        />
                      )}
                      <div className="rounded-md border border-border bg-surface px-3 py-2.5">
                        <p className="caption">Message</p>
                        <p className="mt-0.5 text-base text-fg">{preview}</p>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="tertiary" onClick={() => setSelected(null)}>
                          Cancel
                        </Button>
                        <Button variant="primary" onClick={send}>
                          Send to {TEAM}
                        </Button>
                      </div>
                </ListItem>
              );
            })}
          </List>
        </Card>

        <Card>
          <CardHeader title="Conversation" description={TEAM} divider />
          <Conversation messages={messages} names={{ me: "You", them: TEAM }} />
        </Card>
      </div>
    </Page>
  );
}
