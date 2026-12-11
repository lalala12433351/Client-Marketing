// Sample data for the client view (Bloom Organics), matching the Figma prototype's numbers.
// Deterministic so server and client renders agree. Replaced by the API once the backend lands.


export const DATA_TODAY = new Date(2026, 11, 7); // data runs 7 Nov – 6 Dec 2026
const DAYS = 30;
const START = new Date(2026, 10, 7);

const dayDate = (i: number) => new Date(START.getFullYear(), START.getMonth(), START.getDate() + i);

export const dayLabels = Array.from({ length: DAYS }, (_, i) =>
  dayDate(i).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
);

function rng(seed: number) {
  let x = seed;
  return () => (x = (x * 9301 + 49297) % 233280) / 233280;
}

/** Daily values that add up exactly to `total`: gentle growth, quieter weekends, some noise. */
export function dailySeries(total: number, seed: number, growth = 0.18, weekend = 0.72) {
  const r = rng(seed);
  const raw = Array.from({ length: DAYS }, (_, i) => {
    const wd = dayDate(i).getDay();
    return (1 + growth * (i / DAYS)) * (wd === 0 || wd === 6 ? weekend : 1) * (0.88 + r() * 0.24);
  });
  const s = raw.reduce((a, b) => a + b, 0);
  // Largest remainders: days sum exactly to `total` and none goes negative, even for small totals.
  const exact = raw.map((v) => (v / s) * total);
  const vals = exact.map(Math.floor);
  const left = total - vals.reduce((a, b) => a + b, 0);
  exact
    .map((v, i) => [v - Math.floor(v), i] as const)
    .sort((a, b) => b[0] - a[0])
    .slice(0, left)
    .forEach(([, i]) => vals[i]++);
  return vals;
}

/** Daily rates hovering around `avg` (CTR, hook rate). */
export function dailyRate(avg: number, seed: number, spread = 0.3) {
  const r = rng(seed);
  return Array.from({ length: DAYS }, () => Math.round(avg * (1 - spread / 2 + r() * spread) * 100) / 100);
}

export const ratio = (a: number[], b: number[]) => a.map((v, i) => (b[i] ? Math.round(v / b[i]) : 0));
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

// ── Workspaces ────────────────────────────────────────────────────────────────

export type Workspace = { id: string; name: string; initials: string; sources: string; site: string };

export const workspaces: Workspace[] = [
  { id: "bloom", name: "Bloom Organics", initials: "B", sources: "Meta + Google", site: "bloomorganics.in" },
  { id: "aarna", name: "Aarna Jewels", initials: "A", sources: "Meta", site: "aarnajewels.com" },
  { id: "kettle", name: "Kettle & Co. Café", initials: "K", sources: "Google", site: "kettleandco.in" },
];

export const contact = { firstName: "Priya", manager: "Neeraj", managerInitials: "NK" };

// ── Overview ──────────────────────────────────────────────────────────────────

export const overview = {
  summary:
    "A strong month: you got 612 leads, 23% more than last month, and each lead cost ₹406, 12% less. Most of the gain came from the winter Reels on Instagram. Keep an eye on the Google Performance Max campaign, where leads still cost about ₹750 each. Next up is the Christmas gifting campaign on Dec 9, and your review call with Neeraj on Dec 11.",
  spend: dailySeries(248500, 7),
  spendPrev: dailySeries(229667, 3, 0.08),
  leads: dailySeries(612, 11, 0.3),
  leadsPrev: dailySeries(496, 5, 0.1),
  ctr: dailyRate(2.84, 13),
  ctrPrev: dailyRate(2.53, 17),
  deltas: { spend: 0.082, leads: 0.234, cpl: -0.124, ctrPts: 0.31 },
  ai: {
    paragraphs: [
      "December is shaping up to be a strong month: **612 leads** at **₹406 each**, that's **23% more leads** than November for **12% less** per lead.",
      "**Instagram Reels** drove most of the growth. The winter Reels alone brought in **214 leads at ₹345 each**, 14% cheaper than November, so Neeraj moved another **₹40,000** into them on Dec 5.",
      "**Google Performance Max** leads still cost about **₹744**, nearly double your average. Neeraj is testing new product feeds to bring that down.",
      "The **Christmas gifting campaign** goes live on **Dec 9**, and your review call with Neeraj is on **Thursday, Dec 11 at 4:00 PM**.",
    ],
    updated: "Updated 2 hours ago",
  },
  managerNote: {
    text: "Moved ₹40,000 into Meta Reels for December, where leads cost ₹320.",
    next: "Next review call Thu, Dec 11 at 4:00 PM.",
  },
};

