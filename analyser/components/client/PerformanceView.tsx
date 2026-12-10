"use client";

import { Clapperboard, GalleryHorizontal, Image as ImageIcon, LayoutGrid, Search, Smartphone, Tags, Video, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { BarTrend } from "@/components/charts/BarTrend";
import { ProgressBar } from "@/components/charts/Donut";
import { Sparkline } from "@/components/charts/Sparkline";
import { KpiCard } from "@/components/data/KpiCard";
import { Page } from "@/components/shell/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader, CardSection } from "@/components/ui/Card";
import { MenuItem, Popover } from "@/components/ui/Popover";
import { CellStack, Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { SegmentedControl, Tabs } from "@/components/ui/Tabs";
import { accentFill, accentSoft, channelAccent, metricAccent } from "@/lib/colors";
import { formatCompact, formatCurrency, formatCurrencyCompact, formatDelta, formatNumber, formatPointsDelta } from "@/lib/format";
import { channels, dayLabels, ratio, searchTermCost, type Ad, type Channel, type ChannelId } from "@/lib/mock/client";
import { ExportButton, PeriodPicker, Stat, StatusBadge } from "./shared";

const channelRoutes: Record<ChannelId, string> = {
  facebook: "/performance/facebook",
  instagram: "/performance/instagram",
  google: "/performance/google-ads",
};

export function PerformanceView({ channel: id }: { channel: ChannelId }) {
  const ch = channels[id];
  const exportRows: (string | number)[][] = [
    ["Campaign", "Type", "Status", "Daily budget", "Spend", ch.result.many, ch.costLabel],
    ...ch.campaigns.map((c) => [c.name, c.type, c.status, c.dailyBudget, c.spend, c.results, Math.round(c.spend / c.results)]),
  ];

  return (
    <Page
      title="Performance marketing"
      subtitle="Paid ads on Meta and Google, with what each rupee brought back."
      actions={
        <>
          <PeriodPicker />
          <ExportButton filename={`${ch.id}-campaigns.csv`} rows={exportRows} />
        </>
      }
    >
      <Tabs
        label="Channel"
        value={id}
        items={(Object.keys(channels) as ChannelId[]).map((k) => ({
          id: k,
          label: channels[k].name,
          href: channelRoutes[k],
        }))}
      />

      <ChannelKpis ch={ch} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <TrendCard ch={ch} />
        <BudgetCard ch={ch} />
      </div>
      <CampaignsCard ch={ch} />
      {ch.forms && <LeadFormsCard ch={ch} />}
      {ch.searchTerms && <SearchTermsCard ch={ch} />}
      <AdsCard ch={ch} />
    </Page>
  );
}

function ChannelKpis({ ch }: { ch: Channel }) {
  const used = ch.spend / ch.budget.total;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label="Ad budget used"
        accent={channelAccent[ch.id]}
        definition="Spent so far against this month’s agreed budget."
        value={formatCurrency(ch.spend)}
        caption={`${Math.round(used * 100)}% of ${formatCurrency(ch.budget.total)} this month`}
      />
      <KpiCard
        label={ch.result.many}
        accent={metricAccent.results}
        trend={ch.daily.results}
        definition={ch.id === "google" ? "Actions counted as conversions: form fills, purchases and app installs." : "Form fills and WhatsApp chats from Meta ads."}
        value={formatNumber(ch.results)}
        delta={{ value: ch.resultsDelta, label: formatDelta(ch.resultsDelta), caption: "vs last month" }}
      />
      <KpiCard
        label={ch.costLabel}
        accent={metricAccent.cost}
        trend={ratio(ch.daily.spend, ch.daily.results)}
        definition={`Spend divided by ${ch.result.many.toLowerCase()}. Lower is better.`}
        value={formatCurrency(ch.cost)}
        delta={{ value: ch.costDelta, label: formatDelta(ch.costDelta), goodWhen: "down", caption: "vs last month" }}
      />
      <KpiCard
        label={ch.extra.label}
        accent={metricAccent.rate}
        definition={ch.extra.definition}
        value={ch.extra.value}
        delta={{ value: ch.extra.delta, label: formatPointsDelta(ch.extra.delta, Number.isInteger(Math.round(ch.extra.delta * 100) / 10) ? 1 : 2), caption: "vs last month" }}
      />
    </div>
  );
}

function TrendCard({ ch }: { ch: Channel }) {
  const [metric, setMetric] = useState<"results" | "spend" | "cost">("results");
  const cost = ratio(ch.daily.spend, ch.daily.results);
  const conf = {
    results: { values: ch.daily.results, fmt: formatNumber, axis: formatCompact, color: accentFill(metricAccent.results) },
    spend: { values: ch.daily.spend, fmt: (v: number) => formatCurrency(v), axis: formatCurrencyCompact, color: accentFill(metricAccent.spend) },
    cost: { values: cost, fmt: (v: number) => formatCurrency(v), axis: formatCurrencyCompact, color: accentFill(metricAccent.cost) },
  }[metric];
  const title = `${ch.result.many} over time`;

  return (
    <Card>
      <CardHeader
        title={title}
        action={
          <SegmentedControl
            label="Chart metric"
            value={metric}
            onChange={(v) => setMetric(v as typeof metric)}
            items={[
              { id: "results", label: ch.result.many },
              { id: "spend", label: "Spend" },
              { id: "cost", label: ch.costLabel },
            ]}
          />
        }
      />
      <CardSection>
        <BarTrend
          key={`${ch.id}-${metric}`}
          data={dayLabels.map((label, i) => ({ label, value: conf.values[i] }))}
          label={title}
          formatValue={conf.fmt}
          formatAxis={conf.axis}
          color={conf.color}
        />
      </CardSection>
    </Card>
  );
}

function BudgetCard({ ch }: { ch: Channel }) {
  const used = ch.spend / ch.budget.total;
  const remaining = ch.budget.total - ch.spend;
  const dailyAvg = Math.round(ch.spend / 30);
  const onTrack = ch.budget.expected <= ch.budget.total;
  return (
    <Card className="flex flex-col">
      <CardHeader title="Ad budget" action={<Badge tone={onTrack ? "success" : "warning"}>{onTrack ? "On track" : "Over budget"}</Badge>} />
      <CardSection className="flex flex-1 flex-col gap-4">
        <div>
          <p className="tabular text-2xl font-bold tracking-tight">
            {formatCurrency(ch.spend)} <span className="text-base font-medium text-fg-secondary">of {formatCurrency(ch.budget.total)}</span>
          </p>
          <ProgressBar className="mt-3 h-2.5" value={used} color={accentFill(channelAccent[ch.id])} label="Budget used" />
          <p className="mt-2 text-sm text-fg-secondary">{Math.round(used * 100)}% of this month’s budget used</p>
        </div>
        <div className="mt-auto grid grid-cols-3 gap-3 border-t border-border pt-4 lg:grid-cols-1 xl:grid-cols-3">
          <Stat label="Remaining" value={formatCurrency(remaining)} />
          <Stat label="Daily average" value={formatCurrency(dailyAvg)} />
          <Stat label="Expected at month end" value={formatCurrency(ch.budget.expected)} />
        </div>
      </CardSection>
    </Card>
  );
}

function CampaignsCard({ ch }: { ch: Channel }) {
  const running = ch.campaigns.filter((c) => c.status !== "Paused").length;
  return (
    <Card>
      <CardHeader
        divider
        title={
          <span className="flex items-center gap-2">
            Campaigns <Badge tone="success">{running} running</Badge>
          </span>
        }
      />
      <Table>
        <THead>
          <TR>
            <TH>Campaign</TH>
            <TH>Status</TH>
            <TH numeric>Daily budget</TH>
            <TH numeric>Spend</TH>
            <TH numeric>{ch.result.many}</TH>
            <TH numeric>{ch.costShort}</TH>
            <TH className="w-28">Trend</TH>
          </TR>
        </THead>
        <TBody>
          {ch.campaigns.map((c) => (
            <TR key={c.name}>
              <TD>
                <CellStack title={c.name} meta={c.type} />
              </TD>
              <TD>
                <StatusBadge status={c.status} />
              </TD>
              <TD numeric>{formatCurrency(c.dailyBudget)}</TD>
              <TD numeric>{formatCurrency(c.spend)}</TD>
              <TD numeric>{formatNumber(c.results)}</TD>
              <TD numeric>{formatCurrency(Math.round(c.spend / c.results))}</TD>
              <TD>
                <Sparkline values={c.trend} className="h-8 w-24" color={accentFill(channelAccent[ch.id])} label={`${c.name} ${ch.result.many.toLowerCase()} trend`} />
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </Card>
  );
}

function LeadFormsCard({ ch }: { ch: Channel }) {
  const forms = ch.forms!;
  return (
    <Card>
      <CardHeader divider title="Lead forms" description="Instant forms people fill without leaving Meta" />
      <Table>
        <THead>
          <TR>
            <TH>Form</TH>
            <TH numeric>Opened</TH>
            <TH numeric>Submitted</TH>
            <TH className="w-40">Completion</TH>
            <TH>Leads go to</TH>
          </TR>
        </THead>
        <TBody>
          {forms.map((f) => {
            const rate = f.submitted / f.opened;
            return (
              <TR key={f.name}>
                <TD>
                  <CellStack title={f.name} meta={`Asks for ${f.fields.toLowerCase()}`} />
                </TD>
                <TD numeric>{formatNumber(f.opened)}</TD>
                <TD numeric>{formatNumber(f.submitted)}</TD>
                <TD>
                  <div className="flex items-center gap-2">
                    <ProgressBar value={rate / 0.15} color={accentFill(metricAccent.results)} label={`${f.name} completion`} className="w-16" />
                    <span className="tabular text-sm">{(rate * 100).toFixed(1)}%</span>
                  </div>
                </TD>
                <TD>
                  <Badge tone={f.destination === "WhatsApp" ? "success" : "neutral"}>{f.destination}</Badge>
                </TD>
              </TR>
            );
          })}
        </TBody>
      </Table>
      <CardFooter>
        {ch.results} leads from {forms.length} forms · New leads reach your team within 5 minutes
      </CardFooter>
    </Card>
  );
}

function SearchTermsCard({ ch }: { ch: Channel }) {
  return (
    <Card>
      <CardHeader divider title="Top search terms" description="What people typed on Google before clicking your ads" />
      <Table>
        <THead>
          <TR>
            <TH>Search term</TH>
            <TH numeric>Clicks</TH>
            <TH numeric>Conversions</TH>
            <TH numeric>Cost per conversion</TH>
          </TR>
        </THead>
        <TBody>
          {ch.searchTerms!.map((t) => (
            <TR key={t.term}>
              <TD>
                <span className="flex items-center gap-2">
                  <span className="font-medium">{t.term}</span>
                  {t.excluded && <Badge tone="critical">Excluded</Badge>}
                </span>
              </TD>
              <TD numeric>{formatNumber(t.clicks)}</TD>
              <TD numeric>{formatNumber(t.conversions)}</TD>
              <TD numeric>{searchTermCost[t.term] ? formatCurrency(searchTermCost[t.term]) : "—"}</TD>
            </TR>
          ))}
        </TBody>
      </Table>
      <CardFooter>Excluded terms no longer show your ads</CardFooter>
    </Card>
  );
}

const formatIcon: Record<Ad["format"], LucideIcon> = {
  Carousel: GalleryHorizontal,
  Video,
  Image: ImageIcon,
  Reel: Clapperboard,
  Search,
  PMax: LayoutGrid,
  App: Smartphone,
};

const tagTones = ["violet", "pink", "teal", "orange", "brand"] as const;
/** Same tag, same colour, everywhere. */
function tagTone(tag: string) {
  let h = 0;
  for (const c of tag) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return tagTones[h % tagTones.length];
}

function AdsCard({ ch }: { ch: Channel }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = [...new Set(ch.ads.flatMap((a) => a.tags))];
  const ads = tag ? ch.ads.filter((a) => a.tags.includes(tag)) : ch.ads;
  const showInstalls = ch.ads.some((a) => a.installs != null);

  return (
    <Card>
      <CardHeader
        divider
        title="Ads and creatives"
        action={
          <Popover
            align="end"
            trigger={({ props }) => (
              <Button size="sm" icon={<Tags className="size-4" />} {...props}>
                {tag ?? "Tags"}
              </Button>
            )}
          >
            {(close) => (
              <>
                <MenuItem
                  selected={tag == null}
                  onSelect={() => {
                    setTag(null);
                    close();
                  }}
                >
                  All tags
                </MenuItem>
                {tags.map((t) => (
                  <MenuItem
                    key={t}
                    selected={tag === t}
                    onSelect={() => {
                      setTag(t);
                      close();
                    }}
                  >
                    {t}
                  </MenuItem>
                ))}
              </>
            )}
          </Popover>
        }
      />
      <Table>
        <THead>
          <TR>
            <TH>Ad</TH>
            <TH>Status</TH>
            <TH numeric>Spend</TH>
            <TH numeric>{ch.result.many}</TH>
            {showInstalls && <TH numeric>Installs</TH>}
            <TH numeric>Hook rate</TH>
            <TH className="w-28">Trend</TH>
            <TH>Tags</TH>
          </TR>
        </THead>
        <TBody>
          {ads.map((a) => {
            const Icon = formatIcon[a.format];
            return (
              <TR key={a.name}>
                <TD>
                  <CellStack
                    title={a.name}
                    meta={`${a.platform} · ${a.format} · ${a.objective}`}
                    leading={
                      <span
                        className="grid size-10 shrink-0 place-items-center rounded-md"
                        style={{ background: accentSoft(channelAccent[ch.id]), color: accentFill(channelAccent[ch.id]) }}
                      >
                        <Icon className="size-5" />
                      </span>
                    }
                  />
                </TD>
                <TD>
                  <StatusBadge status={a.status} />
                </TD>
                <TD numeric>{formatCurrency(a.spend)}</TD>
                <TD numeric>{formatNumber(a.results)}</TD>
                {showInstalls && <TD numeric>{a.installs != null ? formatNumber(a.installs) : "—"}</TD>}
                <TD numeric>{a.hookRate != null ? `${a.hookRate.toFixed(1)}%` : "—"}</TD>
                <TD>
                  <Sparkline values={a.trend} className="h-8 w-24" color={accentFill(channelAccent[ch.id])} />
                </TD>
                <TD>
                  <span className="flex flex-wrap gap-1">
                    {a.tags.map((t) => (
                      <Badge key={t} tone={tagTone(t)}>{t}</Badge>
                    ))}
                  </span>
                </TD>
              </TR>
            );
          })}
        </TBody>
      </Table>
      <CardFooter>
        {ads.length} {ads.length === 1 ? "ad" : "ads"} · Synced from {ch.source} 2 hours ago · Tags set by the Arcle team
      </CardFooter>
    </Card>
  );
}
