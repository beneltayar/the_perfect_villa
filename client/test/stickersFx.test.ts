import { describe, expect, it } from 'vitest';
import { CAPTIONS } from '../src/minigames/stickers/lines';
import { DEFAULT_FX, censorLines, fxHash, fxParams, isDefaultFx, normFx, randomFx, seedOf } from '../src/minigames/stickers/ui/fx';
import { isPlainPhoto, normPhotoFx, photoKey, randomPhotoFx, unwarp, warpPixels } from '../src/minigames/stickers/ui/photoWarp';

describe('sticker sliders', () => {
  it('hash is stable, and every clean setting matches no sliders at all', () => {
    expect(fxHash()).toBe('clean');
    expect(fxHash(DEFAULT_FX)).toBe('clean');
    expect(fxHash({ w: 0, a: 0, o: 0, s: 0, seed: 77 })).toBe('clean');
    const fx = { w: 3, a: 4, o: 5, s: 6, seed: 7 };
    expect(fxHash(fx)).toBe(fxHash({ ...fx }));
    expect(isDefaultFx(fx)).toBe(false);
    expect(isDefaultFx(null)).toBe(true);
  });

  it('every slider changes the hash; the seed only while something is warped', () => {
    const base = { w: 3, a: 4, o: 5, s: 6, seed: 7 };
    for (const k of ['w', 'a', 'o', 's', 'seed'] as const) expect(fxHash({ ...base, [k]: base[k] + 1 })).not.toBe(fxHash(base));
    expect(fxHash({ w: 0, a: 0, o: 5, s: 6, seed: 1 })).toBe(fxHash({ w: 0, a: 0, o: 5, s: 6, seed: 2 }));
  });

  it('values are clamped to whole numbers 0–10', () => {
    expect(normFx({ w: 99, a: -3, o: 4.6, s: NaN, seed: 123456 })).toEqual({ w: 10, a: 0, o: 5, s: 0, seed: 9999 });
  });

  it('each slider drives its own effect, more with every step; zero draws nothing', () => {
    const zero = fxParams();
    expect(zero).toMatchObject({ warp: 0, melt: 0, mark: 0, hue: 0, censor: 0, levels: 0, fit: 1 });
    let last = zero;
    for (let v = 1; v <= 10; v++) {
      const p = fxParams({ w: v, a: v, o: v, s: v, seed: 0 });
      expect(p.warp).toBeGreaterThan(last.warp);
      expect(p.melt).toBeGreaterThan(last.melt);
      expect(p.hue).toBeGreaterThan(last.hue);
      expect(p.censor).toBeGreaterThan(last.censor);
      expect(p.blur).toBeGreaterThan(last.blur);
      expect(p.fit).toBeLessThan(last.fit);
      last = p;
    }
    // Shittier leaves fewer colour levels each step, never fewer than a picture needs.
    expect(fxParams({ ...DEFAULT_FX, s: 1 }).levels).toBeGreaterThan(fxParams({ ...DEFAULT_FX, s: 10 }).levels);
    expect(fxParams({ ...DEFAULT_FX, s: 10 }).levels).toBeGreaterThanOrEqual(3);
    // One slider leaves the others alone.
    expect(fxParams({ ...DEFAULT_FX, o: 7 })).toMatchObject({ warp: 0, melt: 0, levels: 0 });
  });

  it('the dice always land on something visible, in range', () => {
    for (let k = 0; k < 200; k++) {
      const fx = randomFx();
      expect(fx).toEqual(normFx(fx));
      expect(fx.w).toBeGreaterThanOrEqual(2);
    }
  });

  it('More offensive hides caption letters one at a time, always the same ones, and keeps the spaces', () => {
    const lines = CAPTIONS['p1-skuchi'];
    const seed = seedOf('p1-skuchi');
    const letters = lines.join('').replace(/\s/g, '').length;
    const count = (ls: string[]) => ls.join('').split('█').length - 1;
    expect(censorLines(lines, 0, seed)).toEqual(lines);
    expect(count(censorLines(lines, 1, seed))).toBe(letters);
    let last = 0;
    for (let k = 1; k <= 10; k++) {
      const out = censorLines(lines, k / 10, seed);
      expect(out.map((l) => l.length)).toEqual(lines.map((l) => l.length));
      out.forEach((l, i) => Array.from(l).forEach((ch, j) => lines[i][j] === ' ' && expect(ch).toBe(' ')));
      expect(count(out)).toBeGreaterThanOrEqual(last);
      last = count(out);
    }
    expect(censorLines(lines, 0.5, seed)).toEqual(censorLines(lines, 0.5, seed));
  });
});

