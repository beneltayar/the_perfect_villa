/**
 * Kawaii line art for Amit's Gallery. Every drawing lives on a 100×100 canvas and is made
 * of strokes: the lines the player traces, in order. Closed strokes can be filled, and
 * decor (cheeks, shine) is added once the painting is finished.
 */

export type Pt = [number, number];

export interface Stroke {
  pts: Pt[];
  closed?: boolean;
  /** Fill colour for a closed shape, shown on the finished painting. */
  fill?: string;
  /** Line colour on the finished painting (default: dark outline). */
  ink?: string;
}

export interface Decor {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  fill: string;
}

export interface Drawing {
  strokes: Stroke[];
  decor: Decor[];
  /** Canvas background on the finished painting. */
  bg: string;
}

const rad = (d: number) => (d * Math.PI) / 180;

/** Points along an ellipse from angle a0 to a1 (degrees; 0 = right, 90 = down). */
export function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): Pt[] {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 7));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
}

/** Cubic Bézier from p0 to p3. */
export function bez(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 16): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return out;
}

/** Round off a polygon's corners (Chaikin). Closed shapes come back with the first point repeated at the end. */
export function soften(pts: Pt[], closed: boolean, rounds = 3): Pt[] {
  let p = pts;
  for (let r = 0; r < rounds; r++) {
    const out: Pt[] = closed ? [] : [p[0]];
    const n = closed ? p.length : p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    if (!closed) out.push(p[p.length - 1]);
    p = out;
  }
  return closed ? [...p, p[0]] : p;
}

const ring = (cx: number, cy: number, rx: number, ry: number, fill?: string): Stroke => ({ pts: arc(cx, cy, rx, ry, -90, 270), closed: true, fill });
const shape = (pts: Pt[], fill?: string, rounds = 3): Stroke => ({ pts: soften(pts, true, rounds), closed: true, fill });
const poly = (pts: Pt[], fill?: string): Stroke => ({ pts: fill ? [...pts, pts[0]] : pts, closed: !!fill, fill });
const line = (...pts: Pt[]): Stroke => ({ pts });
/** A happy closed eye: ^ */
const happyEye = (x: number, y: number, w = 4): Stroke => ({ pts: [[x - w, y + 2], [x, y - 3], [x + w, y + 2]] });
const smile = (x: number, y: number, w = 5): Stroke => ({ pts: arc(x, y - w * 0.6, w, w * 0.8, 20, 160) });
const cheeks = (y: number, dx: number, cx = 50, r = 5): Decor[] => [
  { cx: cx - dx, cy: y, rx: r, ry: r * 0.6, fill: '#ff9fb8' },
  { cx: cx + dx, cy: y, rx: r, ry: r * 0.6, fill: '#ff9fb8' },
];
const shine = (cx: number, cy: number, r = 2.2): Decor => ({ cx, cy, rx: r, ry: r, fill: '#ffffff' });

const OUTLINE = '#3b2a3a';
export { OUTLINE };

/** A five-petal flower as one closed line. */
function blossom(cx: number, cy: number, r: number, turn = 0): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= 100; i++) {
    const a = (i / 100) * Math.PI * 2 + turn;
    const k = r * (0.62 + 0.38 * Math.abs(Math.cos((5 / 2) * a)));
    out.push([cx + k * Math.cos(a - Math.PI / 2), cy + k * Math.sin(a - Math.PI / 2)]);
  }
  return out;
}

/** A wavy line (noodles, water). */
function wave(x0: number, x1: number, y: number, amp: number, waves: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    out.push([x0 + (x1 - x0) * t, y + amp * Math.sin(t * waves * Math.PI * 2)]);
  }
  return out;
}

