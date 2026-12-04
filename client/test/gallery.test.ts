import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import type { Pt } from '../src/minigames/gallery/art';
import { ARTS, artDef } from '../src/minigames/gallery/config';
import { apprenticeLifts, buyFrame, buyUpgrade, frameCount, frameUnits, gild, hang, inspirationRate, isLearned, learn, nextFrame, paintingUnits } from '../src/minigames/gallery/logic';
import { resample, scorePainting, scoreStroke } from '../src/minigames/gallery/trace';

function game(): GameState {
  const s = newGame(0);
  s.unlocked.push('casino', 'battlestation', 'influencer', 'gallery');
  s.tiers.gallery = 2;
  s.lifetime.inspiration = D('1e300');
  s.currencies.inspiration = D('1e300');
  return s;
}

/** A shaky hand: the guide line, nudged sideways by up to `amp` canvas units. */
function wobble(pts: Pt[], amp: number, seed = 1): Pt[] {
  let x = seed;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280) * 2 - 1;
  return resample(pts, 1.5).map(([a, b]) => [a + rnd() * amp, b + rnd() * amp] as Pt);
}

describe('tracing', () => {
  const circle: Pt[] = Array.from({ length: 41 }, (_, i) => [50 + 30 * Math.cos((i / 40) * Math.PI * 2), 50 + 30 * Math.sin((i / 40) * Math.PI * 2)]);

  it('gives 100% for tracing the line exactly, either way round', () => {
    expect(scoreStroke(circle, circle, 9)).toBeCloseTo(1);
    expect(scoreStroke(circle, [...circle].reverse(), 9)).toBeCloseTo(1);
  });

  it('forgives a slightly shaky hand, and charges for straying or stopping early', () => {
    expect(scoreStroke(circle, wobble(circle, 3), 9)).toBeGreaterThan(0.95);
    const half = circle.slice(0, 21);
    expect(scoreStroke(circle, half, 9)).toBeLessThan(0.65);
    const off = circle.map(([a, b]) => [a + 12, b] as Pt);
    expect(scoreStroke(circle, off, 9)).toBeLessThan(0.3);
  });

  it('a decent attempt at every design scores 80% or more', () => {
    for (const a of ARTS) {
      const strokes = a.drawing.strokes.map((st) => st.pts);
      const scores = strokes.map((g, i) => scoreStroke(g, wobble(g, a.tol * 0.55, i + 7), a.tol));
      expect(scorePainting(strokes, scores), a.id).toBeGreaterThanOrEqual(0.8);
    }
  });
});

describe('gallery', () => {
  it('starts with one empty frame and the mochi design', () => {
    const s = newGame(0);
    expect(frameCount(s)).toBe(1);
    expect(s.games.gallery.frames[0].art).toBeNull();
    expect(isLearned(s, 'mochi')).toBe(true);
    expect(inspirationRate(s).eq(0)).toBe(true);
  });

  it('has a drawing for every design, each worth more than the last', () => {
    for (let i = 0; i < ARTS.length; i++) {
      const a = ARTS[i];
      expect(a.drawing.strokes.length, a.id).toBeGreaterThan(2);
      for (const st of a.drawing.strokes) for (const [x, y] of st.pts) expect(x >= 0 && x <= 100 && y >= 0 && y <= 100, a.id).toBe(true);
      if (i > 0) {
        expect(a.value).toBeGreaterThan(ARTS[i - 1].value);
        expect(a.tol).toBeLessThan(ARTS[i - 1].tol);
      }
    }
  });

  it('hangs a painting, earns by quality, and gilds only a filled frame', () => {
    const s = game();
    expect(gild(s, 0, 1)).toBe(false);
    hang(s, 0, 'mochi', 0.5);
    const half = inspirationRate(s);
    hang(s, 0, 'mochi', 0.9);
    expect(inspirationRate(s).div(half).toNumber()).toBeCloseTo(1.8);
    expect(gild(s, 0, 10)).toBe(true);
    expect(s.games.gallery.frames[0].level).toBe(11);
  });

  it('learns designs in order and buys frames by tier', () => {
    const s = game();
    expect(hang(s, 0, 'onigiri', 1)).toBe(false); // not learned yet
    expect(learn(s, 'onigiri')).toBe(true);
    expect(hang(s, 0, 'onigiri', 1)).toBe(true);
    while (nextFrame(s)) expect(buyFrame(s)).toBe(true);
    expect(frameCount(s)).toBe(9);
    s.tiers.gallery = 1;
    expect(learn(s, 'whale')).toBe(false);
  });

  it('the apprentice lifts weaker frames without painting over them, and fills empty ones with variety', () => {
    const s = game();
    learn(s, 'kitty');
    buyFrame(s);
    buyFrame(s);
    hang(s, 0, 'kitty', 0.9);
    hang(s, 1, 'mochi', 1);
    const mochiBefore = frameUnits(s, 1);
    buyUpgrade(s, 'apprentice');
    const f = s.games.gallery.frames;
    // Every frame keeps (or gets) its own picture: no copies of the same painting.
    expect(f.map((x) => x.art)).toEqual(['kitty', 'mochi', 'kitty']);
    expect(f[1].q).toBe(1);
    expect(f[2].q).toBeCloseTo(0.9 * 0.75);
    // ...but the weak mochi frame earns like the apprentice's copy of the kitty.
    const floor = paintingUnits(s, 'kitty', 0.9 * 0.75);
    expect(frameUnits(s, 1)).toBeCloseTo(floor);
    expect(frameUnits(s, 1)).toBeGreaterThan(mochiBefore);
    expect(apprenticeLifts(s, 1)).toBe(true);
    expect(apprenticeLifts(s, 0)).toBe(false);
    expect(artDef(f[0].art!).name).toBe('Neko Face');
    // A new frame gets a design that isn't hanging yet, when there is one.
    hang(s, 0, 'mochi', 0.5);
    hang(s, 2, 'mochi', 0.5);
    buyFrame(s);
    expect(f.map((x) => x.art)).toEqual(['mochi', 'mochi', 'mochi', 'kitty']);
  });

  it('survives a save round trip', () => {
    const s = game();
    hang(s, 0, 'mochi', 0.87);
    const back = deserialize(serialize(s));
    expect(back.games.gallery.frames[0]).toEqual({ art: 'mochi', q: 0.87, level: 1 });
  });
});
