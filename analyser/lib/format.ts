// Number formatting for Indian clients: ₹ with lakh/crore grouping (₹2,48,500).

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrPrecise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integer = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatCurrency(value: number, opts: { precise?: boolean } = {}) {
  return (opts.precise ? inrPrecise : inr).format(value);
}

/** ₹6.5k, ₹2.4L, ₹1.2Cr — for axis labels and tight spaces. */
export function formatCurrencyCompact(value: number) {
  return `₹${formatCompact(value)}`;
}

export function formatCompact(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  if (abs >= 1e7) return `${sign}${trim(abs / 1e7)}Cr`;
  if (abs >= 1e5) return `${sign}${trim(abs / 1e5)}L`;
  if (abs >= 1e3) return `${sign}${trim(abs / 1e3)}k`;
  return `${sign}${integer.format(abs)}`;
}

export function formatNumber(value: number) {
  return integer.format(value);
}

/** 0.4737 → "47.37%" */
export function formatPercent(ratio: number, digits = 1) {
  return `${(ratio * 100).toFixed(digits)}%`;
}

/** Signed percentage change: 0.082 → "+8.2%", −0.124 → "−12.4%". Uses a true minus sign. */
export function formatDelta(ratio: number, digits = 1) {
  const pct = (ratio * 100).toFixed(digits);
  if (ratio > 0) return `+${pct}%`;
  if (ratio < 0) return `−${pct.slice(1)}%`;
  return `${pct}%`;
}

/** Signed percentage-point change: 0.31 → "+0.31 pts". */
export function formatPointsDelta(points: number, digits = 2) {
  const v = Math.abs(points).toFixed(digits);
  return `${points > 0 ? "+" : points < 0 ? "−" : ""}${v} pts`;
}

function trim(n: number) {
  return n.toFixed(1).replace(/\.0$/, "");
}
