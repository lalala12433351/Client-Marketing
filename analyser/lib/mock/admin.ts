// Sample data for the internal (Arcle team) view: every client workspace, its login, connected accounts,
// billing and conversation. Matches the Figma prototype's client list. Replaced by the API once the backend lands.

import { DATA_TODAY, thread, type AccountChange, type ChannelId, type Message } from "./client";
import { buildClientData, headline, type ClientData, type DataProfile } from "./clientData";
import { formatPercent } from "@/lib/format";

export type ClientStatus = "Active" | "Paused" | "Archived";

export type ConnectionId = "facebook" | "leadforms" | "instagram" | "google" | "linkedin" | "analytics";
export type ConnectionState = "connected" | "reauth" | "error" | "none";

export type Connection = {
  id: ConnectionId;
  /** What was picked: page name, customer ID, forms. */
  detail?: string;
  state: ConnectionState;
  lastSync?: string;
};

export const connectionMeta: Record<ConnectionId, { name: string; hint: string; channel?: ChannelId }> = {
  facebook: { name: "Facebook page", hint: "The page the ads run from", channel: "facebook" },
  leadforms: { name: "Facebook lead forms", hint: "Forms whose leads this workspace counts" },
  instagram: { name: "Instagram account", hint: "Pick the Instagram account linked to the page", channel: "instagram" },
  google: { name: "Google Ads account", hint: "Customer ID, for example 123-456-7890", channel: "google" },
  linkedin: { name: "LinkedIn ad account", hint: "Campaign Manager account ID", channel: "linkedin" },
  analytics: { name: "Google Analytics", hint: "GA4 property for website numbers" },
};

export type BillingCycle = "Monthly" | "Quarterly";

export type Invoice = {
  id: string;
  period: string;
  amount: number;
  /** ISO date. */
  due: string;
  /** ISO date; set once paid. */
  paidOn?: string;
};

export type AdminClient = {
  id: string;
  name: string;
  industry: string;
  site: string;
  manager: string;
  status: ClientStatus;
  /** ISO date. */
  createdAt: string;
  contact: { firstName: string; email: string; phone: string };
  login: { id: string; invited: boolean };
  connections: Connection[];
  billing: { amount: number; cycle: BillingCycle };
  invoices: Invoice[];
  profile: DataProfile;
  updated: string;
  pausedOn?: string;
  messages: Message[];
  /** Team-side edits layered over the synced numbers. */
  edits: {
    note?: { text: string; next: string };
    ai?: string[];
    aiUpdated?: string;
    changes?: AccountChange[];
    tags?: Record<string, string[]>;
    budgets?: Partial<Record<ChannelId, number>>;
  };
};

export const MANAGERS = ["Neeraj", "Aditi", "Kabir"];
export const INDUSTRIES = ["Real estate", "Skincare D2C", "Interior design", "Pilot training", "Brand consultancy", "Restaurant", "Jewellery", "Education", "Other"];
export const CHANGE_TAGS = ["Budget", "Creative", "Keywords", "Lead form", "Targeting", "Bidding", "Landing page", "Tracking"];
export const ADMIN_USER = { name: "Neeraj", initials: "NK", role: "Arcle · Admin" };

/** Local yyyy-mm-dd (toISOString would shift to UTC and lose a day in India). */
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysFromToday = (n: number) => iso(new Date(DATA_TODAY.getFullYear(), DATA_TODAY.getMonth(), DATA_TODAY.getDate() + n));

export const TODAY_ISO = iso(DATA_TODAY);

function invoices(id: string, amount: number, opts: { overdueLatest?: boolean } = {}): Invoice[] {
  return [
    { id: `${id}-dec`, period: "December 2026", amount, due: daysFromToday(8) },
    opts.overdueLatest
      ? { id: `${id}-nov`, period: "November 2026", amount, due: daysFromToday(-6) }
      : { id: `${id}-nov`, period: "November 2026", amount, due: daysFromToday(-6), paidOn: daysFromToday(-9) },
    { id: `${id}-oct`, period: "October 2026", amount, due: daysFromToday(-37), paidOn: daysFromToday(-38) },
  ];
}

const msg = (id: string, from: Message["from"], time: string, text: string, day?: string): Message => ({ id, from, time, text, day });

