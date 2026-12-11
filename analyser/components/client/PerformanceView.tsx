"use client";

import { Clapperboard, FileText, GalleryHorizontal, Image as ImageIcon, LayoutGrid, PlugZap, Search, Smartphone, Tags, Video, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { BarTrend, type TrendType } from "@/components/charts/BarTrend";
import { ChartTypeSwitch } from "@/components/charts/ChartTypeSwitch";
import { ProgressBar } from "@/components/charts/Donut";
import { Sparkline } from "@/components/charts/Sparkline";
import { KpiCard } from "@/components/data/KpiCard";
import { Page } from "@/components/shell/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { BudgetEditor, TagEditor } from "@/components/admin/editors";
import { Card, CardFooter, CardHeader, CardSection } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/Feedback";
import { MenuItem, Popover } from "@/components/ui/Popover";
import { CellStack, Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { SegmentedControl, Tabs } from "@/components/ui/Tabs";
import { formatCompact, formatCurrency, formatCurrencyCompact, formatDelta, formatNumber, formatPointsDelta } from "@/lib/format";
import { dataColor } from "@/lib/colors";
import { useAdminActions, useClientData } from "@/lib/data/context";
import { dayLabels, ratio, type Ad, type Channel, type ChannelId } from "@/lib/mock/client";
import { Divider } from "@/components/ui/Divider";
import { Stat } from "@/components/ui/Stat";
import { ExportButton, PeriodPicker, StatusBadge } from "./shared";

const channelRoutes: Record<ChannelId, string> = {
  facebook: "/performance/facebook",
  instagram: "/performance/instagram",
  google: "/performance/google-ads",
  linkedin: "/performance/linkedin",
};

/**
 * One ad channel: KPIs, trend, budget, campaigns, forms or search terms, and ads.
 * `tabs` lists the sibling channels to switch between (all connected channels by default);
 * `title` overrides the page title ("Meta ads", "Google Ads").
 */
export function PerformanceView({ channel: id, tabs, title = "Performance marketing" }: { channel: ChannelId; tabs?: ChannelId[]; title?: string }) {
  const { channels } = useClientData();
  const admin = useAdminActions();
  const ch = channels[id];
  if (!ch) {
    return (
      <Page title={title}>
        <Card>
          <EmptyState icon={PlugZap} title="This channel isn’t connected" description="Connect the ad account in workspace settings to see its campaigns here." />
        </Card>
      </Page>
    );
  }
  const tabIds = (tabs ?? (Object.keys(channels) as ChannelId[])).filter((k) => channels[k]);
  const href = (k: ChannelId) => (admin ? admin.channelHref(k) : channelRoutes[k]);
  const exportRows: (string | number)[][] = [
    ["Campaign", "Type", "Status", "Daily budget", "Spend", ch.result.many, ch.costLabel],
    ...ch.campaigns.map((c) => [c.name, c.type, c.status, c.dailyBudget, c.spend, c.results, Math.round(c.spend / c.results)]),
  ];

  return (
    <Page
      title={title}
      actions={
        <>
          <PeriodPicker />
          <ExportButton filename={`${ch.id}-campaigns.csv`} rows={exportRows} />
        </>
      }
    >
      {tabIds.length > 1 && (
        <Tabs
          label="Channel"
          value={id}
          items={tabIds.map((k) => ({ id: k, label: channels[k]!.name, href: href(k) }))}
        />
      )}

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
        definition="Spent so far against this month’s agreed budget."
        value={formatCurrency(ch.spend)}
        caption={`${Math.round(used * 100)}% of ${formatCurrency(ch.budget.total)} this month`}
      />
      <KpiCard
        label={ch.result.many}
        definition={ch.id === "google" ? "Actions counted as conversions: form fills, purchases and app installs." : "Form fills and WhatsApp chats from Meta ads."}
        value={formatNumber(ch.results)}
        delta={{ value: ch.resultsDelta, label: formatDelta(ch.resultsDelta), caption: "vs last month" }}
      />
      <KpiCard
        label={ch.costLabel}
        definition={`Spend divided by ${ch.result.many.toLowerCase()}. Lower is better.`}
        value={formatCurrency(ch.cost)}
        delta={{ value: ch.costDelta, label: formatDelta(ch.costDelta), goodWhen: "down", caption: "vs last month" }}
      />
      <KpiCard
        label={ch.extra.label}
        definition={ch.extra.definition}
        value={ch.extra.value}
        delta={{ value: ch.extra.delta, label: formatPointsDelta(ch.extra.delta, Number.isInteger(Math.round(ch.extra.delta * 100) / 10) ? 1 : 2), caption: "vs last month" }}
      />
    </div>
  );
}

function TrendCard({ ch }: { ch: Channel }) {
  const [metric, setMetric] = useState<"results" | "spend" | "cost">("results");
  const [chartType, setChartType] = useState<TrendType>("line");
  const cost = ratio(ch.daily.spend, ch.daily.results);
  const conf = {
    results: { values: ch.daily.results, fmt: formatNumber, axis: formatCompact },
    spend: { values: ch.daily.spend, fmt: (v: number) => formatCurrency(v), axis: formatCurrencyCompact },
    cost: { values: cost, fmt: (v: number) => formatCurrency(v), axis: formatCurrencyCompact },
  }[metric];
  const title = `${ch.result.many} over time`;

  return (
    <Card>
      <CardHeader
        className="flex-wrap gap-y-2"
        title={title}
        action={
          <>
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
            <Divider orientation="vertical" />
            <ChartTypeSwitch value={chartType} onChange={setChartType} />
          </>
        }
      />
      <CardSection>
        <BarTrend
          key={`${ch.id}-${metric}`}
          data={dayLabels.map((label, i) => ({ label, value: conf.values[i] }))}
          label={title}
          formatValue={conf.fmt}
          formatAxis={conf.axis}
          color={dataColor}
          type={chartType}
        />
      </CardSection>
    </Card>
  );
}

function BudgetCard({ ch }: { ch: Channel }) {
  const admin = useAdminActions();
  const used = ch.spend / ch.budget.total;
  const remaining = ch.budget.total - ch.spend;
  const dailyAvg = Math.round(ch.spend / 30);
  const onTrack = ch.budget.expected <= ch.budget.total;
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Ad budget"
        action={
          <>
            <Badge tone={onTrack ? "success" : "warning"}>{onTrack ? "On track" : "Over budget"}</Badge>
            {admin && <BudgetEditor value={ch.budget.total} onSave={(v) => admin.setBudget(ch.id, v)} />}
          </>
        }
      />
      <CardSection className="flex flex-1 flex-col gap-4">
        <div>
          <p className="metric">
            {formatCurrency(ch.spend)} <span className="text-base font-medium text-fg-secondary">of {formatCurrency(ch.budget.total)}</span>
          </p>
          <ProgressBar className="mt-3 h-2.5" value={used} label="Budget used" />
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
                <Sparkline values={c.trend} className="h-8 w-24" label={`${c.name} ${ch.result.many.toLowerCase()} trend`} />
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
      <CardHeader
        divider
        title={ch.formsTitle ?? "Lead forms"}
        description={ch.source === "LinkedIn" ? "Forms pre-filled from LinkedIn profiles" : "Instant forms people fill without leaving Meta"}
      />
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
                    <ProgressBar value={rate / 0.15} label={`${f.name} completion`} className="w-16" />
                    <span className="tabular text-sm">{(rate * 100).toFixed(1)}%</span>
                  </div>
                </TD>
                <TD>
                  <Badge>{f.destination}</Badge>
                </TD>
              </TR>
            );
          })}
        </TBody>
      </Table>
    </Card>
  );
}

