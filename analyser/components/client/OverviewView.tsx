"use client";

import { useState } from "react";
import { BarTrend } from "@/components/charts/BarTrend";
import { Sparkline } from "@/components/charts/Sparkline";
import { KpiCard } from "@/components/data/KpiCard";
import { AiSummary } from "@/components/data/AiSummary";
import { Timeline } from "@/components/data/Timeline";
import { Page } from "@/components/shell/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type Tone } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Card, CardHeader, CardSection } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import { SegmentedControl } from "@/components/ui/Tabs";
import { accentFill, accentSoft, metricAccent, type Accent } from "@/lib/colors";
import { formatCompact, formatCurrency, formatCurrencyCompact, formatDelta, formatNumber, formatPointsDelta } from "@/lib/format";
import { accountChanges, contact, dayLabels, overview as o, ratio, reach, reachPlatforms, sum } from "@/lib/mock/client";
import { DownloadReportButton, PeriodPicker, Stat } from "./shared";

type Metric = "spend" | "leads" | "cpl" | "ctr";

const totalSpend = sum(o.spend);
const totalLeads = sum(o.leads);
const cpl = ratio(o.spend, o.leads);
const cplPrev = ratio(o.spendPrev, o.leadsPrev);
const avgCtr = o.ctr.reduce((a, b) => a + b, 0) / o.ctr.length;

const metrics: Record<
  Metric,
  { title: string; summary: string; accent: Accent; values: number[]; previous: number[]; format: (v: number) => string; axis: (v: number) => string }
> = {
  spend: {
    title: "Daily spend",
    summary: `${formatCurrency(totalSpend)} total`,
    accent: metricAccent.spend,
    values: o.spend,
    previous: o.spendPrev,
    format: (v) => formatCurrency(v),
    axis: formatCurrencyCompact,
  },
  leads: { title: "Leads per day", summary: `${formatNumber(totalLeads)} total`, accent: metricAccent.results, values: o.leads, previous: o.leadsPrev, format: formatNumber, axis: formatCompact },
  cpl: {
    title: "Cost per lead",
    summary: `${formatCurrency(Math.round(totalSpend / totalLeads))} average`,
    accent: metricAccent.cost,
    values: cpl,
    previous: cplPrev,
    format: (v) => formatCurrency(v),
    axis: formatCurrencyCompact,
  },
  ctr: { title: "Click-through rate", summary: `${avgCtr.toFixed(2)}% average`, accent: metricAccent.rate, values: o.ctr, previous: o.ctrPrev, format: (v) => `${v.toFixed(2)}%`, axis: (v) => `${v.toFixed(1)}%` },
};

const tagTone: Record<string, Tone> = { Budget: "brand", Creative: "pink", Keywords: "orange", "Lead form": "success", Targeting: "violet" };