export const initialClients: AdminClient[] = [
  {
    id: "direct-keys",
    name: "Direct Keys",
    industry: "Real estate",
    site: "directkeys.in",
    manager: "Neeraj",
    status: "Active",
    createdAt: "2026-03-14",
    contact: { firstName: "Rohan", email: "rohan@directkeys.in", phone: "+91 98201 44120" },
    login: { id: "rohan@directkeys.in", invited: true },
    connections: [
      { id: "facebook", state: "connected", detail: "Direct Keys Realty · 8.1k followers", lastSync: "2h ago" },
      { id: "leadforms", state: "connected", detail: "Site visit booking", lastSync: "2h ago" },
      { id: "instagram", state: "connected", detail: "@directkeys", lastSync: "2h ago" },
      { id: "google", state: "connected", detail: "482-019-3381", lastSync: "2h ago" },
      { id: "analytics", state: "connected", detail: "directkeys.in", lastSync: "2h ago" },
    ],
    billing: { amount: 40000, cycle: "Monthly" },
    invoices: invoices("dk", 40000),
    profile: { scale: 0.744, seed: 200, channels: ["facebook", "instagram", "google"], leadsDelta: 0.142, cplDelta: -0.06 },
    updated: "Updated 2h ago",
    messages: [
      msg("dk1", "them", "11:02 AM", "Hi Rohan, the site-visit form now asks for budget range, so sales can sort leads faster.", "Yesterday"),
      msg("dk2", "me", "9:14 AM", "Please send me a performance report for last 30 days."),
    ],
    edits: {},
  },
  {
    id: "mirai",
    name: "Mirai",
    industry: "Skincare D2C",
    site: "miraiskin.in",
    manager: "Neeraj",
    status: "Active",
    createdAt: "2026-01-09",
    contact: { firstName: "Priya", email: "priya@mirai.in", phone: "+91 98765 43210" },
    login: { id: "priya@mirai.in", invited: true },
    connections: [
      { id: "facebook", state: "connected", detail: "Mirai Skincare · 12.4k followers", lastSync: "1h ago" },
      { id: "leadforms", state: "connected", detail: "Winter skincare enquiry, Gift box pre-order", lastSync: "1h ago" },
      { id: "instagram", state: "connected", detail: "@miraiskin", lastSync: "1h ago" },
      { id: "google", state: "connected", detail: "123-456-7890", lastSync: "1h ago" },
      { id: "linkedin", state: "connected", detail: "Mirai Skincare (B2B)", lastSync: "1h ago" },
      { id: "analytics", state: "connected", detail: "miraiskin.in", lastSync: "1h ago" },
    ],
    billing: { amount: 45000, cycle: "Monthly" },
    invoices: invoices("mi", 45000),
    profile: { scale: 1, seed: 0, channels: ["facebook", "instagram", "google", "linkedin"], leadsDelta: 0.234, cplDelta: -0.124 },
    updated: "Updated 1h ago",
    messages: thread,
    edits: {},
  },
  {
    id: "design-arc",
    name: "Design Arc Interiors",
    industry: "Interior design",
    site: "designarc.in",
    manager: "Aditi",
    status: "Active",
    createdAt: "2026-05-22",
    contact: { firstName: "Meera", email: "meera@designarc.in", phone: "+91 99300 18822" },
    login: { id: "meera@designarc.in", invited: true },
    connections: [
      { id: "facebook", state: "connected", detail: "Design Arc Interiors", lastSync: "3h ago" },
      { id: "leadforms", state: "connected", detail: "Free design consultation", lastSync: "3h ago" },
      { id: "instagram", state: "connected", detail: "@designarc.interiors", lastSync: "3h ago" },
      { id: "google", state: "reauth", detail: "771-204-9013", lastSync: "4 days ago" },
      { id: "analytics", state: "none" },
    ],
    billing: { amount: 30000, cycle: "Monthly" },
    invoices: invoices("da", 30000, { overdueLatest: true }),
    profile: { scale: 0.386, seed: 400, channels: ["facebook", "instagram", "google"], leadsDelta: -0.186, cplDelta: 0.21 },
    updated: "Updated 3h ago",
    messages: [
      msg("da1", "them", "4:30 PM", "Hi Meera, we’re testing a new consultation form this week.", "Dec 3"),
      msg("da2", "me", "10:12 AM", "Leads from Facebook aren’t converting well. Can you take a look?"),
    ],
    edits: {},
  },
  {
    id: "kite-aviation",
    name: "Kite Aviation",
    industry: "Pilot training",
    site: "kiteaviation.in",
    manager: "Kabir",
    status: "Active",
    createdAt: "2026-07-01",
    contact: { firstName: "Arjun", email: "arjun@kiteaviation.in", phone: "+91 90040 77231" },
    login: { id: "arjun@kiteaviation.in", invited: true },
    connections: [
      { id: "facebook", state: "connected", detail: "Kite Aviation Academy", lastSync: "5h ago" },
      { id: "leadforms", state: "connected", detail: "Course brochure", lastSync: "5h ago" },
      { id: "instagram", state: "none" },
      { id: "google", state: "connected", detail: "305-118-4720", lastSync: "5h ago" },
      { id: "analytics", state: "connected", detail: "kiteaviation.in", lastSync: "5h ago" },
    ],
    billing: { amount: 35000, cycle: "Quarterly" },
    invoices: invoices("ka", 35000),
    profile: { scale: 0.531, seed: 600, channels: ["facebook", "google"], leadsDelta: 0.068, cplDelta: -0.02 },
    updated: "Updated 5h ago",
    messages: [msg("ka1", "them", "6:10 PM", "Hi Arjun, the January batch campaign goes live on Monday.", "Dec 4")],
    edits: {},
  },
  {
    id: "game-of-brands",
    name: "Game of Brands",
    industry: "Brand consultancy",
    site: "gameofbrands.co",
    manager: "Aditi",
    status: "Paused",
    pausedOn: "Dec 2",
    createdAt: "2025-11-18",
    contact: { firstName: "Sana", email: "sana@gameofbrands.co", phone: "+91 98110 62290" },
    login: { id: "sana@gameofbrands.co", invited: true },
    connections: [
      { id: "facebook", state: "connected", detail: "Game of Brands", lastSync: "5 days ago" },
      { id: "leadforms", state: "none" },
      { id: "instagram", state: "connected", detail: "@gameofbrands", lastSync: "5 days ago" },
      { id: "google", state: "none" },
      { id: "linkedin", state: "connected", detail: "Game of Brands", lastSync: "5 days ago" },
    ],
    billing: { amount: 25000, cycle: "Monthly" },
    invoices: invoices("gb", 25000),
    profile: { scale: 0.169, seed: 800, channels: ["facebook", "instagram", "linkedin"], leadsDelta: -0.041, cplDelta: 0.03 },
    updated: "Paused Dec 2",
    messages: [msg("gb1", "me", "2:00 PM", "Please pause all campaigns until January.", "Dec 2"), msg("gb2", "them", "2:20 PM", "Done, everything is paused. We’ll restart on Jan 5.", "Dec 2")],
    edits: {},
  },
];