export type AccountChange = { id: string; month: string; date: string; tag: string; title: string; detail: string };

export const accountChanges: AccountChange[] = [
  { id: "c1", month: "December", date: "Dec 5", tag: "Budget", title: "Moved ₹40,000 from Google Display to Meta Reels", detail: "Display leads cost ₹900 each vs ₹320 on Reels" },
  { id: "c2", month: "December", date: "Dec 1", tag: "Creative", title: "Launched 4 new winter UGC Reels", detail: "Tested new hooks around dry-skin problems" },
  { id: "c3", month: "November", date: "Nov 24", tag: "Keywords", title: "Added 38 negative keywords to Search", detail: "Stopped paying for “DIY” and “free sample” searches" },
  { id: "c4", month: "November", date: "Nov 18", tag: "Lead form", title: "Switched lead form to WhatsApp", detail: "Leads now reach your sales team within seconds" },
  { id: "c5", month: "November", date: "Nov 10", tag: "Targeting", title: "Paused 3 low-performing ad sets", detail: "Freed about ₹9,000 a week for better ads" },
];

export const reachPlatforms = [
  { id: "all", label: "All", organic: 1, paid: 1 },
  { id: "instagram", label: "Instagram", organic: 0.52, paid: 0.48 },
  { id: "facebook", label: "Facebook", organic: 0.21, paid: 0.32 },
  { id: "linkedin", label: "LinkedIn", organic: 0.06, paid: 0 },
  { id: "search", label: "Search Console", organic: 0.12, paid: 0 },
  { id: "gbp", label: "Business Profile", organic: 0.06, paid: 0 },
  { id: "ga", label: "Google Analytics", organic: 0.03, paid: 0.2 },
] as const;

export const reach = {
  organic: { views: 78626, viewsDelta: -0.67, followers: 9579, followersDelta: -0.031, net: -307, trend: dailySeries(78626, 19, -0.6) },
  paid: { views: 214380, viewsDelta: 0.184, followers: 1126, followersDelta: 0.22, net: 846, trend: dailySeries(214380, 23, 0.2) },
};

// ── Performance marketing ─────────────────────────────────────────────────────

export type ChannelId = "facebook" | "instagram" | "google" | "linkedin";
export type Status = "Active" | "Paused" | "Learning";

export type Campaign = {
  name: string;
  type: string;
  status: Status;
  dailyBudget: number;
  spend: number;
  results: number;
  trend: number[];
};

export type LeadForm = { name: string; fields: string; opened: number; submitted: number; destination: string };
export type SearchTerm = { term: string; clicks: number; conversions: number; excluded?: boolean };
export type Ad = {
  name: string;
  platform: string;
  format: "Carousel" | "Video" | "Image" | "Reel" | "Search" | "PMax" | "App" | "Document";
  objective: string;
  status: Status;
  spend: number;
  results: number;
  installs?: number;
  hookRate?: number;
  /** LinkedIn: page followers gained from the ad. */
  followers?: number;
  /** LinkedIn: engagement rate, in percent. */
  engagement?: number;
  tags: string[];
  trend: number[];
};

export type Channel = {
  id: ChannelId;
  name: string;
  source: "Meta" | "Google Ads" | "LinkedIn";
  result: { one: string; many: string };
  costLabel: string;
  costShort: string;
  spend: number;
  results: number;
  resultsDelta: number;
  cost: number;
  costDelta: number;
  extra: { label: string; value: string; delta: number; definition: string };
  budget: { total: number; expected: number };
  daily: { spend: number[]; results: number[] };
  campaigns: Campaign[];
  forms?: LeadForm[];
  /** Card title for the forms table ("Lead forms", "Lead Gen Forms"). */
  formsTitle?: string;
  searchTerms?: SearchTerm[];
  ads: Ad[];
};

