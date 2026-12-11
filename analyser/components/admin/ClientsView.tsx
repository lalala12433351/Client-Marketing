"use client";

import { Archive, MoreHorizontal, Plus, Power, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { ClientCard } from "@/components/data/ClientCard";
import { Page } from "@/components/shell/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MenuDivider, MenuItem, Popover } from "@/components/ui/Popover";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/ui/Feedback";
import { SearchInput, Select } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/Tabs";
import { useAdminStore } from "@/lib/admin/store";
import { formatCurrency, formatDelta, formatNumber } from "@/lib/format";
import { attentionReasons, clientData, initials, MANAGERS, unreadCount, type AdminClient } from "@/lib/mock/admin";
import { headline } from "@/lib/mock/clientData";
import { CreateWorkspaceModal } from "./CreateWorkspaceModal";
import { clientStatus } from "./status";

type Filter = "all" | "active" | "attention" | "paused" | "archived";

export function ClientsView() {
  const { clients, dispatch } = useAdminStore();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [manager, setManager] = useState("all");
  const [creating, setCreating] = useState(false);

  const rows = useMemo(
    () =>
      clients.map((c) => {
        const data = clientData(c);
        const reasons = attentionReasons(c, data);
        return { c, data, reasons, h: headline(data), kind: kindOf(c, reasons.length) };
      }),
    [clients],
  );

  const q = query.trim().toLowerCase();
  const shown = rows
    .filter((r) => (filter === "all" ? r.kind !== "archived" : r.kind === filter))
    .filter((r) => manager === "all" || r.c.manager === manager)
    .filter((r) => !q || `${r.c.name} ${r.c.industry} ${r.c.manager}`.toLowerCase().includes(q))
    // Problems first, then by spend.
    .sort((a, b) => b.reasons.length - a.reasons.length || b.h.spend - a.h.spend);

  const count = (k: Filter) => rows.filter((r) => r.kind === k).length;
  const live = rows.filter((r) => r.kind !== "archived");
  const archived = count("archived");

  return (
    <Page
      title="Clients"
      description={`${live.length} clients · ${count("active") + count("attention")} active`}
      actions={
        <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
          Create workspace
        </Button>
      }
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput
          aria-label="Search clients"
          placeholder="Search clients by name, industry or manager"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          wrapperClassName="lg:flex-1"
        />
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            label="Status"
            value={filter}
            onChange={(v) => setFilter(v as Filter)}
            items={[
              { id: "all", label: "All", count: live.length },
              { id: "active", label: "Active", count: count("active") },
              { id: "attention", label: "Needs attention", count: count("attention") },
              { id: "paused", label: "Inactive", count: count("paused") },
              ...(archived ? [{ id: "archived", label: "Archived", count: archived }] : []),
            ]}
          />
          <Select
            aria-label="Account manager"
            value={manager}
            onChange={(e) => setManager(e.target.value)}
            options={[{ value: "all", label: "All managers" }, ...MANAGERS.map((m) => ({ value: m, label: m }))]}
            wrapperClassName="w-40"
          />
        </div>
      </div>

      {shown.length ? (
        <div className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map(({ c, reasons, h }) => (
            <ClientCard
              key={c.id}
              name={c.name}
              initials={initials(c.name)}
              meta={`${c.industry} · ${c.manager}`}
              status={clientStatus(c, reasons.length)}
              reasons={reasons}
              stats={[
                { label: "Ad spend", value: formatCurrency(h.spend) },
                { label: "Leads", value: formatNumber(h.leads), delta: { value: h.leadsDelta, label: formatDelta(h.leadsDelta) } },
                { label: "CPL", value: formatCurrency(h.cpl) },
              ]}
              updated={c.status === "Paused" && c.pausedOn ? `Deactivated ${c.pausedOn}` : c.updated}
              href={`/admin/clients/${c.id}`}
              messagesHref={`/admin/inbox?client=${c.id}`}
              unread={unreadCount(c)}
              inactive={c.status !== "Active"}
              actions={
                <Popover
                  align="end"
                  trigger={({ props }) => (
                    <Button {...props} variant="tertiary" size="sm" iconOnly aria-label={`More for ${c.name}`} className="rounded-full" icon={<MoreHorizontal className="size-4" />} />
                  )}
                >
                  {(close) => (
                    <>
                      {c.status === "Active" ? (
                        <MenuItem
                          icon={<Power className="size-4" />}
                          description="Stops reporting; ads show as paused"
                          onSelect={() => {
                            close();
                            dispatch({ type: "status", id: c.id, status: "Paused" });
                            toast(`${c.name} deactivated`);
                          }}
                        >
                          Deactivate
                        </MenuItem>
                      ) : (
                        <MenuItem
                          icon={<Power className="size-4" />}
                          onSelect={() => {
                            close();
                            dispatch({ type: "status", id: c.id, status: "Active" });
                            toast(`${c.name} is active again`);
                          }}
                        >
                          Reactivate
                        </MenuItem>
                      )}
                      {c.status !== "Archived" && (
                        <>
                          <MenuDivider />
                          <MenuItem
                            destructive
                            icon={<Archive className="size-4" />}
                            description="Hides it from the list; the client can’t sign in"
                            onSelect={() => {
                              close();
                              dispatch({ type: "status", id: c.id, status: "Archived" });
                              toast(`${c.name} archived`);
                            }}
                          >
                            Archive
                          </MenuItem>
                        </>
                      )}
                    </>
                  )}
                </Popover>
              }
            />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={Users}
            title={rows.length ? "No clients match" : "No clients yet"}
            description={rows.length ? "Try another name, status or manager." : "Create a workspace to set up a client’s login, ad accounts and billing."}
            action={
              rows.length ? (
                <Button
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                    setManager("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button variant="primary" onClick={() => setCreating(true)}>
                  Create workspace
                </Button>
              )
            }
          />
        </Card>
      )}

      {/* Mounted on open: it generates a password, which must not run during prerender. */}
      {creating && <CreateWorkspaceModal open onClose={() => setCreating(false)} />}
    </Page>
  );
}

function kindOf(c: AdminClient, reasons: number): Filter {
  if (c.status === "Archived") return "archived";
  if (c.status === "Paused") return "paused";
  return reasons ? "attention" : "active";
}