function SearchTermsCard({ ch }: { ch: Channel }) {
  const { searchTermCost } = useClientData();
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
  Document: FileText,
};

function AdsCard({ ch }: { ch: Channel }) {
  const admin = useAdminActions();
  const [tag, setTag] = useState<string | null>(null);
  const tags = [...new Set(ch.ads.flatMap((a) => a.tags))];
  const ads = tag ? ch.ads.filter((a) => a.tags.includes(tag)) : ch.ads;
  const linkedin = ch.source === "LinkedIn";
  const showInstalls = !linkedin && ch.ads.some((a) => a.installs != null);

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
                {tag ?? (admin ? "Filter by tag" : "Tags")}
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
            {linkedin ? (
              <>
                <TH numeric>Followers</TH>
                <TH numeric>Engagement</TH>
              </>
            ) : (
              <TH numeric>Hook rate</TH>
            )}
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
                        className="grid size-10 shrink-0 place-items-center rounded-md bg-surface-subdued text-fg-secondary ring-1 ring-border"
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
                {linkedin ? (
                  <>
                    <TD numeric>{a.followers != null ? formatNumber(a.followers) : "—"}</TD>
                    <TD numeric>{a.engagement != null ? `${a.engagement.toFixed(1)}%` : "—"}</TD>
                  </>
                ) : (
                  <TD numeric>{a.hookRate != null ? `${a.hookRate.toFixed(1)}%` : "—"}</TD>
                )}
                <TD>
                  <Sparkline values={a.trend} className="h-8 w-24" />
                </TD>
                <TD>
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {a.tags.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                    {admin && (
                      <TagEditor
                        label={a.name}
                        value={a.tags}
                        options={admin.allTags}
                        onChange={(next) => admin.setAdTags(ch.id, a.name, next)}
                      />
                    )}
                  </span>
                </TD>
              </TR>
            );
          })}
        </TBody>
      </Table>
      <CardFooter>
        {ads.length} ads · Synced from {ch.source} 2 hours ago · Tags set by the Arcle team
      </CardFooter>
    </Card>
  );
}