export const DRAWINGS: Record<string, Drawing> = {
  mochi: {
    bg: '#fff4f8',
    strokes: [shape([[16, 70], [18, 44], [36, 30], [64, 30], [82, 44], [84, 70], [66, 82], [34, 82]], '#ffe3ec'), happyEye(37, 56), happyEye(63, 56), smile(50, 66, 5)],
    decor: cheeks(64, 22),
  },
  onigiri: {
    bg: '#f3fbf4',
    strokes: [
      shape([[50, 12], [88, 80], [12, 80]], '#ffffff', 2),
      poly([[38, 60], [62, 60], [62, 83], [38, 83]], '#2f4a37'),
      happyEye(40, 44),
      happyEye(60, 44),
      smile(50, 52, 4),
    ],
    decor: cheeks(50, 16, 50, 4),
  },
  kitty: {
    bg: '#fff8ec',
    strokes: [
      poly([[22, 46], [26, 14], [46, 32]], '#ffe2b8'),
      poly([[54, 32], [74, 14], [78, 46]], '#ffe2b8'),
      ring(50, 56, 32, 26, '#ffe2b8'),
      ring(38, 54, 3.5, 4.5, OUTLINE),
      ring(62, 54, 3.5, 4.5, OUTLINE),
      line([44, 63], [47, 67], [50, 63], [53, 67], [56, 63]),
      line([10, 56], [26, 59]),
      line([10, 66], [26, 64]),
      line([74, 59], [90, 56]),
      line([74, 64], [90, 66]),
    ],
    decor: [...cheeks(63, 21, 50, 4.5), shine(37, 52.5, 1.2), shine(61, 52.5, 1.2)],
  },
  boba: {
    bg: '#f6f1ff',
    strokes: [
      line([58, 30], [68, 6]),
      { pts: arc(50, 30, 24, 13, 180, 360), fill: '#ffd1e3' },
      poly([[26, 30], [74, 30], [67, 90], [33, 90]], '#f3d2a8'),
      ring(40, 80, 4, 4, '#5a3d2b'),
      ring(50, 82, 4, 4, '#5a3d2b'),
      ring(60, 80, 4, 4, '#5a3d2b'),
      happyEye(41, 52),
      happyEye(59, 52),
      smile(50, 61, 4),
    ],
    decor: [...cheeks(59, 15, 50, 4), shine(38, 78.5, 1), shine(48, 80.5, 1), shine(58, 78.5, 1)],
  },
  bunny: {
    bg: '#f2f8ff',
    strokes: [
      ring(37, 26, 8, 20, '#ffffff'),
      ring(63, 26, 8, 20, '#ffffff'),
      ring(50, 64, 32, 25, '#ffffff'),
      ring(39, 61, 3.5, 4.5, OUTLINE),
      ring(61, 61, 3.5, 4.5, OUTLINE),
      line([46, 68], [50, 71], [54, 68]),
      line([50, 71], [50, 75]),
      ring(36, 89, 8, 5, '#ffffff'),
      ring(64, 89, 8, 5, '#ffffff'),
    ],
    decor: [
      { cx: 37, cy: 26, rx: 3.5, ry: 12, fill: '#ffc4d6' },
      { cx: 63, cy: 26, rx: 3.5, ry: 12, fill: '#ffc4d6' },
      ...cheeks(70, 21, 50, 4.5),
      shine(38, 59.5, 1.2),
      shine(60, 59.5, 1.2),
    ],
  },
  rainbow: {
    bg: '#eef9ff',
    strokes: [
      { pts: arc(50, 70, 38, 40, 180, 360), ink: '#ff6b8b' },
      { pts: arc(50, 70, 30, 32, 180, 360), ink: '#ffc046' },
      { pts: arc(50, 70, 22, 24, 180, 360), ink: '#5fd38d' },
      shape([[2, 84], [2, 70], [10, 62], [19, 58], [28, 62], [36, 70], [38, 84]], '#ffffff', 3),
      shape([[62, 84], [64, 70], [72, 62], [81, 58], [90, 62], [98, 70], [98, 84]], '#ffffff', 3),
      happyEye(14, 72, 3),
      happyEye(26, 72, 3),
      happyEye(74, 72, 3),
      happyEye(86, 72, 3),
    ],
    decor: [...cheeks(78, 10, 20, 3), ...cheeks(78, 10, 80, 3)],
  },
  whale: {
    bg: '#eaf6ff',
    strokes: [
      shape([[10, 62], [16, 40], [38, 30], [62, 34], [78, 48], [86, 40], [96, 30], [92, 52], [84, 64], [70, 76], [40, 80], [18, 76]], '#8ecbff', 2),
      { pts: bez([16, 66], [32, 76], [58, 78], [76, 68]) },
      ring(34, 52, 3.5, 4, OUTLINE),
      smile(46, 62, 5),
      { pts: bez([38, 28], [36, 18], [30, 12], [24, 14]), ink: '#5ab4ff' },
      { pts: bez([40, 28], [42, 18], [48, 12], [54, 14]), ink: '#5ab4ff' },
      ring(24, 8, 2.5, 3.2, '#bfe4ff'),
      ring(56, 8, 2.5, 3.2, '#bfe4ff'),
    ],
    decor: [{ cx: 26, cy: 60, rx: 4.5, ry: 2.8, fill: '#ff9fb8' }, shine(33, 50.5, 1.2)],
  },
  shiba: {
    bg: '#fff6ea',
    strokes: [
      poly([[18, 44], [20, 12], [42, 30]], '#f0a35b'),
      poly([[58, 30], [80, 12], [82, 44]], '#f0a35b'),
      shape([[16, 50], [24, 30], [50, 24], [76, 30], [84, 50], [80, 72], [62, 86], [38, 86], [20, 72]], '#f0a35b', 3),
      shape([[30, 64], [40, 56], [50, 60], [60, 56], [70, 64], [64, 80], [50, 84], [36, 80]], '#fff3e3', 3),
      ring(36, 48, 3.5, 4.2, OUTLINE),
      ring(64, 48, 3.5, 4.2, OUTLINE),
      ring(50, 64, 4.5, 3.2, OUTLINE),
      line([44, 71], [47, 74], [50, 70], [53, 74], [56, 71]),
      ring(33, 40, 2.5, 1.6, '#fff3e3'),
      ring(67, 40, 2.5, 1.6, '#fff3e3'),
    ],
    decor: [...cheeks(62, 24, 50, 4.5), shine(35, 46.5, 1.2), shine(63, 46.5, 1.2)],
  },
  sakura: {
    bg: '#fff5f9',
    strokes: [
      { pts: bez([4, 88], [30, 74], [50, 70], [96, 30]), ink: '#6b4a3a' },
      { pts: bez([40, 72], [36, 60], [30, 52], [22, 46]), ink: '#6b4a3a' },
      { pts: bez([66, 56], [70, 70], [78, 76], [90, 78]), ink: '#6b4a3a' },
      { pts: blossom(22, 36, 11), closed: true, fill: '#ffc2d8' },
      { pts: blossom(58, 34, 13, 0.3), closed: true, fill: '#ffb0cb' },
      { pts: blossom(84, 64, 10, 0.6), closed: true, fill: '#ffc2d8' },
      { pts: soften([[24, 74], [30, 70], [32, 76], [26, 80]], true, 2), closed: true, fill: '#ffc2d8' },
      { pts: soften([[48, 88], [54, 84], [56, 90], [50, 94]], true, 2), closed: true, fill: '#ffb0cb' },
    ],
    decor: [
      { cx: 22, cy: 36, rx: 2.6, ry: 2.6, fill: '#ffe680' },
      { cx: 58, cy: 34, rx: 3, ry: 3, fill: '#ffe680' },
      { cx: 84, cy: 64, rx: 2.4, ry: 2.4, fill: '#ffe680' },
    ],
  },
  ramen: {
    bg: '#fff9ee',
    strokes: [
      { pts: bez([36, 30], [28, 22], [42, 16], [34, 6]), ink: '#c9b8a8' },
      { pts: bez([58, 30], [50, 22], [64, 16], [56, 6]), ink: '#c9b8a8' },
      line([64, 52], [92, 14]),
      line([70, 52], [96, 20]),
      { pts: wave(18, 82, 50, 2.5, 4), ink: '#e8b84a' },
      ring(36, 46, 9, 6, '#ffffff'),
      ring(36, 46, 4, 3, '#ffb72e'),
      { pts: arc(50, 52, 38, 34, 0, 180), fill: '#ff7a59' },
      line([12, 52], [88, 52]),
      happyEye(42, 68),
      happyEye(58, 68),
      smile(50, 76, 4),
    ],
    decor: [...cheeks(75, 17, 50, 4)],
  },
};
