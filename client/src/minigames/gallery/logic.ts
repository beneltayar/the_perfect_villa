import { boostMult, fireBoost, tickBoost } from '../../engine/boost';
import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import { AMIT_UPGRADES, APPRENTICE_Q, ARTS, FRAME_COSTS, GILD_GROWTH, INSPIRATION_UNIT, MASTER_Q, START_FRAMES, artDef, type ArtDef, type GalUpgId } from './config';
import type { GalleryState } from './state';

const gal = (s: GameState): GalleryState => s.games.gallery;
const upgDef = (id: GalUpgId) => AMIT_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.gallery ?? 0;

/** A price written in units (see INSPIRATION_UNIT), in Inspiration. */
export const units = (n: number): Decimal => D(INSPIRATION_UNIT).mul(n);

// ---------- designs ----------

export const isLearned = (s: GameState, id: string): boolean => gal(s).learned.includes(id);

export function isAvailable(s: GameState, a: ArtDef): boolean {
  return tierOf(s) >= a.tier && s.lifetime.inspiration.gte(units(a.unlock));
}

/** The next design Amit will be able to teach (for the teaser). */
export function nextArt(s: GameState): ArtDef | null {
  return ARTS.find((a) => !isAvailable(s, a) && tierOf(s) >= a.tier) ?? null;
}

export const learnCost = (a: ArtDef): Decimal => units(a.cost);

export function learn(s: GameState, id: string): boolean {
  const a = artDef(id);
  if (isLearned(s, id) || !isAvailable(s, a)) return false;
  if (!spend(s, 'inspiration', learnCost(a))) return false;
  gal(s).learned.push(id);
  return true;
}

/** The most valuable design you know. */
export const bestLearned = (s: GameState): ArtDef =>
  gal(s).learned.map(artDef).reduce((a, b) => (b.value > a.value ? b : a));

/** How far from the line still earns credit, with Steady Hand. */
export const tolerance = (s: GameState, a: ArtDef): number => a.tol * (1 + 0.1 * gal(s).upg.steady);

// ---------- frames ----------

export const frameCount = (s: GameState): number => gal(s).frames.length;

/** The next frame for sale, or null. */
export function nextFrame(s: GameState): { cost: Decimal; tier: number } | null {
  const next = FRAME_COSTS[frameCount(s) - START_FRAMES];
  if (!next) return null;
  return { cost: units(next.cost), tier: next.tier };
}

export function buyFrame(s: GameState): boolean {
  const next = nextFrame(s);
  if (!next || tierOf(s) < next.tier) return false;
  if (!spend(s, 'inspiration', next.cost)) return false;
  gal(s).frames.push({ art: null, q: 0, level: 1 });
  apprentice(s);
  return true;
}

/**
 * Gilding is priced by the painting the frame earns as: the finer the art, the dearer the gold.
 * A frame the Apprentice lifts is priced like the painting it is lifted to.
 */
function gildBase(s: GameState, i: number): Decimal {
  const lift = apprenticeLifts(s, i) ? apprenticeBest(s) : null;
  return units(artDef(lift?.art ?? gal(s).frames[i].art ?? ARTS[0].id).gild);
}

export function gildCost(s: GameState, i: number, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, gildBase(s, i), GILD_GROWTH, gal(s).frames[i].level - 1);
}

export function affordableGild(s: GameState, i: number): number {
  return Decimal.affordGeometricSeries(s.currencies.inspiration, gildBase(s, i), GILD_GROWTH, gal(s).frames[i].level - 1).toNumber();
}

export function buyCount(s: GameState, i: number): number {
  const a = gal(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableGild(s, i)) : a;
}

export function gild(s: GameState, i: number, n = buyCount(s, i)): boolean {
  const f = gal(s).frames[i];
  if (!f?.art || n < 1) return false;
  if (!spend(s, 'inspiration', gildCost(s, i, n))) return false;
  f.level += n;
  return true;
}

// ---------- paintings ----------

export const masterMult = (s: GameState, q: number): number => (q >= MASTER_Q ? 1 + 0.5 * gal(s).upg.master : 1);
export const lightsMult = (s: GameState): number => 1.5 ** gal(s).upg.lights * 2 ** gal(s).upg.fame;

