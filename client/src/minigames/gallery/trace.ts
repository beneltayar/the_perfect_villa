import type { Pt } from './art';

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function length(pts: Pt[]): number {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += dist(pts[i - 1], pts[i]);
  return l;
}

/** Evenly spaced points along a polyline, `step` apart. */
export function resample(pts: Pt[], step = 1): Pt[] {
  if (pts.length < 2) return [...pts];
  const out: Pt[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const d = dist(a, b);
    let t = step - carry;
    while (t <= d) {
      out.push([a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d]);
      t += step;
    }
    carry = d - (t - step);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function segDist(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

export function distToLine(p: Pt, line: Pt[]): number {
  if (line.length === 1) return dist(p, line[0]);
  let best = Infinity;
  for (let i = 1; i < line.length; i++) best = Math.min(best, segDist(p, line[i - 1], line[i]));
  return best;
}

/**
 * How well `ink` traces `guide`, from 0 to 1: how much of the line you covered, times how
 * close you stayed to it. Ink within `tol × PERFECT` of the line counts in full, and the
 * credit fades to nothing at `tol`. Direction and starting point don't matter.
 */
export const PERFECT = 0.4;

export function scoreStroke(guide: Pt[], ink: Pt[], tol: number): number {
  if (ink.length < 2) return 0;
  const g = resample(guide, 1);
  const k = resample(ink, 1);
  const perfect = tol * PERFECT;
  let close = 0;
  for (const p of k) {
    const d = distToLine(p, guide);
    close += d <= perfect ? 1 : d >= tol ? 0 : 1 - (d - perfect) / (tol - perfect);
  }
  const precision = close / k.length;
  let covered = 0;
  for (const p of g) if (distToLine(p, k) <= tol) covered++;
  const coverage = covered / g.length;
  return coverage * precision;
}

/** A whole painting's quality: stroke scores weighted by length (tiny strokes still count). */
export function scorePainting(guides: Pt[][], scores: number[]): number {
  let total = 0;
  let weight = 0;
  guides.forEach((g, i) => {
    const w = Math.max(15, length(g));
    total += (scores[i] ?? 0) * w;
    weight += w;
  });
  return weight ? total / weight : 0;
}
