"use client";

import { KeyRound, Mail, Pencil } from "lucide-react";
import { useState } from "react";
import { Page } from "@/components/shell/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardSection } from "@/components/ui/Card";
import { Stat } from "@/components/ui/Stat";
import { useToast } from "@/components/ui/Toast";
import { useAdminStore } from "@/lib/admin/store";
import { formatCurrency } from "@/lib/format";
import { connectionCounts, formatDate, type ConnectionId } from "@/lib/mock/admin";
import { ConnectionRow } from "./ConnectionRow";
import { CreateWorkspaceModal } from "./CreateWorkspaceModal";
import { useWorkspaceClient } from "./useWorkspaceClient";

const SOURCES: ConnectionId[] = ["facebook", "leadforms", "instagram", "google", "linkedin", "analytics"];

/** Everything set up when the workspace was created, editable later: details, login, connected accounts. */
export function SettingsView() {
  const client = useWorkspaceClient();
  const { dispatch } = useAdminStore();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const counts = connectionCounts(client);

  return (
    <Page title="Workspace settings">
      <Card>
        <CardHeader
          divider
          title="Workspace details"
          action={
            <Button icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>
              Edit
            </Button>
          }
        />
        <CardSection className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label="Industry" value={<span className="text-base font-medium">{client.industry}</span>} />
          <Stat label="Account manager" value={<span className="text-base font-medium">{client.manager}</span>} />
          <Stat label="Client since" value={<span className="text-base font-medium">{formatDate(client.createdAt)}</span>} />
          <Stat label="Website" value={<span className="text-base font-medium">{client.site}</span>} />
          <Stat label="Contact" value={<span className="text-base font-medium">{client.contact.email}</span>} className="col-span-2" />
          <Stat label="Phone" value={<span className="text-base font-medium">{client.contact.phone || "—"}</span>} />
          <Stat label="Fee" value={<span className="text-base font-medium">{`${formatCurrency(client.billing.amount)} ${client.billing.cycle.toLowerCase()}`}</span>} />
        </CardSection>
      </Card>

      <Card>
        <CardHeader divider title="Client login" description="The client signs in to Arcle with this email." />
        <CardSection className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="heading-sub truncate">{client.login.id}</p>
            <p className="caption">{client.login.invited ? "Login details sent" : "Not invited yet"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              icon={<Mail className="size-4" />}
              onClick={() => {
                dispatch({ type: "update", id: client.id, patch: { login: { ...client.login, invited: true } } });
                toast(`Invite sent to ${client.login.id}`);
              }}
            >
              {client.login.invited ? "Resend invite" : "Send invite"}
            </Button>
            <Button icon={<KeyRound className="size-4" />} onClick={() => toast(`Password reset link sent to ${client.login.id}`)}>
              Reset password
            </Button>
          </div>
        </CardSection>
      </Card>

      <Card>
        <CardHeader
          divider
          title="Connected accounts"
          description="The ad accounts, forms and analytics this workspace reports on."
          action={
            <Badge tone={counts.broken ? "warning" : "neutral"}>
              {counts.broken ? `${counts.broken} need reconnecting` : `${counts.connected} connected`}
            </Badge>
          }
        />
        <CardSection>
          <ul className="flex flex-col gap-2">
            {SOURCES.map((id) => (
              <ConnectionRow
                key={id}
                connection={client.connections.find((c) => c.id === id) ?? { id, state: "none" }}
                onChange={(next) => {
                  dispatch({ type: "setConnection", id: client.id, connection: next });
                  toast(next.state === "none" ? "Disconnected" : "Connected. First sync runs within the hour.");
                }}
              />
            ))}
          </ul>
        </CardSection>
      </Card>

      {editing && <CreateWorkspaceModal open onClose={() => setEditing(false)} client={client} />}
    </Page>
  );
}