describe('leaked photo sliders', () => {
  const plain = { w: 0, a: 0, o: 0, s: 0, seed: 0 };
  /** A small test picture: every pixel solid, its colour set by where it is. */
  const picture = (n: number) => {
    const px = new Uint8ClampedArray(n * n * 4);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) px.set([i * 10, j * 10, 100, 255], (j * n + i) * 4);
    }
    return px;
  };

  it('three warps go both ways and are kept whole and in range; nothing set means the photo goes out as it is', () => {
    expect(normPhotoFx({ w: -99, a: 3.6, o: 12, s: -4, seed: 5 })).toEqual({ w: -10, a: 4, o: 10, s: 0, seed: 0 });
    expect(normPhotoFx(null)).toEqual(plain);
    expect(isPlainPhoto(undefined)).toBe(true);
    expect(isPlainPhoto({ ...plain, seed: 44 })).toBe(true);
    expect(isPlainPhoto({ ...plain, o: -1 })).toBe(false);
    expect(photoKey('leak-01', { ...plain, w: -3 })).not.toBe(photoKey('leak-01', { ...plain, w: 3 }));
    expect(photoKey('leak-01', { ...plain, w: -3 })).not.toBe(photoKey('leak-02', { ...plain, w: -3 }));
    for (let k = 0; k < 50; k++) {
      const fx = randomPhotoFx();
      expect(normPhotoFx(fx)).toEqual(fx);
      expect(isPlainPhoto(fx)).toBe(false);
    }
  });

  it('with every slider at 0 no point moves, and the picture comes back as it was', () => {
    for (const [u, v] of [
      [0, 0],
      [0.3, -0.7],
      [-1, 1],
    ]) {
      const [x, y] = unwarp(u, v, plain);
      expect(x).toBeCloseTo(u, 9);
      expect(y).toBeCloseTo(v, 9);
    }
    const src = picture(8);
    expect(Array.from(warpPixels(src, 8, plain))).toEqual(Array.from(src));
  });

  it('fisheye out bulges the middle, fisheye in shrinks it, and neither moves the edge of the circle', () => {
    const out = unwarp(0.5, 0, { ...plain, w: 10 });
    const inn = unwarp(0.5, 0, { ...plain, w: -10 });
    expect(Math.abs(out[0])).toBeLessThan(0.5); // drawn from nearer the middle: magnified
    expect(Math.abs(inn[0])).toBeGreaterThan(0.5); // drawn from further out: shrunk
    for (const w of [-10, -4, 4, 10]) {
      const [x, y] = unwarp(0.999999, 0, { ...plain, w });
      expect(x).toBeCloseTo(1, 4);
      expect(y).toBeCloseTo(0, 6);
      expect(unwarp(0, 0, { ...plain, w })).toEqual([0, 0]);
      // The corners are outside the circle: untouched.
      expect(unwarp(0.9, 0.9, { ...plain, w })).toEqual([0.9, 0.9]);
    }
  });

  it('the blender turns the middle the most and both ways; the skew slants the top one way and the bottom the other', () => {
    const near = unwarp(0.1, 0, { ...plain, o: 10 });
    const far = unwarp(0.9, 0, { ...plain, o: 10 });
    expect(Math.hypot(...near)).toBeCloseTo(0.1, 9); // a turn keeps the distance
    expect(Math.abs(Math.atan2(near[1], near[0]))).toBeGreaterThan(Math.abs(Math.atan2(far[1], far[0])));
    expect(unwarp(0.1, 0, { ...plain, o: -10 })[1]).toBeCloseTo(-near[1], 9);
    const top = unwarp(0, -0.5, { ...plain, a: 10 });
    const bottom = unwarp(0, 0.5, { ...plain, a: 10 });
    expect(top[0]).toBeCloseTo(-bottom[0], 9);
    expect(top[0]).not.toBeCloseTo(0, 2);
    expect(unwarp(0, -0.5, { ...plain, a: -10 })[0]).toBeCloseTo(-top[0], 9);
  });

  it('shittier leaves fewer colours; the grid draws pale lines; a warp can leave clear pixels but never a broken one', () => {
    const src = picture(32);
    const colours = (px: Uint8ClampedArray) => new Set(Array.from({ length: px.length / 4 }, (_, k) => `${px[k * 4]},${px[k * 4 + 1]},${px[k * 4 + 2]}`)).size;
    expect(colours(warpPixels(src, 32, { ...plain, s: 10 }))).toBeLessThan(colours(src) / 4);
    const lined = warpPixels(src, 32, plain, true);
    expect(lined[0]).toBeGreaterThan(src[0]); // the corner sits on two grid lines
    expect(Array.from(lined)).not.toEqual(Array.from(src));
    const bent = warpPixels(src, 32, { w: -10, a: 10, o: 10, s: 0, seed: 0 });
    expect(bent.length).toBe(src.length);
    expect(Array.from(bent).every((x) => Number.isFinite(x))).toBe(true);
    expect(bent.some((x, k) => k % 4 === 3 && x === 0)).toBe(true); // the slant leaves clear corners
    expect(bent.some((x, k) => k % 4 === 3 && x === 255)).toBe(true);
  });
});
