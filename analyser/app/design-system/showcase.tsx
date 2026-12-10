"use client";

import { Globe, Home, Inbox, Megaphone, MessageSquare, Settings } from "lucide-react";
import { useState } from "react";
import { BarTrend } from "@/components/charts/BarTrend";
import { AiSummary } from "@/components/data/AiSummary";
import { BreakdownCard } from "@/components/data/BreakdownCard";
import { DateRangePicker, resolvePreset, type DateRange, type RangePreset } from "@/components/data/DateRangePicker";
import { KpiCard } from "@/components/data/KpiCard";
import { StatCard } from "@/components/data/StatCard";
import { AppShell, Page, SectionTitle } from "@/components/shell/AppShell";
import type { NavLink, NavSection } from "@/components/shell/nav";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader, CardSection } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { CellStack, Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { accentFill, accentSoft, categorical, metricAccent } from "@/lib/colors";
import { formatCompact, formatCurrency, formatCurrencyCompact, formatDelta, formatNumber } from "@/lib/format";

const nav: NavSection[] = [
  {
    items: [
      { label: "Overview", href: "/design-system", icon: Home },
      { label: "Ads", href: "/design-system/ads", icon: Megaphone },
      { label: "Website", href: "/design-system/website", icon: Globe },
      { label: "Leads", href: "/design-system/leads", icon: Inbox, count: 12 },
      { label: "Messages", href: "/design-system/messages", icon: MessageSquare },
    ],
  },
];
const navFooter: NavLink[] = [{ label: "Settings", href: "/design-system/settings", icon: Settings }];

// Deterministic sample data (same on server and client): gentle growth, quieter weekends, small noise.
function series(n: number, base: number, growth: number, seed: number) {
  let x = seed;
  const rand = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, (_, i) => {
    const weekday = new Date(2026, 10, 10 + i).getDay();
    const weekend = weekday === 0 || weekday === 6 ? 0.72 : 1;
    return Math.round(base * (1 + growth * (i / n)) * weekend * (0.9 + rand() * 0.2));
  });
}

const spend = series(30, 4300, 0.18, 7);
const spendPrev = series(30, 4100, 0.08, 3);
const leads = series(30, 19, 0.25, 11);
const leadsPrev = series(30, 17, 0.1, 5);
const days = Array.from({ length: 30 }, (_, i) =>
  new Date(2026, 10, 10 + i).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
);
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

const campaigns = [
  { name: "Implants – Lead form", channel: "Facebook", status: "Active", tone: "success", spend: 48200, leads: 61 },
  { name: "Whitening offer", channel: "Instagram", status: "Learning", tone: "warning", spend: 22400, leads: 19 },
  { name: "Brand search", channel: "Google Ads", status: "Paused", tone: "neutral", spend: 9800, leads: 8 },
] as const;

