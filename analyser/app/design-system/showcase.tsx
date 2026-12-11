"use client";

import { ChevronDown, Copy, Download, Inbox, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BarTrend, type TrendType } from "@/components/charts/BarTrend";
import { ChartTypeSwitch } from "@/components/charts/ChartTypeSwitch";
import { ProgressBar, ProgressRing } from "@/components/charts/Donut";
import { Sparkline } from "@/components/charts/Sparkline";
import { ConnectionRow } from "@/components/admin/ConnectionRow";
import { AiSummary } from "@/components/data/AiSummary";
import { BreakdownCard } from "@/components/data/BreakdownCard";
import { ChangeCard } from "@/components/data/ChangeCard";
import { ClientCard } from "@/components/data/ClientCard";
import { Conversation } from "@/components/data/Conversation";
import { DateRangePicker, resolvePreset, type DateRange, type RangePreset } from "@/components/data/DateRangePicker";
import { KpiCard } from "@/components/data/KpiCard";
import { StatCard } from "@/components/data/StatCard";
import { Timeline } from "@/components/data/Timeline";
import { Logo } from "@/components/shell/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, CountBadge } from "@/components/ui/Badge";
import { Button, TextLink } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader, CardSection } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import { Divider } from "@/components/ui/Divider";
import { Drawer } from "@/components/ui/Drawer";
import { Banner, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { Checkbox, DateInput, Input, PasswordInput, SearchInput, Select, Switch, Textarea } from "@/components/ui/Field";
import { FileLink, List, ListItem } from "@/components/ui/List";
import { FormSection, Modal } from "@/components/ui/Modal";
import { MenuDivider, MenuItem, MenuLabel, Popover } from "@/components/ui/Popover";
import { Stat } from "@/components/ui/Stat";
import { CellStack, Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { SegmentedControl, Tabs } from "@/components/ui/Tabs";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { Term, Tooltip } from "@/components/ui/Tooltip";
import { dataColor } from "@/lib/colors";
import type { Connection } from "@/lib/mock/admin";
import type { Message } from "@/lib/mock/client";
import { formatCompact, formatCurrency, formatCurrencyCompact, formatDelta, formatNumber } from "@/lib/format";
import { colorGroups, layoutTokens, motion, radii, shadows, spacing, typeRoles, typeScale } from "./tokens";

/* ---------------------------------------------------------------- sample data */

// Deterministic (same on server and client): gentle growth, quieter weekends, small noise.
function series(n: number, base: number, growth: number, seed: number) {
  let x = seed;
  const rand = () => (x = (x * 9301 + 49297) % 233280) / 233280;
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
const TODAY = new Date(2026, 11, 10);

const campaigns = [
  { name: "Implants – Lead form", channel: "Facebook", status: "Active", tone: "success", spend: 48200, leads: 61 },
  { name: "Whitening offer", channel: "Instagram", status: "Learning", tone: "warning", spend: 22400, leads: 19 },
  { name: "Brand search", channel: "Google Ads", status: "Paused", tone: "neutral", spend: 9800, leads: 8 },
] as const;

const sampleThread: Message[] = [
  { id: "1", from: "them", text: "Hi Rohan, the site-visit form now asks for budget range.", time: "11:02 AM", day: "Yesterday" },
  { id: "2", from: "me", text: "Thanks! Can you send the report for last 30 days?", time: "9:14 AM" },
  { id: "3", from: "them", text: "Here it is.", time: "9:40 AM", attachment: { name: "Report, Nov 2026.pdf", meta: "PDF · 1.2 MB" } },
];

const sampleConnections: Connection[] = [
  { id: "facebook", detail: "Mirai Skincare", state: "connected", lastSync: "2 hours ago" },
  { id: "google", detail: "482-114-0921", state: "reauth", lastSync: "3 days ago" },
  { id: "linkedin", state: "none" },
];

/** Toasts need their provider; the app mounts it once in the admin shell. */
function ToastDemo() {
  const toast = useToast();
  return <Button onClick={() => toast("Update sent to Mirai. Priya gets an email.")}>Show toast</Button>;
}

/* ---------------------------------------------------------------- page structure */

const toc: { group: string; items: { id: string; label: string }[] }[] = [
  {
    group: "Foundations",
    items: [
      { id: "principles", label: "Principles" },
      { id: "colour", label: "Colour" },
      { id: "typography", label: "Typography" },
      { id: "spacing", label: "Spacing and layout" },
      { id: "shape", label: "Radius and elevation" },
      { id: "motion", label: "Motion" },
      { id: "icons", label: "Icons" },
    ],
  },
  {
    group: "Components",
    items: [
      { id: "buttons", label: "Buttons" },
      { id: "status", label: "Status and change" },
      { id: "forms", label: "Forms" },
      { id: "navigation", label: "Tabs and toggles" },
      { id: "cards", label: "Cards and lists" },
      { id: "tables", label: "Tables" },
      { id: "feedback", label: "Feedback" },
      { id: "overlays", label: "Overlays" },
      { id: "avatars", label: "Avatars" },
    ],
  },
  {
    group: "Data display",
    items: [
      { id: "metrics", label: "Metrics" },
      { id: "charts", label: "Charts" },
      { id: "progress", label: "Progress" },
      { id: "summaries", label: "Summaries and logs" },
      { id: "messages", label: "Messages" },
    ],
  },
  {
    group: "Patterns",
    items: [
      { id: "layout", label: "Page layout" },
      { id: "team", label: "Team view" },
    ],
  },
];

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-20 flex-col gap-4">
      <div>
        <h2 className="heading-section">{title}</h2>
        <p className="caption mt-1 max-w-2xl text-base">{description}</p>
      </div>
      {children}
    </section>
  );
}

/** One component on a card: name, when to use it, a live demo and the import path. */
function Specimen({
  title,
  use,
  from,
  children,
  bodyClassName,
}: {
  title: string;
  use: ReactNode;
  from: string;
  children: ReactNode;
  bodyClassName?: string;
}) {
  return (
    <Card>
      <CardHeader title={title} description={use} divider />
      <CardSection className={bodyClassName ?? "flex flex-wrap items-center gap-3"}>{children}</CardSection>
      <CardFooter className="font-mono text-xs">{from}</CardFooter>
    </Card>
  );
}

/** Writes a CSS custom property's live value; no state, so it never re-renders. */
function CssValue({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.textContent = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }, [name]);
  return <span ref={ref} className="font-mono text-xs" />;
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-xs bg-surface-subdued px-1 font-mono text-xs text-fg">{children}</code>;
}