export function OverviewView() {
  const [metric, setMetric] = useState<Metric>("spend");
  const m = metrics[metric];

  const months = [...new Set(accountChanges.map((c) => c.month))];
  const groups = months.map((label) => ({
    label,
    entries: accountChanges
      .filter((c) => c.month === label)
      .map((c) => ({ id: c.id, tag: c.tag, tagTone: tagTone[c.tag], title: c.title, detail: c.detail, date: c.date })),
  }));

  return (
    <Page
      title="Overview"
      subtitle={`Good to see you, ${contact.firstName}. Here’s how your marketing did.`}
      actions={
        <>
          <PeriodPicker />
          <DownloadReportButton />
        </>
      }
    >
      <AiSummary headline={o.ai.headline} insights={o.ai.insights} generated={o.ai.generated} askHref="/messages" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Ad spend"
          definition="Total spent on Meta and Google Ads in this period."
          value={formatCurrency(totalSpend)}
          delta={{ value: o.deltas.spend, label: formatDelta(o.deltas.spend), goodWhen: "neutral", caption: "vs last month" }}
          trend={o.spend}
          accent={metrics.spend.accent}
          selected={metric === "spend"}
          onSelect={() => setMetric("spend")}
        />
        <KpiCard
          label="Leads"
          definition="Form fills, calls and WhatsApp chats that came from ads."
          value={formatNumber(totalLeads)}
          delta={{ value: o.deltas.leads, label: formatDelta(o.deltas.leads), caption: "vs last month" }}
          trend={o.leads}
          accent={metrics.leads.accent}
          selected={metric === "leads"}
          onSelect={() => setMetric("leads")}
        />
        <KpiCard
          label="Cost per lead"
          definition="Ad spend divided by leads. Lower is better."
          value={formatCurrency(Math.round(totalSpend / totalLeads))}
          delta={{ value: o.deltas.cpl, label: formatDelta(o.deltas.cpl), goodWhen: "down", caption: "cheaper vs last month" }}
          trend={cpl}
          accent={metrics.cpl.accent}
          selected={metric === "cpl"}
          onSelect={() => setMetric("cpl")}
        />
        <KpiCard
          label="CTR"
          definition="Click-through rate: share of people who saw an ad and clicked it."
          value={`${avgCtr.toFixed(2)}%`}
          delta={{ value: o.deltas.ctrPts, label: formatPointsDelta(o.deltas.ctrPts), caption: "vs last month" }}
          trend={o.ctr}
          accent={metrics.ctr.accent}
          selected={metric === "ctr"}
          onSelect={() => setMetric("ctr")}
        />
      </div>

      <Card>
        <CardHeader
          title={m.title}
          description={m.summary}
        />
        <CardSection>
          <BarTrend
            key={metric}
            data={dayLabels.map((label, i) => ({ label, value: m.values[i], previous: m.previous[i] }))}
            label={m.title}
            formatValue={m.format}
            formatAxis={m.axis}
            color={accentFill(m.accent)}
          />
        </CardSection>
      </Card>

      <Card>
        <CardSection className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Avatar initials={contact.managerInitials} size="lg" />
          <p className="min-w-0 flex-1 text-base text-fg">
            <span className="font-semibold">{contact.manager}:</span> {o.managerNote.text}{" "}
            <span className="text-fg-secondary">{o.managerNote.next}</span>
          </p>
          <LinkButton href="/messages">Reply</LinkButton>
        </CardSection>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card>
          <CardHeader
            divider
            title={
              <span className="flex items-center gap-2">
                Account changes <Badge>{accountChanges.length} this month</Badge>
              </span>
            }
            description={`Updated by ${contact.manager} · Dec 5`}
          />
          <CardSection>
            <Timeline groups={groups} />
          </CardSection>
        </Card>

        <OrganicVsPaid />
      </div>
    </Page>
  );
}

function OrganicVsPaid() {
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
        <ReachColumn title="Organic" accent="green" definition="Unpaid reach from posts and reels." data={side("organic")} />
        <ReachColumn title="Paid" accent="blue" definition="Reach from ads." data={side("paid")} />
      </div>
    </Card>
  );
}

function ReachColumn({
  title,
  accent,
  definition,
  data,
}: {
  title: string;
  accent: Accent;
  definition: string;
  data: { views: number; viewsDelta: number; followers: number; followersDelta: number; net: number; trend: number[]; empty: boolean };
}) {
  return (
    <CardSection className="flex flex-col gap-4">
      <div>
        <span
          className="inline-flex h-6 items-center rounded-md px-2 text-sm font-semibold"
          style={{ background: accentSoft(accent), color: `var(--color-accent-${accent}-ink)` }}
        >
          {title}
        </span>
        <p className="mt-1 text-sm text-fg-secondary">{definition}</p>
      </div>
      {data.empty ? (
        <p className="text-base text-fg-secondary">No {title.toLowerCase()} reach from this platform.</p>
      ) : (
        <>
          <div>
            <Stat label="Views" value={formatNumber(data.views)} />
            <Delta value={data.viewsDelta} label={formatDelta(data.viewsDelta)} caption="vs previous 30 days" />
            <Sparkline values={data.trend} className="mt-2 h-12" color={accentFill(accent)} fill />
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