export function Showcase() {
  const [preset, setPreset] = useState<RangePreset>("last30");
  const [range, setRange] = useState<DateRange>(() => resolvePreset("last30", new Date(2026, 11, 10)));
  const [metric, setMetric] = useState<"spend" | "leads">("spend");

  const isSpend = metric === "spend";
  const trend = days.map((label, i) => ({
    label,
    value: isSpend ? spend[i] : leads[i],
    previous: isSpend ? spendPrev[i] : leadsPrev[i],
  }));

  return (
    <AppShell nav={nav} navFooter={navFooter} accountName="Sunrise Dental" accountInitials="SD">
      <Page title="Overview">
        <DateRangePicker
          value={range}
          preset={preset}
          onChange={(r, p) => {
            setRange(r);
            setPreset(p);
          }}
        />

        <AiSummary
          headline="A strong month: leads up 12% while cost per lead fell."
          generated="Written today from your Meta and Google Ads data"
          insights={[
            { kind: "win", title: "Reels brought the most leads", text: "Short videos on Instagram cost the least per lead.", metric: "+24% leads", href: "/design-system/ads" },
            { kind: "watch", title: "Search costs are rising", text: "Cost per click on brand terms went up this week.", metric: "+9% CPC" },
            { kind: "next", title: "New campaign on Monday", text: "Christmas gifting goes live with four new creatives.", metric: "In 3 days" },
          ]}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <KpiCard
            accent={metricAccent.spend}
            label="Ad spend"
            definition="Total spent on Meta and Google Ads."
            value={formatCurrency(sum(spend))}
            delta={{ value: 0.082, label: formatDelta(0.082), goodWhen: "neutral" }}
            trend={spend}
            selected={isSpend}
            onSelect={() => setMetric("spend")}
          />
          <KpiCard
            label="Leads"
            accent={metricAccent.results}
            definition="Form fills, calls and WhatsApp chats from ads."
            value={formatNumber(sum(leads))}
            delta={{ value: 0.124, label: formatDelta(0.124), goodWhen: "up" }}
            trend={leads}
            selected={!isSpend}
            onSelect={() => setMetric("leads")}
          />
          <KpiCard
            label="Cost per lead"
            accent={metricAccent.cost}
            definition="Ad spend divided by leads. Lower is better."
            value={formatCurrency(Math.round(sum(spend) / sum(leads)))}
            delta={{ value: -0.036, label: formatDelta(-0.036), goodWhen: "down" }}
          />
        </div>

        <Card>
          <CardHeader title={isSpend ? "Daily ad spend" : "Daily leads"} />
          <CardSection>
            <BarTrend
              data={trend}
              label={isSpend ? "Daily ad spend" : "Daily leads"}
              formatValue={isSpend ? (v) => formatCurrency(v) : formatNumber}
              formatAxis={isSpend ? formatCurrencyCompact : formatCompact}
              color={accentFill(isSpend ? metricAccent.spend : metricAccent.results)}
            />
          </CardSection>
        </Card>

        <BreakdownCard
          title="Spend by channel"
          total={formatCurrencyCompact(248500)}
          viewAllHref="/design-system/ads"
          rows={[
            { label: "Facebook", value: 112000, display: formatCurrency(112000), color: "var(--color-chart-1)" },
            { label: "Google Ads", value: 72000, display: formatCurrency(72000), color: "var(--color-chart-2)" },
            { label: "Instagram", value: 64500, display: formatCurrency(64500), color: "var(--color-chart-3)" },
          ]}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <StatCard title="Monthly budget" value={formatCurrency(75600)} progress={0.84} footer={`84% of ${formatCurrency(90000)} used`} />
          <StatCard title="Data sources" value="3 of 5" progress={0.6} footer="Connect Clarity and Business Profile" />
        </div>

        <SectionTitle>Components</SectionTitle>

        <Card>
          <CardHeader title="Rules" description="What we never put on a page." divider />
          <CardSection>
            <ul className="flex flex-col gap-2 text-base text-fg">
              <li>No dots, swatches or bullet markers: not in legends, tabs, badges, chart titles, tooltips or timelines. Colour goes on the data itself (bars, lines, numbers).</li>
              <li>No decorative icon tiles on KPI cards. A card is label, value, change and sparkline.</li>
              <li>No gradients or rainbow strips. Each surface is one flat colour.</li>
              <li>No category labels above a number when the number already says it.</li>
            </ul>
          </CardSection>
        </Card>

        <Card>
          <CardHeader title="Accent palette" description="One hue per metric, channel or category. Status colours stay green, amber and red." divider />
          <CardSection className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {categorical.map((a) => (
              <div key={a} className="overflow-hidden rounded-lg border border-border">
                <div className="h-12" style={{ background: accentFill(a) }} />
                <div className="px-2.5 py-2" style={{ background: accentSoft(a) }}>
                  <span className="text-sm font-semibold capitalize" style={{ color: `var(--color-accent-${a}-ink)` }}>
                    {a}
                  </span>
                </div>
              </div>
            ))}
          </CardSection>
        </Card>

        <Card>
          <CardSection className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary</Button>
            <Button>Secondary</Button>
            <Button variant="plain">Link</Button>
            <span className="mx-1 h-5 w-px bg-border" />
            <Badge tone="success">
              Active
            </Badge>
            <Badge tone="warning">
              Learning
            </Badge>
            <Badge>Paused</Badge>
            <span className="mx-1 h-5 w-px bg-border" />
            <Badge tone="brand">Budget</Badge>
            <Badge tone="violet">Targeting</Badge>
            <Badge tone="pink">Creative</Badge>
            <Badge tone="orange">Keywords</Badge>
            <Badge tone="teal">Offer</Badge>
          </CardSection>
        </Card>

        <Card>
          <CardHeader title="Campaigns" divider />
          <Table>
            <THead>
              <TR>
                <TH>Campaign</TH>
                <TH>Status</TH>
                <TH numeric>Spend</TH>
                <TH numeric>Leads</TH>
              </TR>
            </THead>
            <TBody>
              {campaigns.map((c) => (
                <TR key={c.name} interactive>
                  <TD>
                    <CellStack title={c.name} meta={c.channel} />
                  </TD>
                  <TD>
                    <Badge tone={c.tone}>
                      {c.status}
                    </Badge>
                  </TD>
                  <TD numeric>{formatCurrency(c.spend)}</TD>
                  <TD numeric>{c.leads}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <CardFooter>Synced 2 hours ago</CardFooter>
        </Card>

        <Card>
          <CardHeader title="Form" divider />
          <CardSection className="grid gap-4 sm:grid-cols-2">
            <Input label="Business name" placeholder="Sunrise Dental" />
            <Select
              label="Industry"
              options={[
                { value: "health", label: "Healthcare" },
                { value: "realestate", label: "Real estate" },
              ]}
            />
          </CardSection>
        </Card>
      </Page>
    </AppShell>
  );
}
