import type { StickerFx } from '../state';

/**
 * A new cartoon sticker's four sliders as plain numbers (no DOM, so tests can load it). The SVG
 * filter that draws them lives in art/StickerArt.tsx.
 */

/** Every slider at zero. */
export const DEFAULT_FX: StickerFx = { w: 0, a: 0, o: 0, s: 0, seed: 0 };

const clampInt = (x: number | undefined, lo: number, hi: number): number => Math.max(lo, Math.min(hi, Math.round(Number.isFinite(x) ? (x as number) : 0)));

/** The sliders clamped to whole numbers 0–10 (seed 0–9999), the way setFx saves them. */
export function normFx(fx?: StickerFx | null): StickerFx {
  if (!fx) return DEFAULT_FX;
  return { w: clampInt(fx.w, 0, 10), a: clampInt(fx.a, 0, 10), o: clampInt(fx.o, 0, 10), s: clampInt(fx.s, 0, 10), seed: clampInt(fx.seed, 0, 9999) };
}

/** Every slider at zero (the seed alone changes nothing), or no sliders at all. */
export function isDefaultFx(fx?: StickerFx | null): boolean {
  const n = normFx(fx);
  return n.w === 0 && n.a === 0 && n.o === 0 && n.s === 0;
}

/** A stable cache key for what the sliders draw. Every clean setting (and no setting) shares one key. */
export function fxHash(fx?: StickerFx | null): string {
  if (isDefaultFx(fx)) return 'clean';
  const n = normFx(fx);
  // The seed only shapes the two noise maps.
  return `w${n.w}a${n.a}o${n.o}s${n.s}` + (n.w || n.a ? `n${n.seed}` : '');
}

/** The SVG filter numbers for a set of sliders, in the sticker's 512 frame. */
export interface FxParams {
  /** Warp it: feDisplacementMap scale over big soft blobs (0 = none). */
  warp: number;
  /** Make it AI: a second, finer displacement that melts the details, and the ✨AI✨ watermark's opacity. */
  melt: number;
  mark: number;
  /** More offensive: hue rotation in degrees, and the share of caption letters behind █ blocks. */
  hue: number;
  censor: number;
  /** Shittier: blur, colour levels left (0 = all of them) and extra saturation. Saved-as-JPEG-40-times. */
  blur: number;
  levels: number;
  fry: number;
  seed: number;
  /** The art shrinks a little while warped, so the wobble never pushes it out of the frame. */
  fit: number;
}

/** Warp scale at Warp 10, and melt scale at AI 10. */
export const WARP_MAX = 70;
export const MELT_MAX = 26;
/**
 * Fractal noise mostly stays near 0.5, so a raw map moves pixels by only a fifth of the scale.
 * The filter stretches the map's contrast by this much around 0.5 before displacing.
 */
export const NOISE_GAIN = 2.4;
export const WARP_FREQ = 0.009;
export const MELT_FREQ = 0.045;

export function fxParams(fx?: StickerFx | null): FxParams {
  const n = normFx(fx);
  const warp = (WARP_MAX * n.w) / 10;
  const melt = n.a ? 4 + ((MELT_MAX - 4) * n.a) / 10 : 0;
  return {
    warp: round2(warp),
    melt: round2(melt),
    mark: n.a ? round2(0.4 + 0.06 * n.a) : 0,
    hue: 26 * n.o,
    censor: round2(0.07 * n.o),
    blur: round2(0.45 * n.s),
    levels: n.s ? 14 - n.s : 0,
    fry: round2(1 + 0.2 * n.s),
    seed: n.seed,
    fit: round4(1 - (0.12 * warp) / WARP_MAX - (0.03 * melt) / MELT_MAX),
  };
}

/** Pick a fun setting at random (for the 🎲): always visibly messed up. */
export function randomFx(rand: () => number = Math.random): StickerFx {
  const r = (n: number) => Math.min(n - 1, Math.floor(rand() * n));
  return { w: 2 + r(9), a: r(11), o: r(11), s: r(11), seed: r(10000) };
}

/** Which letters of a caption go behind █ blocks: a fixed shuffled order per sticker, so the slider hides them one by one. */
export function censorLines(lines: string[], frac: number, seed: number): string[] {
  const f = Math.max(0, Math.min(1, frac));
  if (f <= 0) return lines;
  const chars = lines.map((l) => Array.from(l));
  const spots: [number, number][] = [];
  chars.forEach((cs, li) => cs.forEach((ch, ci) => /\S/.test(ch) && spots.push([li, ci])));
  const order = shuffle(spots, seed);
  const n = Math.ceil(f * order.length - 1e-9);
  for (let k = 0; k < n; k++) chars[order[k][0]][order[k][1]] = '█';
  return chars.map((cs) => cs.join(''));
}

/** A small stable number (0–9999) from a sticker id. */
export function seedOf(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) % 10000;
}

/** A seeded shuffle (mulberry32), so every caption is censored in its own order. */
function shuffle<T>(xs: T[], seed: number): T[] {
  const out = xs.slice();
  let t = seed + 0x6d2b79f5;
  const rnd = () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const round2 = (x: number): number => Math.round(x * 100) / 100;
const round4 = (x: number): number => Math.round(x * 10000) / 10000;
