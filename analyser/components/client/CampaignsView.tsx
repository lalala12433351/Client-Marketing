"use client";

import { useState } from "react";
import { Sparkline } from "@/components/charts/Sparkline";
import { Page } from "@/components/shell/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardFooter } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/Field";
import { CellStack, Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { SegmentedControl } from "@/components/ui/Tabs";
import { accentFill, channelAccent } from "@/lib/colors";
import { formatCurrency, formatNumber } from "@/lib/format";
import { channels, type ChannelId, type Status } from "@/lib/mock/client";
import { ExportButton, PeriodPicker, StatusBadge } from "./shared";

const all = (Object.keys(channels) as ChannelId[]).flatMap((id) =>
  channels[id].campaigns.map((c) => ({ ...c, channelId: id, channel: channels[id].name, resultLabel: channels[id].result.many })),
);

const channelTone = { facebook: "brand", instagram: "pink", google: "orange" } as const;

/** Every campaign across Meta and Google in one list. */
export function CampaignsView() {
  const [status, setStatus] = useState<"all" | Status>("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = all.filter((c) => (status === "all" || c.status === status) && (!q || `${c.name} ${c.channel} ${c.type}`.toLowerCase().includes(q)));
  const count = (s: Status) => all.filter((c) => c.status === s).length;
  const spend = rows.reduce((a, c) => a + c.spend, 0);
  const results = rows.reduce((a, c) => a + c.results, 0);

  return (
    <Page
      title="Campaigns"
      subtitle="Every campaign running for you on Meta and Google."
      actions={
        <>
          <PeriodPicker />
          <ExportButton
            filename="campaigns.csv"
            rows={[["Campaign", "Channel", "Type", "Status", "Daily budget", "Spend", "Results", "Cost per result"], ...rows.map((c) => [c.name, c.channel, c.type, c.status, c.dailyBudget, c.spend, c.results, Math.round(c.spend / c.results)])]}
          />
        </>
      }
    >
      <Card>
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <SegmentedControl
            label="Status"
            value={status}
            onChange={(v) => setStatus(v as typeof status)}
            items={[
              { id: "all", label: "All", count: all.length },
              { id: "Active", label: "Active", count: count("Active") },
              { id: "Learning", label: "Learning", count: count("Learning") },
              { id: "Paused", label: "Paused", count: count("Paused") },
            ]}
          />
          <SearchInput aria-label="Search campaigns" placeholder="Search campaigns" value={query} onChange={(e) => setQuery(e.target.value)} wrapperClassName="sm:w-64" />
        </div>
        <Table>
          <THead>
            <TR>
              <TH>Campaign</TH>
              <TH>Channel</TH>
              <TH>Status</TH>
              <TH numeric>Daily budget</TH>
              <TH numeric>Spend</TH>
              <TH numeric>Results</TH>
              <TH numeric>Cost per result</TH>
              <TH className="w-28">Trend</TH>
            </TR>
          </THead>
          <TBody>
            {rows.map((c) => (
              <TR key={`${c.channel}-${c.name}`}>
                <TD>
                  <CellStack title={c.name} meta={c.type} />
                </TD>
                <TD>
                  <Badge tone={channelTone[c.channelId]}>{c.channel}</Badge>
                </TD>
                <TD>
                  <StatusBadge status={c.status} />
                </TD>
                <TD numeric>{formatCurrency(c.dailyBudget)}</TD>
                <TD numeric>{formatCurrency(c.spend)}</TD>
                <TD numeric>
                  {formatNumber(c.results)} <span className="text-sm text-fg-secondary">{c.resultLabel.toLowerCase()}</span>
                </TD>
                <TD numeric>{formatCurrency(Math.round(c.spend / c.results))}</TD>
                <TD>
                  <Sparkline values={c.trend} className="h-8 w-24" color={accentFill(channelAccent[c.channelId])} />
                </TD>
              </TR>
            ))}
            {rows.length === 0 && (
              <TR>
                <TD colSpan={8} className="py-8 text-center text-fg-secondary">
                  No campaigns match these filters.
                </TD>
              </TR>
            )}
          </TBody>
        </Table>
        <CardFooter>
          {rows.length} campaigns · {formatCurrency(spend)} spent · {formatNumber(results)} results · Synced 2 hours ago
        </CardFooter>
      </Card>
    </Page>
  );
}