/** Channels a workspace has connected. Not every workspace runs every channel. */
export type ChannelMap = Partial<Record<ChannelId, Channel>>;

const c = (name: string, type: string, status: Status, dailyBudget: number, spend: number, results: number, seed: number): Campaign => ({
  name,
  type,
  status,
  dailyBudget,
  spend,
  results,
  trend: dailySeries(results, seed, 0.2),
});

export const channels: ChannelMap = {
  facebook: {
    id: "facebook",
    name: "Facebook",
    source: "Meta",
    result: { one: "Lead", many: "Leads" },
    costLabel: "Cost per lead",
    costShort: "CPL",
    spend: 75400,
    results: 184,
    resultsDelta: 0.18,
    cost: 410,
    costDelta: -0.095,
    extra: { label: "CTR", value: "1.92%", delta: 0.21, definition: "Share of people who saw an ad and clicked it." },
    budget: { total: 90000, expected: 88900 },
    daily: { spend: dailySeries(75400, 31), results: dailySeries(184, 37, 0.25) },
    campaigns: [
      c("Christmas gifting", "Leads · Instant form", "Active", 1200, 31800, 104, 41),
      c("Brand story", "Awareness · Video", "Active", 1000, 28900, 61, 43),
      c("Offer retargeting", "Sales · Website", "Paused", 600, 14700, 19, 47),
    ],
    forms: [
      { name: "Winter skincare enquiry", fields: "Name, phone, skin type", opened: 1420, submitted: 121, destination: "WhatsApp" },
      { name: "Gift box pre-order", fields: "Name, phone, city", opened: 880, submitted: 63, destination: "Sales sheet" },
    ],
    ads: [
      { name: "Christmas gift box carousel", platform: "Facebook", format: "Carousel", objective: "Sales", status: "Active", spend: 31800, results: 104, installs: 146, hookRate: 27.9, tags: ["Gifting", "Mid funnel"], trend: dailySeries(104, 51) },
      { name: "Founder story, 30 sec", platform: "Facebook", format: "Video", objective: "Awareness", status: "Active", spend: 28900, results: 61, installs: 98, hookRate: 33.1, tags: ["Brand", "Top funnel"], trend: dailySeries(61, 53) },
      { name: "20% off static banner", platform: "Facebook", format: "Image", objective: "Sales", status: "Paused", spend: 14700, results: 19, installs: 41, tags: ["Discount"], trend: dailySeries(19, 57, -0.4) },
    ],
  },
  instagram: {
    id: "instagram",
    name: "Instagram",
    source: "Meta",
    result: { one: "Lead", many: "Leads" },
    costLabel: "Cost per lead",
    costShort: "CPL",
    spend: 73900,
    results: 214,
    resultsDelta: 0.313,
    cost: 345,
    costDelta: -0.142,
    extra: { label: "Hook rate", value: "34.0%", delta: 2.6, definition: "Share of people who watched the first 3 seconds of a video ad." },
    budget: { total: 85000, expected: 84200 },
    daily: { spend: dailySeries(73900, 61), results: dailySeries(214, 67, 0.35) },
    campaigns: [
      c("Winter UGC Reels", "Leads · Instant form", "Active", 1500, 42300, 168, 71),
      c("Cart abandoners", "Sales · Website", "Active", 1100, 31600, 46, 73),
    ],
    forms: [
      { name: "Dry-skin consultation", fields: "Name, phone, skin concern", opened: 1960, submitted: 171, destination: "WhatsApp" },
      { name: "Reel offer claim", fields: "Name, phone", opened: 610, submitted: 43, destination: "Sales sheet" },
    ],
    ads: [
      { name: "Winter dry-skin hook (UGC)", platform: "Instagram", format: "Reel", objective: "Leads", status: "Active", spend: 42300, results: 168, installs: 212, hookRate: 38.4, tags: ["Winter", "Top funnel"], trend: dailySeries(168, 77, 0.4) },
      { name: "Cart abandoners Reel", platform: "Instagram", format: "Reel", objective: "Sales", status: "Active", spend: 31600, results: 46, installs: 75, hookRate: 29.5, tags: ["Retargeting"], trend: dailySeries(46, 79) },
    ],
  },
  google: {
    id: "google",
    name: "Google Ads",
    source: "Google Ads",
    result: { one: "Conversion", many: "Conversions" },
    costLabel: "Cost per conversion",
    costShort: "Cost / conv.",
    spend: 99200,
    results: 214,
    resultsDelta: 0.216,
    cost: 464,
    costDelta: 0.041,
    extra: { label: "CTR", value: "4.62%", delta: 0.38, definition: "Share of people who saw an ad and clicked it." },
    budget: { total: 110000, expected: 108500 },
    daily: { spend: dailySeries(99200, 83), results: dailySeries(214, 89, 0.2) },
    campaigns: [
      c("Search: organic face wash", "Leads · Search", "Active", 1300, 36400, 122, 91),
      c("Performance Max: all products", "Sales · PMax", "Learning", 1500, 40200, 54, 93),
      c("Loyalty app installs", "Installs · App", "Active", 800, 22600, 38, 97),
    ],
    searchTerms: [
      { term: "organic face wash", clicks: 1240, conversions: 46 },
      { term: "face wash for dry skin", clicks: 860, conversions: 31 },
      { term: "bloom organics", clicks: 410, conversions: 22 },
      { term: "natural skincare india", clicks: 720, conversions: 18 },
      { term: "free face wash sample", clicks: 190, conversions: 0, excluded: true },
    ],
    ads: [
      { name: "Search: organic face wash", platform: "Google", format: "Search", objective: "Leads", status: "Active", spend: 36400, results: 122, tags: ["Search"], trend: dailySeries(122, 101) },
      { name: "Performance Max: all products", platform: "Google", format: "PMax", objective: "Sales", status: "Learning", spend: 40200, results: 54, installs: 310, hookRate: 18.6, tags: ["Sales"], trend: dailySeries(54, 103) },
      { name: "Loyalty app installs", platform: "Google", format: "App", objective: "Installs", status: "Active", spend: 22600, results: 38, installs: 402, hookRate: 21.2, tags: ["App"], trend: dailySeries(38, 107) },
    ],
  },
};

