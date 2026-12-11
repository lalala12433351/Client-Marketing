"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DateInput, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { TODAY_ISO } from "@/lib/admin/store";
import { CHANGE_TAGS } from "@/lib/mock/admin";
import type { AccountChange } from "@/lib/mock/client";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "Dec 5" → an ISO date in the data year; falls back to today. */
function toIso(label: string) {
  const [m, d] = label.split(" ");
  const mi = MONTHS.indexOf(m);
  if (mi < 0 || !Number(d)) return TODAY_ISO;
  return `${TODAY_ISO.slice(0, 4)}-${String(mi + 1).padStart(2, "0")}-${String(Number(d)).padStart(2, "0")}`;
}

/** Log or edit one change to a client's accounts. It shows on the client's Overview timeline. */
export function AccountChangeModal({
  open,
  change,
  onClose,
  onSave,
}: {
  open: boolean;
  change?: AccountChange;
  onClose: () => void;
  onSave: (c: AccountChange) => void;
}) {
  const [date, setDate] = useState(change ? toIso(change.date) : TODAY_ISO);
  const [tag, setTag] = useState(change?.tag ?? CHANGE_TAGS[0]);
  const [title, setTitle] = useState(change?.title ?? "");
  const [detail, setDetail] = useState(change?.detail ?? "");
  const [error, setError] = useState<string>();

  const save = () => {
    if (!title.trim()) {
      setError("Say what changed");
      return;
    }
    const [, m, d] = date.split("-").map(Number);
    onSave({
      id: change?.id ?? `c-${Date.now()}`,
      month: LONG[m - 1],
      date: `${MONTHS[m - 1]} ${d}`,
      tag,
      title: title.trim(),
      detail: detail.trim(),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={change ? "Edit account change" : "Create account change"}
      description="Clients see these on their Overview, newest first."
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save}>
            {change ? "Save" : "Add change"}
          </Button>
        </>
      }
    >
      <form
        noValidate
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <DateInput label="Date" value={date} max={TODAY_ISO} onChange={(e) => setDate(e.target.value || TODAY_ISO)} />
        <Select label="Type" value={tag} onChange={(e) => setTag(e.target.value)} options={CHANGE_TAGS.map((t) => ({ value: t, label: t }))} />
        <Input
          wrapperClassName="sm:col-span-2"
          label="What changed"
          value={title}
          autoFocus
          onChange={(e) => {
            setTitle(e.target.value);
            setError(undefined);
          }}
          error={error}
          placeholder="Moved ₹40,000 from Google Display to Meta Reels"
        />
        <Textarea
          wrapperClassName="sm:col-span-2"
          label="Why"
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="Display leads cost ₹900 each vs ₹320 on Reels"
          help="One line the client will understand without asking."
        />
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}
