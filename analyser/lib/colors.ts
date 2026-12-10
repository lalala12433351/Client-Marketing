/** Accent hues from the design tokens. Use one per metric, channel or category, not per state. */
export type Accent = "blue" | "violet" | "pink" | "orange" | "green" | "teal" | "amber";

export const accentFill = (a: Accent) => `var(--color-accent-${a})`;
export const accentSoft = (a: Accent) => `var(--color-accent-${a}-soft)`;
export const accentInk = (a: Accent) => `var(--color-accent-${a}-ink)`;

/** Categorical order for donuts and breakdowns. */
export const categorical: Accent[] = ["blue", "violet", "pink", "orange", "teal", "amber", "green"];

/** Fixed meanings, so the same thing is the same colour on every page. */
export const metricAccent = {
  spend: "blue",
  results: "green",
  cost: "violet",
  rate: "orange",
  visitors: "blue",
  sessions: "teal",
  forms: "green",
  conversion: "violet",
} as const satisfies Record<string, Accent>;

export const channelAccent = { facebook: "blue", instagram: "pink", google: "orange" } as const satisfies Record<string, Accent>;