/** LinkedIn Ads, for workspaces that run it (the internal Mirai view). Bloom Organics doesn't. */
export const linkedinChannel: Channel = {
  id: "linkedin",
  name: "LinkedIn",
  source: "LinkedIn",
  result: { one: "Lead", many: "Leads" },
  costLabel: "Cost per lead",
  costShort: "CPL",
  spend: 48200,
  results: 72,
  resultsDelta: 0.091,
  cost: 669,
  costDelta: 0.062,
  extra: { label: "CTR", value: "0.68%", delta: 0.05, definition: "Share of people who saw an ad and clicked it." },
  budget: { total: 60000, expected: 57400 },
  daily: { spend: dailySeries(48200, 131), results: dailySeries(72, 137, 0.25) },
  campaigns: [
    c("Retail buyers, B2B gifting", "Leads · Lead Gen Form", "Active", 900, 24100, 41, 139),
    c("Founder thought leadership", "Awareness · Document ad", "Active", 600, 15300, 22, 141),
    c("Website visitor retargeting", "Conversions · Website", "Paused", 400, 8800, 9, 143),
  ],
  formsTitle: "Lead Gen Forms",
  forms: [
    { name: "Bulk order enquiry", fields: "Name, work email, company, job title", opened: 610, submitted: 52, destination: "CRM" },
    { name: "Distributor interest", fields: "Name, company, city", opened: 340, submitted: 20, destination: "Sales sheet" },
  ],
  ads: [
    { name: "Corporate gifting carousel", platform: "LinkedIn", format: "Carousel", objective: "Leads", status: "Active", spend: 24100, results: 41, followers: 38, engagement: 1.9, tags: ["B2B", "Mid funnel"], trend: dailySeries(41, 147) },
    { name: "Founder story document", platform: "LinkedIn", format: "Document", objective: "Awareness", status: "Active", spend: 15300, results: 22, followers: 126, engagement: 2.4, tags: ["Brand", "Top funnel"], trend: dailySeries(22, 149) },
    { name: "Retargeting single image", platform: "LinkedIn", format: "Image", objective: "Conversions", status: "Paused", spend: 8800, results: 9, followers: 12, tags: ["Discount"], trend: dailySeries(9, 151, -0.4) },
  ],
};