/* ---------------------------------------------------------------- showcase */

export function Showcase() {
  const [preset, setPreset] = useState<RangePreset>("last30");
  const [range, setRange] = useState<DateRange>(() => resolvePreset("last30", TODAY));
  const [metric, setMetric] = useState<"spend" | "leads">("spend");
  const [chartType, setChartType] = useState<TrendType>("bar");
  const [tab, setTab] = useState("facebook");
  const [filter, setFilter] = useState("all");
  const [notify, setNotify] = useState(true);
  const [picked, setPicked] = useState<string | null>("report");
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [connections, setConnections] = useState(sampleConnections);
  const [replay, setReplay] = useState(0);

  const isSpend = metric === "spend";
  const trend = days.map((label, i) => ({
    label,
    value: isSpend ? spend[i] : leads[i],
    previous: isSpend ? spendPrev[i] : leadsPrev[i],
  }));

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 flex h-topbar items-center gap-3 border-b border-topbar-border bg-topbar px-4 backdrop-blur-md sm:px-6">
        <Logo inverse={false} />
        <Divider orientation="vertical" />
        <span className="heading-sub">Design system</span>
        <span className="caption ml-auto hidden sm:inline">
          Source of truth: <Code>app/globals.css</Code> and <Code>components/ui</Code>
        </span>
      </header>

      <div className="mx-auto flex max-w-7xl gap-10 px-4 sm:px-6">
        <nav aria-label="Design system" className="sticky top-topbar hidden max-h-[calc(100dvh-var(--spacing-topbar))] w-52 shrink-0 self-start overflow-y-auto py-8 lg:block">
          {toc.map((g) => (
            <div key={g.group} className="mb-6">
              <p className="caption mb-1 px-3 font-semibold">{g.group}</p>
              {g.items.map((i) => (
                <a
                  key={i.id}
                  href={`#${i.id}`}
                  className="flex h-8 items-center rounded-md px-3 text-base font-medium text-fg-secondary transition-colors hover:bg-fill-hover hover:text-fg"
                >
                  {i.label}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <main className="flex min-w-0 flex-1 flex-col gap-14 py-8">
          <div>
            <h1 className="heading-page">Arcle design system</h1>
            <p className="caption mt-1 max-w-2xl text-base">
              Tokens, components and rules for the client analytics app. Quiet grey interface, one blue for data, status colours
              only for status. Everything on this page is the real component, rendered from the live tokens.
            </p>
          </div>

          {/* ============================================================ FOUNDATIONS */}

          <Section id="principles" title="Principles" description="What every screen follows. If a design needs to break one, change the rule here first.">
            <Card>
              <List>
                <ListItem
                  title="The interface is grey; the data is blue"
                  description="Chrome, cards and controls are neutral. Every series is the one data blue, the comparison period is grey. No colour per metric, channel or tag."
                />
                <ListItem
                  title="Green, amber and red only mean something"
                  description="Status (active, learning, failed) and whether a change is good or bad. Never decoration, never a category."
                />
                <ListItem
                  title="No dots, swatches or bullet markers"
                  description="Not in legends, tabs, badges, chart titles, tooltips or timelines. Put colour on the data itself: bars, lines, numbers."
                />
                <ListItem
                  title="No decoration"
                  description="No gradients, no rainbow strips, no icon tiles on KPI cards. Each surface is one flat colour. A KPI card is label, value, change."
                />
                <ListItem
                  title="Say it once"
                  description="No category label above a number that already says it. Captions support; they don't repeat."
                />
                <ListItem
                  title="Tokens, not values"
                  description="No raw hex, no [arbitrary] sizes, no black/[…] washes in components. Reuse a token or add one to globals.css."
                />
              </List>
            </Card>
          </Section>

          <Section
            id="colour"
            title="Colour"
            description="Semantic names only (bg-surface, text-fg-secondary, bg-chart-line), so a dark theme can swap values without touching components."
          >
            {colorGroups.map((g) => (
              <Card key={g.title}>
                <CardHeader title={g.title} description={g.description} divider />
                <CardSection className="grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
                  {g.tokens.map((t) => (
                    <div key={t.name} className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className="h-10 w-14 shrink-0 rounded-md shadow-card"
                        style={{ background: `var(--color-${t.name})` }}
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-sm text-fg">{t.name}</span>
                        <span className="caption block truncate">
                          <CssValue name={`--color-${t.name}`} />
                        </span>
                        <span className="caption block truncate">{t.use}</span>
                      </span>
                    </div>
                  ))}
                </CardSection>
              </Card>
            ))}
          </Section>

          <Section
            id="typography"
            title="Typography"
            description="Manrope throughout, tabular figures for every number. A compact scale with base at 14px; reach for a role before a size."
          >
            <Card>
              <CardHeader title="Roles" description="Utilities in globals.css that set size, weight, tracking and colour together." divider />
              <List>
                {typeRoles.map((r) => (
                  <ListItem key={r.cls} title={<span className={r.cls}>{r.sample}</span>} description={r.use} trailing={<Code>{r.cls}</Code>} />
                ))}
              </List>
            </Card>
            <Card>
              <CardHeader title="Scale" description="text-* sizes with their paired line heights." divider />
              <Table>
                <THead>
                  <TR>
                    <TH>Token</TH>
                    <TH>Sample</TH>
                    <TH numeric>Size</TH>
                    <TH numeric>Line</TH>
                    <TH>Used for</TH>
                  </TR>
                </THead>
                <TBody>
                  {typeScale.map((t) => (
                    <TR key={t.name}>
                      <TD>
                        <Code>text-{t.name}</Code>
                      </TD>
                      <TD>
                        <span style={{ fontSize: `var(--text-${t.name})`, lineHeight: `var(--text-${t.name}--line-height)` }}>Leads are up 12%</span>
                      </TD>
                      <TD numeric>
                        <CssValue name={`--text-${t.name}`} />
                      </TD>
                      <TD numeric>
                        <CssValue name={`--text-${t.name}--line-height`} />
                      </TD>
                      <TD className="caption">{t.use}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </Card>
            <Card>
              <CardHeader title="Weights and numbers" divider />
              <CardSection className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-lg font-medium">Medium 500</p>
                  <p className="caption">Labels, nav, table text</p>
                </div>
                <div>
                  <p className="text-lg font-semibold">Semibold 600</p>
                  <p className="caption">Buttons, sub-headings, badges</p>
                </div>
                <div>
                  <p className="text-lg font-bold">Bold 700</p>
                  <p className="caption">Page and card titles, metrics</p>
                </div>
                <div className="sm:col-span-3">
                  <p className="metric">₹1,11,111 · ₹8,88,888</p>
                  <p className="caption">
                    Add <Code>tabular</Code> (or use a metric role) wherever numbers line up in columns or update live.
                  </p>
                </div>
              </CardSection>
            </Card>
          </Section>

          <Section
            id="spacing"
            title="Spacing and layout"
            description="Tailwind's 4px scale. Cards pad 16px (20px from sm), sit 16px apart, and the page column tops out at max-w-page."
          >
            <Card>
              <CardHeader title="Scale" divider />
              <CardSection className="flex flex-col gap-2">
                {spacing.map((n) => (
                  <div key={n} className="flex items-center gap-4">
                    <Code>{n}</Code>
                    <span className="caption w-12 tabular">{n * 4}px</span>
                    <span className="h-3 rounded-xs bg-chart-line" style={{ width: `calc(var(--spacing) * ${n})` }} />
                  </div>
                ))}
              </CardSection>
            </Card>
            <Card>
              <CardHeader title="Layout tokens" divider />
              <List>
                {layoutTokens.map((t) => (
                  <ListItem key={t.name} title={<span className="font-mono text-sm">{t.name}</span>} description={t.use} trailing={<CssValue name={t.name} />} />
                ))}
              </List>
            </Card>
          </Section>

          <Section id="shape" title="Radius and elevation" description="Soft corners that grow with the surface. Shadows are mostly a 1px edge; only floating things cast one.">
            <Card>
              <CardHeader title="Radius" divider />
              <CardSection className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                {radii.map((r) => (
                  <div key={r.name}>
                    <div className="h-16 bg-surface-subdued shadow-card" style={{ borderRadius: `var(--radius-${r.name})` }} />
                    <p className="mt-2 font-mono text-sm">rounded-{r.name}</p>
                    <p className="caption">{r.use}</p>
                  </div>
                ))}
              </CardSection>
            </Card>
            <Card>
              <CardHeader title="Elevation" divider />
              <CardSection className="grid grid-cols-2 gap-6 bg-canvas sm:grid-cols-4">
                {shadows.map((s) => (
                  <div key={s.name}>
                    <div className="h-16 rounded-lg bg-surface" style={{ boxShadow: `var(--shadow-${s.name})` }} />
                    <p className="mt-2 font-mono text-sm">shadow-{s.name}</p>
                    <p className="caption">{s.use}</p>
                  </div>
                ))}
              </CardSection>
            </Card>
          </Section>

          <Section
            id="motion"
            title="Motion"
            description="Short and decelerating (ease-out, 100–200ms). Motion confirms where something came from; it never decorates. All of it collapses under prefers-reduced-motion."
          >
            <Card>
              <CardHeader title="Entrances" action={<Button size="sm" onClick={() => setReplay((r) => r + 1)}>Replay</Button>} divider />
              <CardSection className="grid gap-4 overflow-hidden sm:grid-cols-3">
                {motion.map((m) => (
                  <div key={`${m.name}-${replay}`}>
                    <div className={`h-16 rounded-lg bg-surface shadow-popover ${m.cls}`} />
                    <p className="mt-2 font-mono text-sm">{m.cls}</p>
                    <p className="caption">{m.use}</p>
                  </div>
                ))}
              </CardSection>
              <CardFooter>
                Easing <Code>--ease-out</Code> <CssValue name="--ease-out" />. Buttons press 1px down; hover and colour changes run 100–150ms.
              </CardFooter>
            </Card>
          </Section>

          <Section
            id="icons"
            title="Icons"
            description="lucide-react, stroke 1.75–2. Icons label actions; they're never a decorative tile."
          >
            <Card>
              <CardSection className="grid gap-4 sm:grid-cols-3">
                <div className="flex items-center gap-3">
                  <Pencil className="size-4" />
                  <span>
                    <Code>size-4</Code> <span className="caption">inline, in buttons, menus</span>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Inbox className="size-icon" />
                  <span>
                    <Code>size-icon</Code> <span className="caption">nav and toolbar (18px)</span>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Download className="size-5" />
                  <span>
                    <Code>size-5</Code> <span className="caption">banners, empty states, close</span>
                  </span>
                </div>
              </CardSection>
            </Card>
          </Section>

          {/* ============================================================ COMPONENTS */}

          <Section id="buttons" title="Buttons" description="One primary action per view. Secondary for everything else; tertiary in toolbars and dense rows.">
            <Specimen title="Variants" use="primary · secondary · tertiary · critical · plain" from='import { Button } from "@/components/ui/Button"'>
              <Button variant="primary">Save changes</Button>
              <Button>Export</Button>
              <Button variant="tertiary">Cancel</Button>
              <Button variant="critical" icon={<Trash2 className="size-4" />}>
                Delete
              </Button>
              <Button variant="plain">View all</Button>
            </Specimen>
            <Specimen title="Sizes and states" use="sm in tables and card headers, md by default, lg on auth pages." from="size · icon · iconOnly · loading · disabled · fullWidth">
              <Button size="sm">Small</Button>
              <Button>Medium</Button>
              <Button size="lg">Large</Button>
              <Divider orientation="vertical" />
              <Button icon={<Plus className="size-4" />}>Add client</Button>
              <Button trailingIcon={<ChevronDown className="size-4" />}>Last 30 days</Button>
              <Tooltip content="Download report">
                <Button variant="tertiary" iconOnly aria-label="Download report" icon={<Download className="size-icon" />} />
              </Tooltip>
              <Divider orientation="vertical" />
              <Button variant="primary" loading>
                Saving
              </Button>
              <Button disabled>Disabled</Button>
            </Specimen>
            <Specimen title="Links" use="TextLink inside sentences; LinkButton when a link should look like a button." from='import { LinkButton, TextLink } from "@/components/ui/Button"'>
              <p>
                Cost per lead is missing. <TextLink href="#buttons">Add cost per item</TextLink> to see it.
              </p>
            </Specimen>
          </Section>

          <Section id="status" title="Status and change" description="Coloured text, not filled pills. Delta colours follow whether a change is good, not its sign.">
            <Specimen title="Badge" use="Status only. Categories (channels, tags) stay neutral." from='import { Badge, CountBadge } from "@/components/ui/Badge"'>
              <Badge tone="success">Active</Badge>
              <Badge tone="warning">Learning</Badge>
              <Badge tone="critical">Rejected</Badge>
              <Badge tone="info">Scheduled</Badge>
              <Badge>Paused</Badge>
              <Divider orientation="vertical" />
              <Badge>Facebook</Badge>
              <Badge>Retargeting</Badge>
              <Divider orientation="vertical" />
              <span className="inline-flex items-center gap-2">
                Leads <CountBadge count={12} />
              </span>
            </Specimen>
            <Specimen title="Delta" use="goodWhen: up (leads), down (cost per lead), neutral (spend)." from='import { Delta } from "@/components/ui/Delta"' bodyClassName="grid gap-3 sm:grid-cols-2">
              <Delta value={0.124} label={formatDelta(0.124)} goodWhen="up" caption="Leads vs last month" />
              <Delta value={-0.036} label={formatDelta(-0.036)} goodWhen="down" caption="Cost per lead vs last month" />
              <Delta value={0.09} label={formatDelta(0.09)} goodWhen="down" caption="Cost per click, worse" />
              <Delta value={0.082} label={formatDelta(0.082)} goodWhen="neutral" caption="Spend, no judgement" />
            </Specimen>
          </Section>

          <Section id="forms" title="Forms" description="Labels above, help or error below. One column on mobile, two in wide modals.">
            <Specimen title="Text fields" use="Input, SearchInput. Errors replace help text and tint the field." from='import { Input, SearchInput } from "@/components/ui/Field"' bodyClassName="grid gap-4 sm:grid-cols-2">
              <Input label="Business name" placeholder="Sunrise Dental" help="Shown on reports" />
              <Input label="Monthly budget" prefix="₹" defaultValue="90,000" suffix={<span className="caption pr-1">/ month</span>} />
              <Input label="Email" defaultValue="hello@" error="Enter an email like name@company.com" />
              <SearchInput label="Search" placeholder="Search campaigns" />
              <Input label="Disabled" defaultValue="Read only" disabled />
            </Specimen>
            <Specimen title="Choices" use="Select for lists, Checkbox for opt-ins, Switch for settings that apply at once." from='import { Checkbox, Select, Switch } from "@/components/ui/Field"' bodyClassName="grid gap-4 sm:grid-cols-2">
              <Select
                label="Industry"
                options={[
                  { value: "health", label: "Healthcare" },
                  { value: "realestate", label: "Real estate" },
                  { value: "retail", label: "Retail" },
                ]}
              />
              <div className="flex flex-col gap-3 sm:pt-6">
                <Checkbox label="Remember me" defaultChecked />
                <Checkbox label="Email me a weekly report" help="Every Monday at 9am" />
                <Switch checked={notify} onChange={setNotify} label="Notify me about new leads" />
              </div>
            </Specimen>
            <Specimen
              title="Dates, passwords and long text"
              use="DateInput opens the native picker anywhere on the field. PasswordInput has a show/hide toggle. Textarea for notes and replies."
              from='import { DateInput, PasswordInput, Textarea } from "@/components/ui/Field"'
              bodyClassName="grid gap-4 sm:grid-cols-2"
            >
              <DateInput label="First due date" defaultValue="2026-12-15" />
              <PasswordInput label="Password" defaultValue="k7Rq-2mWx-Pf9n" help="At least 8 characters" />
              <Textarea label="Note from you" placeholder="What you changed this month and why" wrapperClassName="sm:col-span-2" />
            </Specimen>
          </Section>

          <Section id="navigation" title="Tabs and toggles" description="Tabs switch views; segmented controls filter or switch what one card shows.">
            <Specimen title="Tabs" use="Underlined; arrow keys move between tabs. Pass href for route tabs." from='import { Tabs } from "@/components/ui/Tabs"' bodyClassName="block">
              <Tabs
                value={tab}
                onChange={setTab}
                items={[
                  { id: "facebook", label: "Facebook" },
                  { id: "instagram", label: "Instagram" },
                  { id: "google", label: "Google Ads", count: 3 },
                ]}
              />
            </Specimen>
            <Specimen title="Segmented control" use="Filters on a list, metric or chart-type switches in a card header." from='import { SegmentedControl } from "@/components/ui/Tabs"'>
              <SegmentedControl
                label="Status"
                value={filter}
                onChange={setFilter}
                items={[
                  { id: "all", label: "All", count: 12 },
                  { id: "active", label: "Active", count: 8 },
                  { id: "paused", label: "Paused", count: 4 },
                ]}
              />
              <Divider orientation="vertical" />
              <ChartTypeSwitch value={chartType} onChange={setChartType} />
            </Specimen>
          </Section>

          <Section id="cards" title="Cards and lists" description="The card is the unit of the page: white on the canvas, a title, sections divided by hairlines, an optional footer.">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader title="Card header" description="Title, optional description and actions" action={<Button size="sm">Action</Button>} divider />
                <CardSection>CardSection pads 16px (20px from sm).</CardSection>
                <CardSection divider subdued>
                  A subdued section, for secondary detail.
                </CardSection>
                <CardFooter>CardFooter: “Synced from Meta 2 hours ago”</CardFooter>
              </Card>
              <Card>
                <CardHeader title="Stats in a card" divider />
                <CardSection className="grid grid-cols-3 gap-4">
                  <Stat label="Views" value={formatNumber(48210)} />
                  <Stat label="Clicks" value={formatNumber(1932)} />
                  <Stat label="CTR" value="4.0%" />
                </CardSection>
                <CardSection divider className="flex flex-col gap-3">
                  <Divider label="Today" />
                  <FileLink name="Performance report – November.pdf" meta="PDF · 420 KB" />
                </CardSection>
                <CardFooter className="font-mono text-xs">Stat · Divider · FileLink</CardFooter>
              </Card>
            </div>
            <Specimen title="List" use="Rows flush inside a card. Selectable rows expand a panel underneath." from='import { List, ListItem } from "@/components/ui/List"' bodyClassName="p-0">
              <List className="-mx-4 -my-4 sm:-mx-5">
                {[
                  { id: "call", title: "Request a call", description: "Someone from the team calls you at a time that suits you." },
                  { id: "report", title: "Send me a report", description: "A PDF summary of spend, leads and sales." },
                ].map((t) => (
                  <ListItem key={t.id} title={t.title} description={t.description} selected={picked === t.id} onSelect={() => setPicked(picked === t.id ? null : t.id)}>
                    <Select label="Period" options={[{ value: "30", label: "Last 30 days" }, { value: "7", label: "Last 7 days" }]} />
                    <div className="flex justify-end gap-2">
                      <Button variant="tertiary" onClick={() => setPicked(null)}>
                        Cancel
                      </Button>
                      <Button variant="primary">Send</Button>
                    </div>
                  </ListItem>
                ))}
              </List>
            </Specimen>
          </Section>

          <Section id="tables" title="Tables" description="Flush inside a card. Numbers right-aligned and tabular; two-line cells for name plus meta.">
            <Card>
              <CardHeader title="Campaigns" divider />
              <Table>
                <THead>
                  <TR>
                    <TH>Campaign</TH>
                    <TH>Status</TH>
                    <TH numeric>Spend</TH>
                    <TH numeric>Leads</TH>
                    <TH className="w-32">Trend</TH>
                  </TR>
                </THead>
                <TBody>
                  {campaigns.map((c, i) => (
                    <TR key={c.name} interactive>
                      <TD>
                        <CellStack title={c.name} meta={c.channel} />
                      </TD>
                      <TD>
                        <Badge tone={c.tone}>{c.status}</Badge>
                      </TD>
                      <TD numeric>{formatCurrency(c.spend)}</TD>
                      <TD numeric>{c.leads}</TD>
                      <TD>
                        <Sparkline values={series(14, 20, 0.3 - i * 0.3, 3 + i)} className="h-8" />
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              <CardFooter className="font-mono text-xs">{'import { Table, THead, TBody, TR, TH, TD, CellStack } from "@/components/ui/Table"'}</CardFooter>
            </Card>
          </Section>

          <Section id="feedback" title="Feedback" description="Banners for state the user should act on, empty states that say what to do next, skeletons while loading.">
            <Specimen title="Banner" use="info · success · warning · critical" from='import { Banner } from "@/components/ui/Feedback"' bodyClassName="flex flex-col gap-3">
              <Banner tone="info" title="Reports are generated every Monday">
                The next one covers 1–7 December.
              </Banner>
              <Banner tone="success" title="Request sent">
                Arcle Team will reply here.
              </Banner>
              <Banner tone="warning" title="Budget almost used" action={<Button size="sm">Increase budget</Button>}>
                84% of this month’s budget is spent with 9 days to go.
              </Banner>
              <Banner tone="critical" title="Meta connection broken" action={<Button size="sm">Reconnect</Button>}>
                We can’t read Facebook and Instagram data until you reconnect.
              </Banner>
            </Specimen>
            <div className="grid gap-4 md:grid-cols-2">
              <Specimen title="Empty state" use="Say what’s missing and the one thing to do about it." from='import { EmptyState } from "@/components/ui/Feedback"' bodyClassName="block">
                <EmptyState icon={Inbox} title="No leads yet" description="Leads from forms, calls and WhatsApp show up here." action={<Button>Connect a form</Button>} />
              </Specimen>
              <Specimen title="Toast" use="A short confirmation after an action. Bottom centre, gone after 4 seconds. Never for errors the user must act on." from='import { ToastProvider, useToast } from "@/components/ui/Toast"'>
                <ToastProvider>
                  <ToastDemo />
                </ToastProvider>
              </Specimen>
              <Specimen title="Skeleton" use="Match the shape of what’s loading." from='import { Skeleton } from "@/components/ui/Feedback"' bodyClassName="flex flex-col gap-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-32 w-full" />
              </Specimen>
            </div>
          </Section>

          <Section id="overlays" title="Overlays" description="Tooltips explain, popovers offer choices, modals ask for focused input. Escape always closes.">
            <Specimen title="Tooltip and Term" use="Term is a metric label with a definition: dotted underline, tooltip on hover and focus." from='import { Term, Tooltip } from "@/components/ui/Tooltip"'>
              <Term definition="Ad spend divided by leads. Lower is better.">Cost per lead</Term>
              <Tooltip content="Copy link">
                <Button variant="tertiary" iconOnly aria-label="Copy link" icon={<Copy className="size-4" />} />
              </Tooltip>
            </Specimen>
            <Specimen title="Popover and menu" use="Anchored to a trigger; closes on outside click and Escape." from='import { Popover, MenuItem, MenuLabel, MenuDivider } from "@/components/ui/Popover"'>
              <Popover trigger={({ props }) => <Button {...props} trailingIcon={<ChevronDown className="size-4" />}>Actions</Button>}>
                {(close) => (
                  <>
                    <MenuLabel>Campaign</MenuLabel>
                    <MenuItem icon={<Pencil className="size-4" />} onSelect={close}>
                      Edit
                    </MenuItem>
                    <MenuItem icon={<Copy className="size-4" />} onSelect={close} description="Same targeting and budget">
                      Duplicate
                    </MenuItem>
                    <MenuItem selected onSelect={close}>
                      Show in report
                    </MenuItem>
                    <MenuDivider />
                    <MenuItem icon={<Trash2 className="size-4" />} destructive onSelect={close}>
                      Delete
                    </MenuItem>
                  </>
                )}
              </Popover>
              <DateRangePicker
                value={range}
                preset={preset}
                today={TODAY}
                onChange={(r, p) => {
                  setRange(r);
                  setPreset(p);
                }}
              />
            </Specimen>
            <Specimen title="Modal" use="Native dialog: focus trap and Escape for free. Long forms group into FormSections." from='import { Modal, FormSection } from "@/components/ui/Modal"'>
              <Button variant="primary" onClick={() => setModal(true)}>
                Open modal
              </Button>
              <Modal
                open={modal}
                onClose={() => setModal(false)}
                title="Add client"
                description="They’ll get an email to set a password."
                footer={
                  <>
                    <Button onClick={() => setModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={() => setModal(false)}>
                      Add client
                    </Button>
                  </>
                }
              >
                <FormSection title="Workspace details">
                  <Input label="Business name" placeholder="Sunrise Dental" />
                  <Select label="Industry" options={[{ value: "health", label: "Healthcare" }]} />
                </FormSection>
                <FormSection title="Contact" description="Who receives reports.">
                  <Input label="Name" />
                  <Input label="Email" type="email" />
                </FormSection>
              </Modal>
            </Specimen>
            <Specimen title="Drawer" use="Slides in from the right for a record to read beside the page: payment history, a log. Same dialog behaviour as Modal." from='import { Drawer } from "@/components/ui/Drawer"'>
              <Button onClick={() => setDrawer(true)}>Open drawer</Button>
              <Drawer open={drawer} onClose={() => setDrawer(false)} title="Payment history" description="Mirai · ₹45,000 monthly">
                <Table>
                  <THead>
                    <TR>
                      <TH>Period</TH>
                      <TH numeric>Amount</TH>
                      <TH>Status</TH>
                    </TR>
                  </THead>
                  <TBody>
                    <TR>
                      <TD>December 2026</TD>
                      <TD numeric>{formatCurrency(45000)}</TD>
                      <TD>
                        <Badge tone="warning">Due</Badge>
                      </TD>
                    </TR>
                    <TR>
                      <TD>November 2026</TD>
                      <TD numeric>{formatCurrency(45000)}</TD>
                      <TD>
                        <Badge tone="success">Paid</Badge>
                      </TD>
                    </TR>
                  </TBody>
                </Table>
              </Drawer>
            </Specimen>
          </Section>

          <Section id="avatars" title="Avatars" description="Initials on an identity colour picked from the name. Circles for people, rounded squares for workspaces.">
            <Specimen title="Avatar" use="xs · sm · md · lg; square for workspaces and brands." from='import { Avatar } from "@/components/ui/Avatar"'>
              <Avatar initials="SD" size="xs" />
              <Avatar initials="SD" size="sm" />
              <Avatar initials="SD" />
              <Avatar initials="SD" size="lg" />
              <Divider orientation="vertical" />
              {["Sunrise Dental", "Metro Realty", "Green Leaf", "Urban Fit"].map((n) => (
                <Avatar key={n} initials={n.split(" ").map((w) => w[0]).join("")} square size="md" label={n} />
              ))}
            </Specimen>
          </Section>

          {/* ============================================================ DATA DISPLAY */}

          <Section id="metrics" title="Metrics" description="A KPI card is label, value, change. Selectable KPI cards drive the chart under them.">
            <div className="grid gap-4 sm:grid-cols-3">
              <KpiCard
                label="Ad spend"
                definition="Total spent on Meta and Google Ads."
                value={formatCurrency(sum(spend))}
                delta={{ value: 0.082, label: formatDelta(0.082), goodWhen: "neutral" }}
                selected={isSpend}
                onSelect={() => setMetric("spend")}
              />
              <KpiCard
                label="Leads"
                definition="Form fills, calls and WhatsApp chats from ads."
                value={formatNumber(sum(leads))}
                delta={{ value: 0.124, label: formatDelta(0.124), goodWhen: "up" }}
                selected={!isSpend}
                onSelect={() => setMetric("leads")}
              />
              <KpiCard
                label="Cost per lead"
                definition="Ad spend divided by leads. Lower is better."
                value={formatCurrency(Math.round(sum(spend) / sum(leads)))}
                delta={{ value: -0.036, label: formatDelta(-0.036), goodWhen: "down" }}
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <StatCard title="Monthly budget" value={formatCurrency(75600)} progress={0.84} footer={`84% of ${formatCurrency(90000)} used`} />
              <StatCard title="Data sources" value="3 of 5" progress={0.6} footer="Connect Clarity and Business Profile" />
            </div>
            <p className="caption font-mono text-xs">{'import { KpiCard } from "@/components/data/KpiCard" · { StatCard } from "@/components/data/StatCard"'}</p>
          </Section>

          <Section id="charts" title="Charts" description="Recharts, one blue. Comparison period in grey behind it. Hover or arrow keys show the day.">
            <Card>
              <CardHeader title={isSpend ? "Daily ad spend" : "Daily leads"} action={<ChartTypeSwitch value={chartType} onChange={setChartType} />} />
              <CardSection>
                <BarTrend
                  data={trend}
                  type={chartType}
                  label={isSpend ? "Daily ad spend" : "Daily leads"}
                  formatValue={isSpend ? (v) => formatCurrency(v) : formatNumber}
                  formatAxis={isSpend ? formatCurrencyCompact : formatCompact}
                  color={dataColor}
                />
              </CardSection>
              <CardFooter className="font-mono text-xs">{'import { BarTrend } from "@/components/charts/BarTrend"'}</CardFooter>
            </Card>
            <BreakdownCard
              title="Spend by channel"
              definition="Share of ad spend this period."
              total={formatCurrencyCompact(248500)}
              viewAllHref="#charts"
              rows={[
                { label: "Facebook", value: 112000, display: formatCurrency(112000), color: "var(--color-chart-1)" },
                { label: "Google Ads", value: 72000, display: formatCurrency(72000), color: "var(--color-chart-2)" },
                { label: "Instagram", value: 64500, display: formatCurrency(64500), color: "var(--color-chart-3)" },
              ]}
            />
            <Specimen title="Sparkline" use="Inline trend for rows and compact cards; line or filled." from='import { Sparkline } from "@/components/charts/Sparkline"' bodyClassName="grid gap-6 sm:grid-cols-2">
              <Sparkline values={leads} label="Leads, rising" />
              <Sparkline values={spend} fill label="Spend, rising" />
            </Specimen>
          </Section>

          <Section id="progress" title="Progress" description="Blue for neutral progress; status fills only when the value is itself good or bad.">
            <Specimen title="Progress bar" use="Budget pacing (with an expected-by-today marker), completion rates." from='import { ProgressBar, ProgressRing } from "@/components/charts/Donut"' bodyClassName="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="caption mb-2">Budget used · marker at expected</p>
                <ProgressBar value={0.62} marker={0.7} label="Budget used" />
              </div>
              <div>
                <p className="caption mb-2">success</p>
                <ProgressBar value={0.92} tone="success" label="Healthy" />
              </div>
              <div>
                <p className="caption mb-2">warning (warning-fill)</p>
                <ProgressBar value={0.84} tone="warning" label="Almost used" />
              </div>
              <div>
                <p className="caption mb-2">critical</p>
                <ProgressBar value={1} tone="critical" label="Over budget" />
              </div>
              <div className="flex items-center gap-4 sm:col-span-2">
                <ProgressRing value={0.6} size={22} thickness={5} label="60%" />
                <ProgressRing value={0.84} size={40} thickness={6} label="84%" />
                <ProgressRing value={0.92} size={64} thickness={8} color="var(--color-success)" label="92 out of 100" />
                <span className="caption">ProgressRing: captions, speed scores</span>
              </div>
            </Specimen>
          </Section>

          <Section id="summaries" title="Summaries and logs" description="Words the client reads first, and the record of what changed.">
            <AiSummary
              paragraphs={[
                "A strong month overall: **leads are up 12%** while the cost of each lead fell.",
                "Short **Instagram Reels** brought in the most leads at the lowest cost, while cost per click on brand search terms **crept up this week**.",
              ]}
              updated="Updated just now"
            />
            <Card>
              <CardHeader title="What changed" description="Timeline: date gutter, what changed and why." divider />
              <CardSection>
                <Timeline
                  entries={[
                    { id: "1", date: "8 Dec", title: "Raised Implants budget to ₹2,000/day", detail: "Cost per lead held under ₹800 for two weeks." },
                    { id: "2", date: "3 Dec", title: "Paused Brand search", detail: "Cost per click doubled after a competitor started bidding." },
                    { id: "3", date: "28 Nov", title: "Launched Whitening offer" },
                  ]}
                />
              </CardSection>
              <CardFooter className="font-mono text-xs">{'import { AiSummary } from "@/components/data/AiSummary" · { Timeline } from "@/components/data/Timeline"'}</CardFooter>
            </Card>
          </Section>

          <Section id="messages" title="Messages" description="One thread between a client and the Arcle team. The same component on both sides; only the names swap.">
            <Card>
              <CardSection>
                <Conversation messages={sampleThread} names={{ me: "Rohan", them: "Arcle Team" }} className="max-h-96" />
              </CardSection>
              <CardFooter className="font-mono text-xs">{'import { Conversation } from "@/components/data/Conversation"'}</CardFooter>
            </Card>
          </Section>

          {/* ============================================================ PATTERNS */}

          <Section id="layout" title="Page layout" description="AppShell (top bar, sidebar, canvas) wraps every signed-in page; Page sets the title row and the 16px rhythm between cards.">
            <Card>
              <CardSection>
                <pre className="overflow-x-auto font-mono text-sm leading-relaxed text-fg">{`<Page title="Overview" actions={<PeriodPicker />}>
  <AiSummary … />
  <div className="grid gap-4 sm:grid-cols-3">
    <KpiCard … /> <KpiCard … /> <KpiCard … />
  </div>
  <Card>
    <CardHeader title="Daily ad spend" action={<ChartTypeSwitch … />} />
    <CardSection><BarTrend … /></CardSection>
  </Card>
  <SectionTitle>Campaigns</SectionTitle>
  <Card>…</Card>
</Page>`}</pre>
              </CardSection>
              <CardFooter className="font-mono text-xs">{'import { AppShell, Page, SectionTitle } from "@/components/shell/AppShell"'}</CardFooter>
            </Card>
          </Section>

          <Section id="team" title="Team view" description="What only the Arcle team sees: every client at a glance, the changes they log for clients, and the accounts each workspace reads from.">
            <div className="grid gap-4 md:grid-cols-2">
              <ClientCard
                name="Design Arc Interiors"
                initials="DA"
                meta="Interior design · Aditi"
                status={{ label: "Needs attention", tone: "critical" }}
                stats={[
                  { label: "Ad spend", value: formatCurrency(95900) },
                  { label: "Leads", value: formatNumber(237), delta: { value: -0.186, label: formatDelta(-0.186) } },
                  { label: "CPL", value: formatCurrency(405) },
                ]}
                reasons={[
                  { id: "leads", text: "Leads down 18.6% vs last month" },
                  { id: "google", text: "Google Ads account needs reconnecting" },
                ]}
                updated="Updated 3h ago"
                href="#team"
                messagesHref="#team"
                unread={1}
              />
              <ClientCard
                name="Mirai"
                initials="M"
                meta="Skincare D2C · Neeraj"
                status={{ label: "Active", tone: "success" }}
                stats={[
                  { label: "Ad spend", value: formatCurrency(248500) },
                  { label: "Leads", value: formatNumber(612), delta: { value: 0.234, label: formatDelta(0.234) } },
                  { label: "CPL", value: formatCurrency(406) },
                ]}
                updated="Updated 2h ago"
                href="#team"
                messagesHref="#team"
              />
            </div>
            <Specimen title="Account change" use="A dated change the team made, tagged by type. Edit and delete sit in its menu." from='import { ChangeCard } from "@/components/data/ChangeCard"' bodyClassName="grid gap-3 sm:grid-cols-3">
              <ChangeCard change={{ id: "1", date: "Dec 5", tag: "Budget", title: "Moved ₹40,000 from Google Display to Meta Reels", detail: "Display leads cost ₹900 each vs ₹320 on Reels" }} onEdit={() => {}} onDelete={() => {}} />
              <ChangeCard change={{ id: "2", date: "Dec 1", tag: "Creative", title: "Launched 4 new winter UGC Reels", detail: "Tested new hooks around dry-skin problems" }} onEdit={() => {}} onDelete={() => {}} />
              <ChangeCard change={{ id: "3", date: "Nov 24", tag: "Keywords", title: "Added 38 negative keywords to Search", detail: "Stopped paying for “DIY” searches" }} />
            </Specimen>
            <Card>
              <CardHeader title="Connected accounts" description="ConnectionRow: what is linked, its health, and the one action that fixes or changes it." divider />
              <CardSection>
                <ul className="flex flex-col gap-2">
                  {connections.map((c) => (
                    <ConnectionRow key={c.id} connection={c} onChange={(next) => setConnections((all) => all.map((x) => (x.id === next.id ? next : x)))} />
                  ))}
                </ul>
              </CardSection>
              <CardFooter className="font-mono text-xs">{'import { ClientCard } from "@/components/data/ClientCard" · { ConnectionRow } from "@/components/admin/ConnectionRow"'}</CardFooter>
            </Card>
          </Section>
        </main>
      </div>
    </div>
  );
}
