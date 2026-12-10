"use client";

import { useState } from "react";
import { BarTrend } from "@/components/charts/BarTrend";
import { ProgressBar, ProgressRing } from "@/components/charts/Donut";
import { BreakdownCard } from "@/components/data/BreakdownCard";
import { KpiCard } from "@/components/data/KpiCard";
import { Page } from "@/components/shell/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardSection } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import { CellStack, Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { SegmentedControl } from "@/components/ui/Tabs";
import { Term } from "@/components/ui/Tooltip";
import { accentFill, accentSoft, categorical, metricAccent, type Accent } from "@/lib/colors";
import { formatCompact, formatDelta, formatNumber, formatPointsDelta } from "@/lib/format";
import { dayLabels, website as w, workspaces } from "@/lib/mock/client";
import { PeriodPicker, Stat } from "./shared";

const kpiStyle: Record<string, { trend: number[]; accent: Accent }> = {
  Visitors: { trend: w.visitors, accent: metricAccent.visitors },
  Sessions: { trend: w.sessions, accent: metricAccent.sessions },
  "Form submissions": { trend: w.forms, accent: metricAccent.forms },
};

export function WebsiteView() {
  const [range, setRange] = useState<"this" | "both">("both");
  const site = workspaces[0].site;
  const sourceTotal = w.sources.reduce((a, s) => a + s.value, 0);
  const formTotal = w.formBreakdown.reduce((a, f) => a + f.value, 0);

  return (
    <Page
      title="Website"
      subtitle={
        <span className="inline-flex items-center gap-2">
          {site} <Badge tone="success">Live</Badge>
        </span>
      }
      actions={<PeriodPicker />}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {w.kpis.map((k) => (
          <KpiCard
            key={k.label}
            label={k.label}
            definition={k.definition}
            value={formatNumber(k.value)}
            delta={{ value: k.delta, label: formatDelta(k.delta), caption: "vs last month" }}
            trend={kpiStyle[k.label]?.trend}
            accent={kpiStyle[k.label]?.accent}
          />
        ))}
        <KpiCard
          label="Conversion rate"
          accent={metricAccent.conversion}
          definition="Share of sessions that ended in a form submission."
          value={w.conversionRate.value}
          delta={{ value: w.conversionRate.deltaPts, label: formatPointsDelta(w.conversionRate.deltaPts), caption: "vs last month" }}
        />
      </div>

      <Card>
        <CardSection className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {w.secondary.map((s) => (
            <Stat key={s.label} label={s.definition ? <Term definition={s.definition}>{s.label}</Term> : s.label} value={s.value} />
          ))}
        </CardSection>
      </Card>

      <Card>
        <CardHeader
          title="Visitors per day"
          description={`${formatNumber(w.visitors.reduce((a, b) => a + b, 0))} visitors this period`}
          action={
            <SegmentedControl
              label="Comparison"
              value={range}
              onChange={(v) => setRange(v as typeof range)}
              items={[
                { id: "both", label: "Compare to previous" },
                { id: "this", label: "This period" },
              ]}
            />
          }
        />
        <CardSection>
          <BarTrend
            data={dayLabels.map((label, i) => ({ label, value: w.visitors[i], previous: range === "both" ? w.visitorsPrev[i] : undefined }))}
            label="Visitors per day"
            formatValue={formatNumber}
            formatAxis={formatCompact}
            color={accentFill(metricAccent.visitors)}
          />
        </CardSection>
      </Card>

      <BreakdownCard
        title="Where visitors come from"
        definition="First source of each visit, from Google Analytics."
        total={formatCompact(sourceTotal)}
        rows={w.sources.map((s, i) => ({ ...s, display: formatNumber(s.value), color: accentFill(categorical[i % categorical.length]) }))}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader divider title="Top pages" description="Most viewed pages and the forms filled on them" />
          <Table>
            <THead>
              <TR>
                <TH>Page</TH>
                <TH numeric>Views</TH>
                <TH numeric>Avg. time</TH>
                <TH numeric>Form fills</TH>
              </TR>
            </THead>
            <TBody>
              {w.pages.map((p) => (
                <TR key={p.path}>
                  <TD>
                    <CellStack title={<span className="font-mono text-sm">{p.path}</span>} meta={p.title} />
                  </TD>
                  <TD numeric>{formatNumber(p.views)}</TD>
                  <TD numeric>{p.time}</TD>
                  <TD numeric>{formatNumber(p.fills)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>

        <Card>
          <CardHeader divider title="Form submissions" description={`${formatNumber(formTotal)} total, by form`} />
          <CardSection>
            <ul className="flex flex-col gap-4">
              {w.formBreakdown.map((f, i) => (
                <li key={f.label}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-base text-fg">{f.label}</span>
                    <span className="flex shrink-0 items-baseline gap-2">
                      <span className="tabular text-base font-semibold">{formatNumber(f.value)}</span>
                      <Delta value={f.delta} label={formatDelta(f.delta, 0)} />
                    </span>
                  </div>
                  <ProgressBar className="mt-2" value={f.value / formTotal} color={accentFill(categorical[i])} label={`${f.label} share`} />
                </li>
              ))}
            </ul>
          </CardSection>
        </Card>
      </div>

      <Card>
        <CardHeader divider title="Page speed" description="Checked today with Google PageSpeed" />
        <div className="grid divide-y divide-border md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:divide-x md:divide-y-0">
          <CardSection className="flex items-center justify-around gap-6">
            <SpeedScore label="Mobile score" value={w.speed.mobile} />
            <SpeedScore label="Desktop score" value={w.speed.desktop} />
          </CardSection>
          <Table>
            <THead>
              <TR>
                <TH>Core Web Vitals</TH>
                <TH numeric>Value</TH>
                <TH>Status</TH>
              </TR>
            </THead>
            <TBody>
              {w.speed.vitals.map((v) => (
                <TR key={v.code}>
                  <TD>
                    <CellStack title={v.label} meta={v.code} />
                  </TD>
                  <TD numeric>{v.value}</TD>
                  <TD>
                    <Badge tone={v.status === "Good" ? "success" : "warning"}>{v.status}</Badge>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      </Card>
    </Page>
  );
}

function SpeedScore({ label, value }: { label: string; value: number }) {
  const accent: Accent = value >= 90 ? "green" : value >= 50 ? "amber" : "pink";
  const color = accentFill(accent);
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <ProgressRing value={value / 100} size={96} thickness={9} color={color} track={accentSoft(accent)} label={`${label}: ${value} out of 100`} />
        <span className="absolute inset-0 grid place-items-center">
          <span className="tabular text-2xl font-bold" style={{ color: `var(--color-accent-${accent}-ink)` }}>{value}</span>
        </span>
      </div>
      <span className="text-sm font-medium text-fg-secondary">{label}</span>
    </div>
  );
}
