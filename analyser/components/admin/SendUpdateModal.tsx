"use client";

import { useState } from "react";
import { AiSummary } from "@/components/data/AiSummary";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card, CardSection } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Field";
import { FormSection, Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useAdminStore } from "@/lib/admin/store";
import type { AdminClient } from "@/lib/mock/admin";
import type { ClientData } from "@/lib/mock/clientData";

/**
 * The monthly note to a client: the manager's message and the AI summary they read first.
 * Edit, check it as the client will see it, then publish to their Overview and inbox.
 */
export function SendUpdateModal({ open, onClose, client, data }: { open: boolean; onClose: () => void; client: AdminClient; data: ClientData }) {
  const { dispatch } = useAdminStore();
  const toast = useToast();
  const current = data.overview.managerNote;
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [note, setNote] = useState(client.edits.note?.text ?? (current.text === "No update sent this month yet." ? "" : current.text));
  const [next, setNext] = useState(current.next);
  const [summary, setSummary] = useState(data.overview.ai.paragraphs.join("\n\n"));
  const [error, setError] = useState<string>();
  const paragraphs = summary.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  const publish = () => {
    if (!note.trim()) {
      setError("Write what you changed or what’s next");
      setTab("edit");
      return;
    }
    dispatch({ type: "publishUpdate", id: client.id, note: { text: note.trim(), next: next.trim() }, ai: paragraphs });
    toast(`Update sent to ${client.name}. ${client.contact.firstName} gets an email.`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Send update"
      description={`Shows at the top of ${client.name}’s Overview and in their messages.`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={publish}>
            Publish update
          </Button>
        </>
      }
    >
      <SegmentedControl
        label="Mode"
        className="mb-4"
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        items={[
          { id: "edit", label: "Write" },
          { id: "preview", label: "Preview as client" },
        ]}
      />
      {tab === "edit" ? (
        <>
          <FormSection title="Note from you" description="What you changed this month and why, in a sentence or two.">
            <Textarea
              wrapperClassName="sm:col-span-2"
              aria-label="Note"
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setError(undefined);
              }}
              error={error}
              placeholder="Moved ₹40,000 into Meta Reels for December, where leads cost ₹320."
            />
            <Input
              wrapperClassName="sm:col-span-2"
              label="Next step"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              placeholder="Next review call Thu, Dec 11 at 4:00 PM."
            />
          </FormSection>
          <FormSection title="AI summary" description="Drafted from this period’s numbers. Edit anything that reads wrong.">
            <Textarea
              wrapperClassName="sm:col-span-2"
              aria-label="AI summary"
              rows={9}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              help="A blank line starts a new paragraph. Wrap key figures in **double asterisks** to bold them."
            />
          </FormSection>
        </>
      ) : (
        <div className="flex flex-col gap-4 rounded-lg bg-canvas p-4">
          <AiSummary paragraphs={paragraphs} updated="Updated just now" />
          <Card>
            <CardSection className="flex items-center gap-3">
              <Avatar initials={data.manager.initials} size="lg" />
              <p className="min-w-0 flex-1 text-base text-fg">
                <span className="font-semibold">{client.manager}:</span> {note || <span className="text-fg-disabled">Your note</span>}{" "}
                {next && <span className="text-fg-secondary">{next}</span>}
              </p>
            </CardSection>
          </Card>
        </div>
      )}
    </Modal>
  );
}
