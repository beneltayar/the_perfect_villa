import { useEffect, useState } from 'preact/hooks';
import { LEAKED } from '../leaked';
import type { StickerFx } from '../state';
import { bakedUrl, onBaked, putBaked } from './bake';

/**
 * The leaked stickers are real photos, so their four sliders bend the picture itself, pixel by
 * pixel on a canvas: Fisheye (in or out), Skew (left or right), Blender (a swirl, either way) and
 * Shittier (blocky, with few colours). The first three go from -10 to 10, and 0 leaves it alone.
 * They reuse the cartoon sliders' fields: w = fisheye, a = skew, o = blender, s = shittier.
 *
 * The maths is plain numbers (the tests run it under Node); only the loaders at the bottom touch the DOM.
 */

/** The photos are drawn and warped at this size (their own). */
export const PHOTO_SIZE = 384;
/** Grid squares across the picture while a slider moves. An odd number: no line through the middle, where a fisheye would blow it up. */
export const GRID_CELLS = 9;

const FISHEYE_POWER = 1.4;
const SKEW_MAX = 0.7;
const SWIRL_MAX = 2.6;

const whole = (x: number | undefined, lo: number, hi: number): number => Math.max(lo, Math.min(hi, Math.round(Number.isFinite(x) ? (x as number) : 0)));

/** The sliders as whole numbers: three warps from -10 to 10, Shittier from 0 to 10. */
export function normPhotoFx(fx?: StickerFx | null): StickerFx {
  return { w: whole(fx?.w, -10, 10), a: whole(fx?.a, -10, 10), o: whole(fx?.o, -10, 10), s: whole(fx?.s, 0, 10), seed: 0 };
}

/** Nothing to do: the photo goes out as it is. */
export function isPlainPhoto(fx?: StickerFx | null): boolean {
  const n = normPhotoFx(fx);
  return !n.w && !n.a && !n.o && !n.s;
}

/** The cache key of a leaked sticker with its sliders. */
export function photoKey(id: string, fx?: StickerFx | null): string {
  const n = normPhotoFx(fx);
  return `${id}:photo${n.w},${n.a},${n.o},${n.s}`;
}

/** A fun setting at random (for the 🎲): always visibly bent. */
export function randomPhotoFx(rand: () => number = Math.random): StickerFx {
  const signed = () => Math.round(rand() * 20) - 10;
  const w = signed();
  return { w: w || 6, a: signed(), o: signed(), s: Math.floor(rand() * 7), seed: 0 };
}

/**
 * Where a point of the finished picture comes from in the photo. Both are in a square from -1 to 1
 * with the middle at 0. Undoes the skew, then the swirl, then the fisheye. Outside the circle that
 * touches the edges the swirl and the fisheye do nothing, so the corners stay put.
 */
export function unwarp(u: number, v: number, fx: StickerFx): [number, number] {
  // Skew: a sideways slant, pulled in a little. At a strong slant two corners still leave the frame.
  const slant = (SKEW_MAX * fx.a) / 10;
  const fit = 1 + 0.5 * Math.abs(slant);
  let x = (u - slant * v) * fit;
  let y = v * fit;
  const r = Math.hypot(x, y);
  if (r < 1 && r > 1e-9) {
    if (fx.o) {
      // Blender: the middle turns the most.
      const turn = ((SWIRL_MAX * fx.o) / 10) * (1 - r) ** 2;
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      [x, y] = [x * c - y * s, x * s + y * c];
    }
    if (fx.w) {
      // Fisheye: out (the middle bulges) or in (it shrinks away).
      const k = (FISHEYE_POWER * Math.abs(fx.w)) / 10;
      const scale = r ** (fx.w > 0 ? k : 1 / (1 + k) - 1);
      x *= scale;
      y *= scale;
    }
  }
  return [x, y];
}

/**
 * Bend a square RGBA picture (`n` pixels a side) with the sliders; `grid` draws a pale grid that
 * bends with it. Returns a new pixel array of the same size.
 */
export function warpPixels(src: Uint8ClampedArray, n: number, raw: StickerFx, grid = false): Uint8ClampedArray {
  const fx = normPhotoFx(raw);
  const out = new Uint8ClampedArray(n * n * 4);
  // Shittier: big blocks, few colour levels, colours turned up.
  const block = 1 + Math.round(fx.s * 0.9);
  const levels = fx.s ? 14 - fx.s : 0;
  const fry = 1 + 0.15 * fx.s;
  const half = (n - 1) / 2;
  const px = [0, 0, 0, 0];
  for (let j = 0; j < n; j++) {
    // The middle of this pixel's block.
    const bj = Math.min(n - 1, Math.floor(j / block) * block + (block - 1) / 2);
    for (let i = 0; i < n; i++) {
      const bi = Math.min(n - 1, Math.floor(i / block) * block + (block - 1) / 2);
      const [x, y] = unwarp(bi / half - 1, bj / half - 1, fx);
      sample(src, n, (x + 1) * half, (y + 1) * half, px);
      let [r, g, b, a] = px;
      if (levels && a > 0) {
        const grey = 0.3 * r + 0.59 * g + 0.11 * b;
        const crush = (c: number) => (Math.round((Math.max(0, Math.min(255, grey + (c - grey) * fry)) / 255) * (levels - 1)) / (levels - 1)) * 255;
        r = crush(r);
        g = crush(g);
        b = crush(b);
      }
      if (grid) {
        // The grid follows the exact spot, not the block, so it stays thin.
        const [gx, gy] = block > 1 ? unwarp(i / half - 1, j / half - 1, fx) : [x, y];
        if (Math.abs(gx) <= 1 && Math.abs(gy) <= 1 && (onLine(gx) || onLine(gy))) {
          r = r * 0.35 + 255 * 0.65;
          g = g * 0.35 + 255 * 0.65;
          b = b * 0.35 + 255 * 0.65;
          a = Math.max(a, 170);
        }
      }
      const o = (j * n + i) * 4;
      out[o] = r;
      out[o + 1] = g;
      out[o + 2] = b;
      out[o + 3] = a;
    }
  }
  return out;
}

