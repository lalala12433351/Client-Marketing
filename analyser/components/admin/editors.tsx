"use client";

import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Popover } from "@/components/ui/Popover";
import { Tooltip } from "@/components/ui/Tooltip";
import { formatCurrency } from "@/lib/format";

/**
 * Assign tags to one ad: tick existing tags or create a new one. Tags are what clients filter ads by.
 * Opens a small modal rather than a popover, since it lives inside a scrolling table.
 */
export function TagEditor({
  label,
  value,
  options,
  onChange,
}: {
  /** The ad's name, shown as the modal title. */
  label: string;
  value: string[];
  options: string[];
  onChange: (next: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const all = [...new Set([...options, ...value])].sort((a, b) => a.localeCompare(b));
  const toggle = (t: string) => onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t]);
  const create = () => {
    const t = draft.trim();
    if (!t) return;
    if (!value.includes(t)) onChange([...value, t]);
    setDraft("");
  };

  return (
    <>
      <Tooltip content="Edit tags">
        <Button variant="tertiary" size="sm" iconOnly aria-label={`Edit tags for ${label}`} icon={<Pencil className="size-3.5" />} onClick={() => setOpen(true)} />
      </Tooltip>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="sm"
        title="Tags"
        description={label}
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <div className="grid grid-cols-2 gap-2">
          {all.map((t) => (
            <Checkbox key={t} label={t} checked={value.includes(t)} onChange={() => toggle(t)} />
          ))}
        </div>
        <form
          className="mt-4 flex gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
        >
          <Input aria-label="New tag" placeholder="New tag" value={draft} onChange={(e) => setDraft(e.target.value)} wrapperClassName="flex-1" />
          <Button type="submit" icon={<Plus className="size-4" />} disabled={!draft.trim()}>
            Add
          </Button>
        </form>
      </Modal>
    </>
  );
}

/** Edit a channel's monthly ad budget in place. */
export function BudgetEditor({ value, onSave }: { value: number; onSave: (v: number) => void }) {
  const [draft, setDraft] = useState(String(value));
  const n = Number(draft.replace(/[^\d]/g, ""));
  const valid = Number.isFinite(n) && n >= 1000;

  return (
    <Popover
      align="end"
      className="w-72 p-3"
      trigger={({ props }) => (
        <Tooltip content="Edit monthly budget">
          <Button variant="tertiary" size="sm" iconOnly aria-label="Edit monthly budget" icon={<Pencil className="size-3.5" />} {...props} />
        </Tooltip>
      )}
    >
      {(close) => (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) return;
            onSave(n);
            close();
          }}
        >
          <Input
            label="Monthly budget"
            prefix="₹"
            inputMode="numeric"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            error={draft && !valid ? "Enter at least ₹1,000" : undefined}
            help={valid ? `Client sees ${formatCurrency(n)} as this month’s budget` : undefined}
          />
          <div className="flex justify-end gap-2">
            <Button variant="tertiary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!valid}>
              Save
            </Button>
          </div>
        </form>
      )}
    </Popover>
  );
}