/** What a painting would earn per gilding level, before outside boosts. */
export const paintingUnits = (s: GameState, artId: string, q: number): number => artDef(artId).value * q * masterMult(s, q);

/** One frame's income in units/s, before outside boosts. */
export function frameUnits(s: GameState, i: number): number {
  const f = gal(s).frames[i];
  if (!f.art) return 0;
  const own = paintingUnits(s, f.art, f.q);
  return Math.max(own, apprenticeBest(s)?.u ?? 0) * f.level * milestoneMult(f.level);
}

/** Inspiration/s from one frame. */
export function frameRate(s: GameState, i: number, mult = incomeMult(s, 'gallery')): Decimal {
  return D(frameUnits(s, i) * lightsMult(s) * openingMult(s)).mul(mult);
}

/** Opening Night: Amit throws a party in the gallery and the critics pay double for a while. */
export const openingMult = (s: GameState): number => boostMult(gal(s).opening);
export const openingNight = (s: GameState): boolean => fireBoost(gal(s).opening);

export function inspirationRate(s: GameState): Decimal {
  const mult = incomeMult(s, 'gallery');
  return gal(s).frames.reduce((a, _, i) => a.add(frameRate(s, i, mult)), D(0));
}

/** Hang a finished painting in a frame (replacing what was there). */
export function hang(s: GameState, frame: number, artId: string, q: number): boolean {
  const f = gal(s).frames[frame];
  if (!f || !isLearned(s, artId)) return false;
  q = Math.max(0, Math.min(1, q));
  f.art = artId;
  f.q = q;
  gal(s).best[artId] = Math.max(gal(s).best[artId] ?? 0, q);
  apprentice(s);
  return true;
}

/** What the Apprentice's copy of your best painting would earn, per gilding level (null without him). */
export function apprenticeBest(s: GameState): { art: string; u: number } | null {
  const g = gal(s);
  if (!g.upg.apprentice) return null;
  let best: { art: string; u: number } | null = null;
  for (const [art, q] of Object.entries(g.best)) {
    const u = paintingUnits(s, art, q * APPRENTICE_Q);
    if (!best || u > best.u) best = { art, u };
  }
  return best;
}

/** The Apprentice is touching this frame up: it earns like his copy of your best painting. */
export function apprenticeLifts(s: GameState, i: number): boolean {
  const f = gal(s).frames[i];
  const best = apprenticeBest(s);
  return !!best && !!f?.art && paintingUnits(s, f.art, f.q) < best.u;
}

/**
 * The Apprentice never paints over your work: weaker frames keep their painting and simply earn
 * as if they held his copy of your best one. Empty frames get a painting of his own, picked to
 * vary the wall (a design that isn't hanging yet, if there is one).
 */
export function apprentice(s: GameState): void {
  const g = gal(s);
  if (!g.upg.apprentice || !apprenticeBest(s)) return;
  for (const f of g.frames) {
    if (f.art) continue;
    const shown = new Set(g.frames.map((x) => x.art));
    // Only designs you've painted: he copies, he doesn't invent.
    const byValue = Object.keys(g.best).sort((a, b) => artDef(b).value - artDef(a).value);
    const art = byValue.find((a) => !shown.has(a)) ?? byValue[0];
    f.art = art;
    f.q = g.best[art] * APPRENTICE_Q;
  }
}

// ---------- Amit ----------

export const upgradeCost = (id: GalUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export function buyUpgrade(s: GameState, id: GalUpgId): boolean {
  const u = upgDef(id);
  const level = gal(s).upg[id];
  if (level >= u.max || tierOf(s) < u.tier) return false;
  if (!spend(s, 'inspiration', upgradeCost(id, level))) return false;
  gal(s).upg[id] = level + 1;
  apprentice(s);
  return true;
}

// ---------- tick ----------

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const income = inspirationRate(s).mul(dt);
  if (income.gt(0)) ctx.earn('inspiration', income);
  tickBoost(gal(s).opening, dt);
}

/** Export power: a famous gallery puts everyone's business on the map. */
export const exportMult = (s: GameState): number => standardExport(s.lifetime.inspiration.div(INSPIRATION_UNIT));

export const galleryModule: MinigameModule = {
  id: 'gallery',
  tick,
  exports: (s) => exportToOthers('gallery', exportMult(s)),
};
