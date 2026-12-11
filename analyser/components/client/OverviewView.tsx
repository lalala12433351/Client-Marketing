"use client";

import { History, Plus, Reply, Send, Wallet } from "lucide-react";
import { useState } from "react";
import { BarTrend, type TrendType } from "@/components/charts/BarTrend";
import { ChartTypeSwitch } from "@/components/charts/ChartTypeSwitch";
import { KpiCard } from "@/components/data/KpiCard";
import { AiSummary } from "@/components/data/AiSummary";
import { Timeline } from "@/components/data/Timeline";
import { ChangeCard } from "@/components/data/ChangeCard";
import { Page, SectionTitle } from "@/components/shell/AppShell";
import { Button, LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { Avatar } from "@/components/ui/Avatar";
import { Card, CardHeader, CardSection } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import { SegmentedControl } from "@/components/ui/Tabs";
import { dataColor } from "@/lib/colors";
import { formatCompact, formatCurrency, formatCurrencyCompact, formatDelta, formatNumber, formatPointsDelta } from "@/lib/format";
import { useAdminActions, useClientData } from "@/lib/data/context";
import { dayLabels, ratio, reachPlatforms, sum, type AccountChange } from "@/lib/mock/client";
import { Stat } from "@/components/ui/Stat";
import { DownloadReportButton, PeriodPicker } from "./shared";

type Metric = "spend" | "leads" | "cpl" | "ctr";

function useMetrics() {
  const { overview: o } = useClientData();
  const totalSpend = sum(o.spend);
  const totalLeads = sum(o.leads);
  const avgCtr = o.ctr.reduce((a, b) => a + b, 0) / o.ctr.length;
  const metrics: Record<
    Metric,
    { title: string; summary: string; values: number[]; previous: number[]; format: (v: number) => string; axis: (v: number) => string }
  > = {
    spend: {
      title: "Daily spend",
      summary: `${formatCurrency(totalSpend)} total`,
      values: o.spend,
      previous: o.spendPrev,
      format: (v) => formatCurrency(v),
      axis: formatCurrencyCompact,
    },
    leads: { title: "Leads per day", summary: `${formatNumber(totalLeads)} total`, values: o.leads, previous: o.leadsPrev, format: formatNumber, axis: formatCompact },
    cpl: {
      title: "Cost per lead",
      summary: `${formatCurrency(Math.round(totalSpend / totalLeads))} average`,
      values: ratio(o.spend, o.leads),
      previous: ratio(o.spendPrev, o.leadsPrev),
      format: (v) => formatCurrency(v),
      axis: formatCurrencyCompact,
    },
    ctr: { title: "Click-through rate", summary: `${avgCtr.toFixed(2)}% average`, values: o.ctr, previous: o.ctrPrev, format: (v) => `${v.toFixed(2)}%`, axis: (v) => `${v.toFixed(1)}%` },
  };
  return { o, totalSpend, totalLeads, avgCtr, metrics };
}

export function OverviewView() {
  const { o, totalSpend, totalLeads, avgCtr, metrics } = useMetrics();
  const { accountChanges, manager } = useClientData();
  const admin = useAdminActions();
  const [metric, setMetric] = useState<Metric>("spend");
  const [chartType, setChartType] = useState<TrendType>("line");
  const m = metrics[metric];

  return (
    <Page
      title="Overview"
      actions={
        <>
          <PeriodPicker />
          {admin && (
            <Button icon={<Wallet className="size-4" />} onClick={admin.openPaymentHistory}>
              Payment history
            </Button>
          )}
          <DownloadReportButton />
          {admin && (
            <Button variant="primary" icon={<Send className="size-4" />} onClick={admin.openSendUpdate}>
              Send update
            </Button>
          )}
        </>
      }
    >
      <AiSummary {...o.ai} askHref={admin ? undefined : "/messages"} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Ad spend"
          definition="Total spent on Meta and Google Ads in this period."
          value={formatCurrency(totalSpend)}
          delta={{ value: o.deltas.spend, label: formatDelta(o.deltas.spend), goodWhen: "neutral", caption: "vs last month" }}
          selected={metric === "spend"}
          onSelect={() => setMetric("spend")}
        />
        <KpiCard
          label="Leads"
          definition="Form fills, calls and WhatsApp chats that came from ads."
          value={formatNumber(totalLeads)}
          delta={{ value: o.deltas.leads, label: formatDelta(o.deltas.leads), caption: "vs last month" }}
          selected={metric === "leads"}
          onSelect={() => setMetric("leads")}
        />
        <KpiCard
          label="Cost per lead"
          definition="Ad spend divided by leads. Lower is better."
          value={formatCurrency(Math.round(totalSpend / totalLeads))}
          delta={{ value: o.deltas.cpl, label: formatDelta(o.deltas.cpl), goodWhen: "down", caption: "cheaper vs last month" }}
          selected={metric === "cpl"}
          onSelect={() => setMetric("cpl")}
        />
        <KpiCard
          label="CTR"
          definition="Click-through rate: share of people who saw an ad and clicked it."
          value={`${avgCtr.toFixed(2)}%`}
          delta={{ value: o.deltas.ctrPts, label: formatPointsDelta(o.deltas.ctrPts), caption: "vs last month" }}
          selected={metric === "ctr"}
          onSelect={() => setMetric("ctr")}
        />
      </div>

      <Card>
        <CardHeader
          title={m.title}
          description={m.summary}
          action={<ChartTypeSwitch value={chartType} onChange={setChartType} />}
        />
        <CardSection>
          <BarTrend
            key={metric}
            data={dayLabels.map((label, i) => ({ label, value: m.values[i], previous: m.previous[i] }))}
            label={m.title}
            formatValue={m.format}
            formatAxis={m.axis}
            color={dataColor}
            type={chartType}
          />
        </CardSection>
      </Card>

      <Card>
        <CardHeader divider title="Recent changes" />
        <CardSection className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Avatar initials={manager.initials} size="lg" />
          <p className="min-w-0 flex-1 text-base text-fg">
            <span className="font-semibold">{manager.name}:</span> {o.managerNote.text}{" "}
            {o.managerNote.next && <span className="text-fg-secondary">{o.managerNote.next}</span>}
          </p>
          {admin && (
            <LinkButton variant="tertiary" href={admin.inboxHref} icon={<Reply className="size-4" />}>
              Reply
            </LinkButton>
          )}
        </CardSection>
      </Card>

      {admin ? (
        <>
          <AccountChangesStrip changes={accountChanges} />
          <OrganicVsPaid />
        </>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Card>
            <CardHeader
              divider
              title="Account changes"
              description={accountChanges.length ? `${accountChanges.length} changes by ${manager.name}, latest ${accountChanges[0].date}` : undefined}
            />
            <CardSection>
              {accountChanges.length ? <Timeline entries={accountChanges} /> : <p className="text-base text-fg-secondary">No changes logged yet.</p>}
            </CardSection>
          </Card>

          <OrganicVsPaid />
        </div>
      )}
    </Page>
  );
}

/** Internal view: account changes as cards, newest first, each editable. */
function AccountChangesStrip({ changes }: { changes: AccountChange[] }) {
  const admin = useAdminActions()!;
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle
        action={
          <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => admin.openChange()}>
            Create account change
          </Button>
        }
      >
        Account changes
      </SectionTitle>
      {changes.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {changes.map((c) => (
            <ChangeCard key={c.id} change={c} onEdit={() => admin.openChange(c)} onDelete={() => admin.deleteChange(c.id)} />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={History}
            title="No account changes yet"
            description="Log budget moves, new creatives and targeting changes so the client sees what you did and why."
          />
        </Card>
      )}
    </section>
  );
}

function OrganicVsPaid() {
  const { reach } = useClientData();
  const [platform, setPlatform] = useState<string>("all");
  const p = reachPlatforms.find((x) => x.id === platform) ?? reachPlatforms[0];

  const side = (kind: "organic" | "paid") => {
    const d = reach[kind];
    const share = p[kind];
    return { ...d, views: Math.round(d.views * share), followers: Math.round(d.followers * share), net: Math.round(d.net * share), empty: share === 0 };
  };

  return (
    <Card className="flex flex-col">
      <CardHeader divider title="Organic vs paid" description="7 Nov – 6 Dec 2026, compared with the 30 days before" />
      <CardSection className="border-b border-border">
        <SegmentedControl label="Platform" items={reachPlatforms.map((x) => ({ id: x.id, label: x.label }))} value={platform} onChange={setPlatform} />
      </CardSection>
      <div className="grid flex-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <ReachColumn title="Organic" definition="Unpaid reach from posts and reels." data={side("organic")} />
        <ReachColumn title="Paid" definition="Reach from ads." data={side("paid")} />
      </div>
    </Card>
  );
}

function ReachColumn({
  title,
  definition,
  data,
}: {
  title: string;
  definition: string;
  data: { views: number; viewsDelta: number; followers: number; followersDelta: number; net: number; empty: boolean };
}) {
  return (
    <CardSection className="flex flex-col gap-4">
      <div>
        <p className="heading-sub">{title}</p>
        <p className="caption mt-0.5">{definition}</p>
      </div>
      {data.empty ? (
        <p className="text-base text-fg-secondary">No {title.toLowerCase()} reach from this platform.</p>
      ) : (
        <>
          <div>
            <Stat label="Views" value={formatNumber(data.views)} />
            <Delta value={data.viewsDelta} label={formatDelta(data.viewsDelta)} caption="vs previous 30 days" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Stat label="Followers" value={formatNumber(data.followers)} />
              <Delta value={data.followersDelta} label={formatDelta(data.followersDelta)} />
            </div>
            <Stat
              label="Net followers"
              value={
                <span className={data.net < 0 ? "text-critical" : "text-success"}>
                  {data.net > 0 ? "+" : data.net < 0 ? "−" : ""}
                  {formatNumber(Math.abs(data.net))}
                </span>
              }
            />
          </div>
        </>
      )}
    </CardSection>
  );
}