// ── Derived ───────────────────────────────────────────────────────────────────

export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter((w) => /^[a-z0-9]/i.test(w));
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase() || "?";
}

export type InvoiceStatus = "Paid" | "Due" | "Overdue";

export function invoiceStatus(inv: Invoice): InvoiceStatus {
  if (inv.paidOn) return "Paid";
  return inv.due < TODAY_ISO ? "Overdue" : "Due";
}

export function formatDate(isoDate: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", opts);
}

/** The client's dashboard: synced numbers with the team's edits (note, summary, changes, tags, budgets) applied. */
export function clientData(c: AdminClient): ClientData {
  const base = buildClientData({ id: c.id, name: c.name, site: c.site, contactFirstName: c.contact.firstName, manager: c.manager }, c.profile);
  const e = c.edits;
  const channels = { ...base.channels };
  for (const id of Object.keys(channels) as ChannelId[]) {
    const ch = channels[id]!;
    const total = e.budgets?.[id];
    channels[id] = {
      ...ch,
      budget: total ? { total, expected: ch.budget.expected } : ch.budget,
      ads: ch.ads.map((a) => ({ ...a, tags: e.tags?.[`${id}:${a.name}`] ?? a.tags })),
    };
  }
  return {
    ...base,
    channels,
    overview: {
      ...base.overview,
      managerNote: e.note ?? base.overview.managerNote,
      ai: { paragraphs: e.ai ?? base.overview.ai.paragraphs, updated: e.aiUpdated ?? base.overview.ai.updated },
    },
    accountChanges: e.changes ?? base.accountChanges,
    thread: c.messages,
  };
}

export type Attention = { id: string; text: string; href?: string };

/** Why a client needs the team's attention. Only active workspaces are flagged. */
export function attentionReasons(c: AdminClient, data = clientData(c)): Attention[] {
  if (c.status !== "Active") return [];
  const out: Attention[] = [];
  const h = headline(data);
  if (h.leadsDelta <= -0.1) out.push({ id: "leads", text: `Leads down ${formatPercent(Math.abs(h.leadsDelta))} vs last month` });
  if (h.cplDelta >= 0.15) out.push({ id: "cpl", text: `Cost per lead up ${formatPercent(h.cplDelta)}` });
  for (const conn of c.connections) {
    if (conn.state === "reauth" || conn.state === "error") {
      out.push({ id: `conn-${conn.id}`, text: `${connectionMeta[conn.id].name} needs reconnecting`, href: `/admin/clients/${c.id}/settings` });
    }
  }
  for (const id of Object.keys(data.channels) as ChannelId[]) {
    const ch = data.channels[id]!;
    if (ch.budget.expected > ch.budget.total * 1.05) out.push({ id: `budget-${id}`, text: `${ch.name} on pace to overspend` });
  }
  const overdue = c.invoices.filter((i) => invoiceStatus(i) === "Overdue");
  if (overdue.length) out.push({ id: "invoice", text: `Invoice overdue since ${formatDate(overdue[0].due, { day: "numeric", month: "short" })}`, href: `/admin/clients/${c.id}/billing` });
  return out;
}

/** Client messages the team hasn't answered: client messages after the team's last reply. */
export function unreadCount(c: AdminClient) {
  let n = 0;
  for (const m of c.messages) n = m.from === "me" ? n + 1 : 0;
  return n;
}

export function connectionCounts(c: AdminClient) {
  return {
    connected: c.connections.filter((x) => x.state === "connected").length,
    broken: c.connections.filter((x) => x.state === "reauth" || x.state === "error").length,
  };
}
