export type Pt = { x: number; y: number };

/** Map values into a w×h box (y inverted), with `pad` fraction of headroom above the max. */
export function scalePoints(values: number[], w: number, h: number, { min, max, pad = 0.1 }: { min?: number; max?: number; pad?: number } = {}) {
  const lo = min ?? Math.min(0, ...values);
  const hiRaw = max ?? Math.max(...values, lo + 1);
  const hi = hiRaw + (hiRaw - lo) * pad;
  const n = Math.max(values.length - 1, 1);
  return values.map((v, i) => ({ x: (i / n) * w, y: h - ((v - lo) / (hi - lo || 1)) * h }));
}

/**
 * Monotone cubic interpolation (Fritsch–Carlson) so curves never overshoot the data,
 * which matters for money: a smooth line must not dip below zero spend.
 */
export function smoothPath(pts: Pt[]) {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M${pts[0].x},${pts[0].y}`;
  const n = pts.length;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    m[i] = (pts[i + 1].y - pts[i].y) / (dx[i] || 1);
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      t[i] = k * a * m[i];
      t[i + 1] = k * b * m[i];
    }
  }
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${pts[i].x + h},${pts[i].y + t[i] * h} ${pts[i + 1].x - h},${pts[i + 1].y - t[i + 1] * h} ${pts[i + 1].x},${pts[i + 1].y}`;
  }
  return d;
}

export function areaPath(pts: Pt[], baseline: number) {
  if (pts.length === 0) return "";
  return `${smoothPath(pts)} L${pts[pts.length - 1].x},${baseline} L${pts[0].x},${baseline} Z`;
}
