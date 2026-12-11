// Everything one workspace's dashboard shows, built per workspace so the internal view can open any client.
// Bloom Organics (and Mirai in the internal view) use the prototype's exact numbers; other workspaces get
// scaled, reseeded copies. Replaced by the API once the backend lands.

import {
  accountChanges,
  channels as bloomChannels,
  contact,
  dailyRate,
  dailySeries,
  linkedinChannel,
  overview,
  reach,
  searchTermCost,
  thread,
  website,
  type AccountChange,
  type Channel,
  type ChannelId,
  type ChannelMap,
  type Message,
} from "./client";
import { formatCurrency, formatDelta, formatNumber } from "@/lib/format";

export type Overview = typeof overview;
export type Reach = typeof reach;
export type Website = typeof website;

export type ClientData = {
  id: string;
  name: string;
  site: string;
  /** The account manager whose name is on notes and changes. */
  manager: { name: string; initials: string };
  overview: Overview;
  accountChanges: AccountChange[];
  reach: Reach;
  channels: ChannelMap;
  website: Website;
  searchTermCost: Record<string, number>;
  thread: Message[];
};

/** How a workspace's numbers relate to the prototype's: size, trend and which channels it runs. */
export type DataProfile = {
  /** Multiplier on spend and results, 1 = the prototype. */
  scale: number;
  /** Changes the shape of every daily series. */
  seed: number;
  channels: ChannelId[];
  /** Change in leads vs last month, e.g. -0.186. */
  leadsDelta: number;
  /** Change in cost per lead vs last month. */
  cplDelta: number;
};

export const bloomData: ClientData = {
  id: "bloom",
  name: "Bloom Organics",
  site: "bloomorganics.in",
  manager: { name: contact.manager, initials: contact.managerInitials },
  overview,
  accountChanges,
  reach,
  channels: bloomChannels,
  website,
  searchTermCost,
  thread,
};

const round = (v: number, to = 100) => Math.max(to, Math.round(v / to) * to);
const roundCount = (v: number) => Math.max(1, Math.round(v));

function scaleChannel(ch: Channel, f: number, seed: number): Channel {
  const spend = round(ch.spend * f);
  const results = roundCount(ch.results * f);
  const total = round(ch.budget.total * f, 1000);
  return {
    ...ch,
    spend,
    results,
    cost: Math.round(spend / results),
    budget: { total, expected: round(ch.budget.expected * f) },
    daily: { spend: dailySeries(spend, seed + 1), results: dailySeries(results, seed + 2, 0.2) },
    campaigns: ch.campaigns.map((c, i) => {
      const r = roundCount(c.results * f);
      return { ...c, dailyBudget: round(c.dailyBudget * f, 50), spend: round(c.spend * f), results: r, trend: dailySeries(r, seed + 10 + i, 0.2) };
    }),
    forms: ch.forms?.map((x) => ({ ...x, opened: roundCount(x.opened * f), submitted: roundCount(x.submitted * f) })),
    searchTerms: ch.searchTerms?.map((t) => ({ ...t, clicks: roundCount(t.clicks * f), conversions: Math.round(t.conversions * f) })),
    ads: ch.ads.map((a, i) => {
      const r = roundCount(a.results * f);
      return {
        ...a,
        spend: round(a.spend * f),
        results: r,
        installs: a.installs != null ? roundCount(a.installs * f) : undefined,
        followers: a.followers != null ? roundCount(a.followers * f) : undefined,
        trend: dailySeries(r, seed + 20 + i),
      };
    }),
  };
}

const allChannels: Record<ChannelId, Channel> = {
  facebook: bloomChannels.facebook!,
  instagram: bloomChannels.instagram!,
  google: bloomChannels.google!,
  linkedin: linkedinChannel,
};

