"use client";

import { BarChart3, Camera, FileText, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { connectionMeta, type Connection, type ConnectionId } from "@/lib/mock/admin";
import { connectionBadge } from "./status";

/** Letter marks for sources whose brand icons lucide doesn't ship. Neutral, like every other icon. */
function Letter({ children }: { children: string }) {
  return <span className="text-base font-bold leading-none">{children}</span>;
}

const icons: Record<ConnectionId, LucideIcon | string> = {
  facebook: "f",
  leadforms: FileText,
  instagram: Camera,
  google: "G",
  linkedin: "in",
  analytics: BarChart3,
};

export function SourceIcon({ id }: { id: ConnectionId }) {
  const I = icons[id];
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-md bg-surface-subdued text-fg-secondary ring-1 ring-border">
      {typeof I === "string" ? <Letter>{I}</Letter> : <I className="size-4" />}
    </span>
  );
}

/**
 * One connected source (Facebook page, Google Ads account…): what's linked, its health and the action
 * to fix or change it. Picking the account is a typed ID here until the OAuth flows exist.
 */
export function ConnectionRow({ connection, onChange }: { connection: Connection; onChange: (next: Connection) => void }) {
  const meta = connectionMeta[connection.id];
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(connection.detail ?? "");
  const badge = connectionBadge[connection.state];
  const broken = connection.state === "reauth" || connection.state === "error";

  const save = () => {
    if (!draft.trim()) return;
    onChange({ ...connection, detail: draft.trim(), state: "connected", lastSync: "just now" });
    setEditing(false);
  };

  return (
    <li className="rounded-lg border border-border">
      <div className="flex flex-wrap items-center gap-3 px-3 py-3 sm:flex-nowrap">
        <SourceIcon id={connection.id} />
        <div className="min-w-0 flex-1">
          <p className="heading-sub">{meta.name}</p>
          <p className="caption truncate">
            {connection.detail ?? meta.hint}
            {connection.lastSync && connection.state !== "none" && ` · Synced ${connection.lastSync}`}
          </p>
        </div>
        {connection.state !== "none" && <Badge tone={badge.tone}>{badge.label}</Badge>}
        {!editing &&
          (connection.state === "none" ? (
            <Button variant="primary" size="sm" onClick={() => setEditing(true)}>
              Connect
            </Button>
          ) : broken ? (
            <Button variant="primary" size="sm" onClick={() => onChange({ ...connection, state: "connected", lastSync: "just now" })}>
              Reconnect
            </Button>
          ) : (
            <Button size="sm" onClick={() => setEditing(true)}>
              Change
            </Button>
          ))}
      </div>
      {editing && (
        <div className="flex flex-col gap-2 border-t border-border bg-surface-subdued px-3 py-3 sm:flex-row sm:items-end">
          <Input
            label={connection.id === "google" ? "Customer ID" : connection.id === "leadforms" ? "Forms" : "Account"}
            placeholder={meta.hint}
            value={draft}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                save();
              }
            }}
            wrapperClassName="flex-1"
          />
          <div className="flex gap-2">
            <Button variant="tertiary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            {connection.state !== "none" && (
              <Button
                variant="tertiary"
                onClick={() => {
                  onChange({ id: connection.id, state: "none" });
                  setDraft("");
                  setEditing(false);
                }}
              >
                Disconnect
              </Button>
            )}
            <Button variant="primary" onClick={save} disabled={!draft.trim()}>
              Save
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}
