"use client";

import { Archive, ArrowLeft, Eye, MessageSquare, MoreHorizontal, Power, Settings, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Banner, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { MenuDivider, MenuItem, Popover } from "@/components/ui/Popover";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { Tooltip } from "@/components/ui/Tooltip";
import { useAdminStore } from "@/lib/admin/store";
import { AdminActionsProvider, ClientDataProvider, type AdminActions } from "@/lib/data/context";
import { attentionReasons, clientData, initials, unreadCount, type AdminClient } from "@/lib/mock/admin";
import type { AccountChange, ChannelId } from "@/lib/mock/client";
import { AccountChangeModal } from "./AccountChangeModal";
import { PaymentHistoryDrawer } from "./PaymentHistoryDrawer";
import { SendUpdateModal } from "./SendUpdateModal";
import { clientStatus } from "./status";

const channelPath: Record<ChannelId, string> = { facebook: "facebook", instagram: "instagram", google: "google-ads", linkedin: "linkedin" };
const DEFAULT_TAGS = ["Top funnel", "Mid funnel", "Bottom funnel", "Brand", "Discount", "Retargeting"];

/**
 * Frame for one client in the internal view: header, section tabs, and the team's actions wired
 * into the same dashboard views the client sees.
 */
export function ClientWorkspace({ id, children }: { id: string; children: ReactNode }) {
  const { get, ready } = useAdminStore();
  const client = get(id);

  if (!client) {
    return (
      <div className="mx-auto max-w-page px-4 py-6 sm:px-6 sm:py-8">
        {ready ? (
          <Card>
            <EmptyState
              icon={Users}
              title="Client not found"
              description="It may have been created in another browser. Workspaces live in this browser until the backend lands."
              action={<LinkButton href="/admin">All clients</LinkButton>}
            />
          </Card>
        ) : (
          <WorkspaceSkeletonBody />
        )}
      </div>
    );
  }
  return <Workspace client={client}>{children}</Workspace>;
}

function WorkspaceSkeletonBody() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-12 w-80" />
      <Skeleton className="h-10 w-full max-w-xl" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/** Placeholder while a client's workspace loads. */
export function WorkspaceSkeleton() {
  return (
    <div className="mx-auto max-w-page px-4 py-6 sm:px-6 sm:py-8">
      <WorkspaceSkeletonBody />
    </div>
  );
}

function Workspace({ client, children }: { client: AdminClient; children: ReactNode }) {
  const { dispatch } = useAdminStore();
  const data = useMemo(() => clientData(client), [client]);
  const reasons = attentionReasons(client, data);
  const [sending, setSending] = useState(false);
  const [payments, setPayments] = useState(false);
  const [change, setChange] = useState<{ open: boolean; change?: AccountChange }>({ open: false });
  const toast = useToast();
  const base = `/admin/clients/${client.id}`;

  const actions: AdminActions = {
    clientId: client.id,
    allTags: [...new Set([...DEFAULT_TAGS, ...Object.values(data.channels).flatMap((ch) => ch!.ads.flatMap((a) => a.tags))])],
    openSendUpdate: () => setSending(true),
    openPaymentHistory: () => setPayments(true),
    openChange: (c) => setChange({ open: true, change: c }),
    deleteChange: (changeId) => {
      dispatch({ type: "deleteChange", id: client.id, changeId, fallback: data.accountChanges });
      toast("Account change deleted");
    },
    setAdTags: (channel, ad, tags) => dispatch({ type: "setTags", id: client.id, key: `${channel}:${ad}`, tags }),
    setBudget: (channel, total) => {
      dispatch({ type: "setBudget", id: client.id, channel, total });
      toast("Budget updated");
    },
    channelHref: (ch) => `${base}/${channelPath[ch]}`,
    inboxHref: `/admin/inbox?client=${client.id}`,
  };

  return (
    <ClientDataProvider data={data}>
      <AdminActionsProvider value={actions}>
        <div className="mx-auto max-w-page px-4 pt-6 sm:px-6 sm:pt-8">
          <ClientHeader client={client} reasons={reasons.length} />
          <SectionTabs client={client} base={base} channels={Object.keys(data.channels) as ChannelId[]} />
          {reasons.length > 0 && (
            <Banner tone="warning" title="Needs attention" className="mt-4">
              <ul className="flex flex-col gap-0.5">
                {reasons.map((r) => (
                  <li key={r.id}>
                    {r.href ? (
                      <Link href={r.href} className="hover:underline">
                        {r.text}
                      </Link>
                    ) : (
                      r.text
                    )}
                  </li>
                ))}
              </ul>
            </Banner>
          )}
        </div>
        <div className="-mt-2 sm:-mt-4">{children}</div>

        <SendUpdateModal key={`send-${sending}`} open={sending} onClose={() => setSending(false)} client={client} data={data} />
        <AccountChangeModal
          key={`change-${change.change?.id ?? "new"}-${change.open}`}
          open={change.open}
          change={change.change}
          onClose={() => setChange({ open: false })}
          onSave={(c) => {
            dispatch({ type: "saveChange", id: client.id, change: c, fallback: data.accountChanges });
            toast(change.change ? "Account change saved" : "Account change added. The client sees it on their Overview.");
            setChange({ open: false });
          }}
        />
        <PaymentHistoryDrawer open={payments} onClose={() => setPayments(false)} client={client} />
      </AdminActionsProvider>
    </ClientDataProvider>
  );
}

function ClientHeader({ client, reasons }: { client: AdminClient; reasons: number }) {
  const { dispatch } = useAdminStore();
  const router = useRouter();
  const toast = useToast();
  const status = clientStatus(client, reasons);
  const unread = unreadCount(client);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tooltip content="All clients">
        <LinkButton href="/admin" variant="tertiary" iconOnly aria-label="All clients" icon={<ArrowLeft className="size-icon" />} />
      </Tooltip>
      <Avatar initials={initials(client.name)} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2">
          <h1 className="heading-page truncate">{client.name}</h1>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <p className="caption truncate">
          {client.industry} · Managed by {client.manager} · {client.site}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <LinkButton href={`/admin/inbox?client=${client.id}`} icon={<MessageSquare className="size-4" />}>
          Messages{unread > 0 && <span className="tabular rounded-md bg-critical px-1.5 text-xs text-white">{unread}</span>}
        </LinkButton>
        <Popover
          align="end"
          className="w-56"
          trigger={({ props }) => <Button iconOnly aria-label="More actions" icon={<MoreHorizontal className="size-4" />} {...props} />}
        >
          {(close) => (
            <>
              <MenuItem icon={<Eye className="size-4" />} onSelect={() => (close(), router.push(`/admin/clients/${client.id}/as-client`))}>
                View as client
              </MenuItem>
              <MenuItem icon={<Settings className="size-4" />} onSelect={() => (close(), router.push(`/admin/clients/${client.id}/settings`))}>
                Workspace settings
              </MenuItem>
              <MenuDivider />
              {client.status === "Active" ? (
                <MenuItem
                  icon={<Power className="size-4" />}
                  description="Stops reporting and marks ads as paused"
                  onSelect={() => {
                    close();
                    dispatch({ type: "status", id: client.id, status: "Paused" });
                    toast(`${client.name} deactivated`);
                  }}
                >
                  Deactivate workspace
                </MenuItem>
              ) : (
                <MenuItem
                  icon={<Power className="size-4" />}
                  onSelect={() => {
                    close();
                    dispatch({ type: "status", id: client.id, status: "Active" });
                    toast(`${client.name} is active again`);
                  }}
                >
                  {client.status === "Archived" ? "Restore workspace" : "Reactivate workspace"}
                </MenuItem>
              )}
              {client.status !== "Archived" && (
                <MenuItem
                  destructive
                  icon={<Archive className="size-4" />}
                  description="Hides it from the list; the client can’t sign in"
                  onSelect={() => {
                    close();
                    dispatch({ type: "status", id: client.id, status: "Archived" });
                    toast(`${client.name} archived`);
                  }}
                >
                  Archive workspace
                </MenuItem>
              )}
            </>
          )}
        </Popover>
      </div>
    </div>
  );
}

function SectionTabs({ client, base, channels }: { client: AdminClient; base: string; channels: ChannelId[] }) {
  const pathname = usePathname();
  const section = pathname.slice(base.length + 1).split("/")[0] || "overview";
  const has = (c: ChannelId) => channels.includes(c);
  const meta = has("facebook") ? "facebook" : has("instagram") ? "instagram" : null;

  const items = [
    { id: "overview", label: "Overview", href: base },
    ...(meta ? [{ id: "meta", label: "Meta", href: `${base}/${meta}` }] : []),
    ...(has("google") ? [{ id: "google-ads", label: "Google Ads", href: `${base}/google-ads` }] : []),
    ...(has("linkedin") ? [{ id: "linkedin", label: "LinkedIn", href: `${base}/linkedin` }] : []),
    { id: "website", label: "Website", href: `${base}/website` },
    { id: "billing", label: "Billing", href: `${base}/billing` },
    { id: "settings", label: "Settings", href: `${base}/settings` },
  ];
  const value = section === "facebook" || section === "instagram" ? "meta" : section;

  return <Tabs className="mt-5" label={`${client.name} sections`} value={value} items={items} />;
}