/** Builds a workspace's dashboard data from a profile. Scale 1 with Meta + Google returns the prototype's numbers. */
export function buildClientData(ws: { id: string; name: string; site: string; contactFirstName: string; manager: string }, p: DataProfile): ClientData {
  const exact = p.scale === 1;
  const manager = { name: ws.manager, initials: ws.manager === contact.manager ? contact.managerInitials : ws.manager.slice(0, 2).toUpperCase() };
  const chans: ChannelMap = {};
  p.channels.forEach((id, i) => {
    chans[id] = exact ? allChannels[id] : scaleChannel(allChannels[id], p.scale, p.seed + i * 40);
  });

  if (exact) {
    return { ...bloomData, id: ws.id, name: ws.name, site: ws.site, manager, channels: chans, thread: [] };
  }

  // Overview totals cover the ad channels the overview reports on (everything but LinkedIn).
  const paid = p.channels.filter((id) => id !== "linkedin").map((id) => chans[id]!);
  const spend = paid.reduce((a, c) => a + c.spend, 0);
  const leads = paid.reduce((a, c) => a + c.results, 0);
  const cpl = Math.round(spend / Math.max(1, leads));
  const s = p.seed;

  const ov: Overview = {
    ...overview,
    summary: "",
    spend: dailySeries(spend, s + 3),
    spendPrev: dailySeries(round(spend / 1.06), s + 4, 0.08),
    leads: dailySeries(leads, s + 5, 0.25),
    leadsPrev: dailySeries(roundCount(leads / (1 + p.leadsDelta)), s + 6, 0.1),
    ctr: dailyRate(2.4, s + 7),
    ctrPrev: dailyRate(2.3, s + 8),
    deltas: { spend: 0.06, leads: p.leadsDelta, cpl: p.cplDelta, ctrPts: 0.1 },
    ai: {
      paragraphs: [
        `${ws.name} got **${formatNumber(leads)} leads** at **${formatCurrency(cpl)} each** this period, ${p.leadsDelta >= 0 ? "that's" : "down"} **${formatDelta(p.leadsDelta)}** on last month.`,
        `Spend was **${formatCurrency(spend)}** across ${paid.map((c) => c.name).join(", ")}.`,
      ],
      updated: "Updated 3 hours ago",
    },
    managerNote: { text: "No update sent this month yet.", next: "" },
  };

  return {
    id: ws.id,
    name: ws.name,
    site: ws.site,
    manager,
    overview: ov,
    accountChanges: [],
    reach: {
      organic: { ...reach.organic, views: roundCount(reach.organic.views * p.scale), followers: roundCount(reach.organic.followers * p.scale), net: Math.round(reach.organic.net * p.scale) },
      paid: { ...reach.paid, views: roundCount(reach.paid.views * p.scale), followers: roundCount(reach.paid.followers * p.scale), net: Math.round(reach.paid.net * p.scale) },
    },
    channels: chans,
    website: {
      ...website,
      kpis: website.kpis.map((k) => ({ ...k, value: roundCount(k.value * p.scale) })),
      visitors: dailySeries(roundCount(18420 * p.scale), s + 30, 0.15, 0.8),
      visitorsPrev: dailySeries(roundCount(16388 * p.scale), s + 31, 0.05, 0.8),
      sources: website.sources.map((x) => ({ ...x, value: roundCount(x.value * p.scale) })),
      pages: website.pages.map((x) => ({ ...x, views: roundCount(x.views * p.scale), fills: Math.round(x.fills * p.scale) })),
      formBreakdown: website.formBreakdown.map((x) => ({ ...x, value: roundCount(x.value * p.scale) })),
    },
    searchTermCost,
    thread: [],
  };
}

/** Headline numbers for a client card. */
export function headline(d: ClientData) {
  const spend = d.overview.spend.reduce((a, b) => a + b, 0);
  const leads = d.overview.leads.reduce((a, b) => a + b, 0);
  return { spend, leads, cpl: Math.round(spend / Math.max(1, leads)), leadsDelta: d.overview.deltas.leads, cplDelta: d.overview.deltas.cpl };
}

/** Dashboard data for the client app's workspace switcher. */
export function workspaceData(id: string): ClientData {
  if (id === "aarna") {
    return buildClientData(
      { id, name: "Aarna Jewels", site: "aarnajewels.com", contactFirstName: "Priya", manager: contact.manager },
      { scale: 0.42, seed: 1300, channels: ["facebook", "instagram"], leadsDelta: 0.09, cplDelta: -0.04 },
    );
  }
  if (id === "kettle") {
    return buildClientData(
      { id, name: "Kettle & Co. Café", site: "kettleandco.in", contactFirstName: "Priya", manager: contact.manager },
      { scale: 0.18, seed: 1500, channels: ["google"], leadsDelta: -0.03, cplDelta: 0.05 },
    );
  }
  return bloomData;
}