/** A point (from -1 to 1) sits on a grid line. */
function onLine(t: number): boolean {
  const cell = ((t + 1) / 2) * GRID_CELLS;
  return Math.abs(cell - Math.round(cell)) < 0.045;
}

/** The colour at a spot between pixels (smooth, weighted by how solid each pixel is). Off the picture it's clear. */
function sample(src: Uint8ClampedArray, n: number, x: number, y: number, out: number[]): void {
  out[0] = out[1] = out[2] = out[3] = 0;
  if (!(x > -1 && y > -1 && x < n && y < n)) return;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  let alpha = 0;
  for (let k = 0; k < 4; k++) {
    const xi = x0 + (k & 1);
    const yi = y0 + (k >> 1);
    if (xi < 0 || yi < 0 || xi >= n || yi >= n) continue;
    const wgt = (k & 1 ? fx : 1 - fx) * (k >> 1 ? fy : 1 - fy);
    const o = (yi * n + xi) * 4;
    const a = src[o + 3] * wgt;
    out[0] += src[o] * a;
    out[1] += src[o + 1] * a;
    out[2] += src[o + 2] * a;
    alpha += a;
  }
  if (alpha <= 0) return;
  out[0] /= alpha;
  out[1] /= alpha;
  out[2] /= alpha;
  out[3] = alpha;
}

// ---------- the browser side ----------

/** A photo's pixels, loaded once (the last few are kept). */
const pixels = new Map<number, Promise<Uint8ClampedArray | null>>();
const MAX_PHOTOS = 4;

function loadPixels(slot: number): Promise<Uint8ClampedArray | null> {
  let p = pixels.get(slot);
  if (p) return p;
  p = new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = PHOTO_SIZE;
        const g = c.getContext('2d', { willReadFrequently: true })!;
        g.drawImage(img, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
        done(g.getImageData(0, 0, PHOTO_SIZE, PHOTO_SIZE).data);
      } catch {
        done(null);
      }
    };
    img.onerror = () => done(null);
    img.src = LEAKED[slot].src;
  });
  pixels.set(slot, p);
  // A photo that didn't load may be tried again.
  void p.then((data) => !data && pixels.get(slot) === p && pixels.delete(slot));
  while (pixels.size > MAX_PHOTOS) pixels.delete(pixels.keys().next().value as number);
  return p;
}

/**
 * Draw a leaked photo with its sliders on a canvas (the studio's live preview). The newest call on
 * a canvas wins, so a quick drag never ends on an old frame.
 */
const drawing = new WeakMap<HTMLCanvasElement, number>();
export function drawPhoto(canvas: HTMLCanvasElement, slot: number, fx: StickerFx, grid: boolean): void {
  const turn = (drawing.get(canvas) ?? 0) + 1;
  drawing.set(canvas, turn);
  void loadPixels(slot).then((src) => {
    if (!src || drawing.get(canvas) !== turn) return;
    if (canvas.width !== PHOTO_SIZE) canvas.width = canvas.height = PHOTO_SIZE;
    const g = canvas.getContext('2d');
    if (!g) return;
    const img = g.createImageData(PHOTO_SIZE, PHOTO_SIZE);
    img.data.set(warpPixels(src, PHOTO_SIZE, fx, grid));
    g.putImageData(img, 0, 0);
  });
}

const making = new Set<string>();

/** Start making the warped picture for a key (once); it lands in the baked cache as a blob URL. */
function requestPhoto(key: string, slot: number, fx: StickerFx): void {
  if (making.has(key) || typeof document === 'undefined') return;
  making.add(key);
  const fail = () => void making.delete(key);
  void loadPixels(slot).then((src) => {
    if (!src) return fail();
    const c = document.createElement('canvas');
    c.width = c.height = PHOTO_SIZE;
    const g = c.getContext('2d')!;
    const img = g.createImageData(PHOTO_SIZE, PHOTO_SIZE);
    img.data.set(warpPixels(src, PHOTO_SIZE, fx));
    g.putImageData(img, 0, 0);
    c.toBlob((blob) => {
      making.delete(key);
      if (blob) putBaked(key, URL.createObjectURL(blob));
    }, 'image/webp');
  }, fail);
}

/** The warped picture's URL if it's ready; otherwise null, and it starts being made. */
export function photoUrl(id: string, slot: number, fx?: StickerFx | null): string | null {
  const key = photoKey(id, fx);
  const url = bakedUrl(key);
  if (!url) requestPhoto(key, slot, normPhotoFx(fx));
  return url;
}

/** The same for a component: it draws again when the picture is ready. A null id asks for nothing. */
export function usePhoto(id: string | null, slot: number, fx?: StickerFx | null): string | null {
  const [, setN] = useState(0);
  const key = id ? photoKey(id, fx) : null;
  const url = id ? photoUrl(id, slot, fx) : null;
  useEffect(() => {
    if (!key || url) return;
    const bump = () => setN((n) => n + 1);
    const off = onBaked(key, bump);
    // It may have finished between this render and now.
    if (bakedUrl(key)) bump();
    return off;
  }, [key, !!url]);
  return url;
}