/** Cost per google search-term conversion, precomputed from the prototype. */
export const searchTermCost: Record<string, number> = {
  "organic face wash": 212,
  "face wash for dry skin": 248,
  "bloom organics": 96,
  "natural skincare india": 390,
};

// ── Website ───────────────────────────────────────────────────────────────────

export const website = {
  kpis: [
    { label: "Visitors", value: 18420, delta: 0.124, definition: "Unique people who visited the site." },
    { label: "Sessions", value: 24960, delta: 0.098, definition: "Visits, counting repeat visits by the same person." },
    { label: "Form submissions", value: 386, delta: 0.21, definition: "Forms filled on the website." },
  ],
  conversionRate: { value: "1.55%", deltaPts: 0.12 },
  secondary: [
    { label: "Bounce rate", value: "48.2%", definition: "Visits that left after one page." },
    { label: "Avg. time on site", value: "2m 41s" },
    { label: "Pages per session", value: "3.1" },
    { label: "New visitors", value: "71%" },
  ],
  visitors: dailySeries(18420, 111, 0.15, 0.8),
  visitorsPrev: dailySeries(16388, 113, 0.05, 0.8),
  sessions: dailySeries(24960, 117, 0.12, 0.8),
  forms: dailySeries(386, 119, 0.25),
  sources: [
    { label: "Organic search", value: 7180 },
    { label: "Instagram", value: 4240 },
    { label: "Direct", value: 3310 },
    { label: "Facebook", value: 1840 },
    { label: "Google Ads", value: 1290 },
    { label: "Referral", value: 560 },
  ],
  pages: [
    { path: "/", title: "Home", views: 9840, time: "0m 58s", fills: 64 },
    { path: "/products/face-wash", views: 5210, time: "2m 12s", fills: 92 },
    { path: "/winter-skincare", views: 4380, time: "3m 05s", fills: 118 },
    { path: "/gift-box", views: 3160, time: "2m 40s", fills: 76 },
    { path: "/blog/dry-skin-routine", views: 2470, time: "4m 22s", fills: 18 },
    { path: "/contact", views: 1120, time: "1m 31s", fills: 18 },
  ],
  formBreakdown: [
    { label: "Winter skincare enquiry", value: 168, delta: 0.14 },
    { label: "Newsletter signup", value: 142, delta: 0.26 },
    { label: "Contact form", value: 46, delta: 0.31 },
    { label: "Gift box enquiry", value: 30, delta: 0.08 },
  ],
  speed: {
    mobile: 82,
    desktop: 96,
    vitals: [
      { code: "LCP", label: "Main content loads", value: "2.1 s", status: "Good" },
      { code: "INP", label: "Response to taps", value: "140 ms", status: "Good" },
      { code: "CLS", label: "Layout stability", value: "0.04", status: "Good" },
      { code: "TTFB", label: "Server response", value: "0.9 s", status: "Needs work" },
    ] as const,
  },
};

// ── Messages ──────────────────────────────────────────────────────────────────

export type Message = {
  id: string;
  from: "me" | "them";
  text?: string;
  time: string;
  /** Day label for the divider above it; defaults to "Today". */
  day?: string;
  status?: string;
  attachment?: { name: string; meta: string };
};

export const thread: Message[] = [
  { id: "m1", from: "them", time: "10:05 AM", text: "Hi Priya, quick update: we moved ₹40,000 into Meta Reels for December. Leads there cost ₹320, compared with ₹900 on Display." },
  { id: "m2", from: "me", time: "10:31 AM", status: "Seen", text: "Please contact me" },
  { id: "m3", from: "them", time: "10:40 AM", text: "Sure, I’ll call you at 11:30 AM today. Sharing the Christmas campaign plan before the call." },
  { id: "m4", from: "them", time: "10:41 AM", attachment: { name: "Christmas campaign plan.pdf", meta: "PDF · 1.2 MB" } },
  { id: "m5", from: "them", time: "10:42 AM", text: "Talk soon!" },
];
