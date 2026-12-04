import { boostLive, boostMult, fireBoost, tickBoost } from '../../engine/boost';
import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { earnNow } from '../../engine/tick';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  CABBAGE_UNIT,
  EAT,
  FARM_UPGRADES,
  GIANT_CHANCE,
  GIANT_EXPECTED,
  GIANT_MULT,
  GRID,
  LAND_COSTS,
  LAND_MAX,
  SPRINKLER_COSTS,
  SPRINKLER_UNLOCK,
  VARIETIES,
  WET_SEC,
  landSize,
  variety,
  type FarmUpgId,
  type Variety,
} from './config';
import { emptyTile, type FarmState, type Tile } from './state';

const farm = (s: GameState): FarmState => s.games.farm;
const upgDef = (id: FarmUpgId) => FARM_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.farm ?? 0;

/** A price written in units (see CABBAGE_UNIT), in Cabbages. */
export const units = (n: number): Decimal => D(CABBAGE_UNIT).mul(n);
const lifetimeUnits = (s: GameState): Decimal => s.lifetime.cabbage.div(CABBAGE_UNIT);

// ---------- the field ----------

export const fieldSize = (s: GameState) => landSize(farm(s).land);

/** Indices of the tiles you own, row by row. */
export function owned(s: GameState): number[] {
  const { w, h } = fieldSize(s);
  const out: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push(y * GRID + x);
  return out;
}

/** The (up to 8) owned tiles around tile i. */
export function around(s: GameState, i: number): number[] {
  const { w, h } = fieldSize(s);
  const x = i % GRID;
  const y = Math.floor(i / GRID);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h) out.push(ny * GRID + nx);
    }
  return out;
}

export interface FieldEval {
  /** Additive bonus (1 = none), product multiplier and speed per tile. */
  add: number[];
  mult: number[];
  speed: number[];
  /** Kept wet by a sprinkler. */
  sprinkled: boolean[];
}

/** Work out every tile's neighbour bonuses. `override` plants a pretend crop (for previews). */
export function evaluate(s: GameState, override?: { i: number; crop: string | null }): FieldEval {
  const f = farm(s);
  const n = GRID * GRID;
  const cropAt = (i: number): string | null => (override && override.i === i ? override.crop : f.tiles[i].spr ? null : f.tiles[i].crop);
  const sprAt = (i: number): boolean => !(override && override.i === i) && f.tiles[i].spr;
  const ev: FieldEval = { add: Array(n).fill(1), mult: Array(n).fill(1), speed: Array(n).fill(1), sprinkled: Array(n).fill(false) };
  for (const i of owned(s)) {
    const nb = around(s, i);
    ev.sprinkled[i] = nb.some(sprAt);
    const me = cropAt(i);
    if (!me) continue;
    const v = variety(me);
    const crops = nb.map(cropAt).filter((c): c is string => !!c);
    const kinds = new Set(crops.filter((c) => c !== me)).size;
    const r = v.rule;
    if (r.kind === 'cozy') ev.add[i] += r.add * crops.filter((c) => c === me).length;
    else if (r.kind === 'curious') ev.add[i] += r.add * kinds;
    else if (r.kind === 'mini') ev.add[i] += r.add * crops.filter((c) => c === 'green').length;
    else if (r.kind === 'crowd') ev.add[i] += r.add * crops.length;
    else if (r.kind === 'fractal') ev.mult[i] *= r.mult ** kinds;
    for (const c of crops) {
      const g = variety(c).rule;
      if (g.kind === 'friendly' && c !== me) ev.add[i] += g.add;
      else if (g.kind === 'superfood' && c !== me) ev.add[i] += g.add;
      else if (g.kind === 'tall') ev.speed[i] += g.add;
      else if (g.kind === 'royal' && c !== me) ev.mult[i] *= g.mult;
    }
  }
  return ev;
}

/** Everything a crop's bonuses get multiplied by inside the farm (Eli, compost, hoe). */
export function farmMult(s: GameState): number {
  const u = farm(s).upg;
  return eliMult(farm(s).eli) * 1.5 ** u.fert * 2 ** u.hoe;
}

export const sunMult = (s: GameState): number => 1 + 0.2 * farm(s).upg.sun;

/** Neighbour bonus × speed of a crop: how much better it does than on its own. */
export const boostOf = (ev: FieldEval, i: number): number => ev.add[i] * ev.mult[i] * ev.speed[i];

/** Growth per second of tile i (when wet). */
export function growRate(s: GameState, i: number, ev = evaluate(s)): number {
  const c = farm(s).tiles[i].crop;
  return c ? (ev.speed[i] * sunMult(s)) / variety(c).grow : 0;
}

/** Cabbages from one harvest of tile i (before giants). */
export function harvestYield(s: GameState, i: number, ev = evaluate(s)): Decimal {
  const c = farm(s).tiles[i].crop;
  if (!c) return D(0);
  const v = variety(c);
  return D(v.value * v.grow * ev.add[i] * ev.mult[i] * farmMult(s)).mul(incomeMult(s, 'farm'));
}

/** Tile i's output per second at normal speed, before farm-wide and outside multipliers. */
export function tileUnits(s: GameState, i: number, ev: FieldEval): number {
  const t = farm(s).tiles[i];
  if (!t.crop || t.spr) return 0;
  return variety(t.crop).value * ev.add[i] * ev.mult[i] * ev.speed[i];
}

export function fieldUnits(s: GameState, ev = evaluate(s)): number {
  return owned(s).reduce((a, i) => a + tileUnits(s, i, ev), 0);
}

const rateOf = (s: GameState, u: number): Decimal => D(u * sunMult(s) * farmMult(s) * GIANT_EXPECTED).mul(incomeMult(s, 'farm'));

/** Cabbages per second tile i makes when kept wet and harvested on time (giants averaged in). */
export const tileRate = (s: GameState, i: number, ev = evaluate(s)): Decimal => rateOf(s, tileUnits(s, i, ev));

/** What the whole field makes per second when tended perfectly. */
export const fieldRate = (s: GameState, ev = evaluate(s)): Decimal => rateOf(s, fieldUnits(s, ev));

/** How much planting `crop` on tile i would change the field's output (1 = no change). */
export function plantGain(s: GameState, i: number, crop: string, base = fieldUnits(s)): number {
  const t = farm(s).tiles[i];
  const old = t.crop;
  t.crop = crop;
  const after = fieldUnits(s);
  t.crop = old;
  return base > 0 ? after / base : Infinity;
}

export const isWet = (s: GameState, i: number, ev = evaluate(s)): boolean => farm(s).tiles[i].wet > 0 || ev.sprinkled[i] || raining(s);

/** Cabbage Rain: Eli does a rain dance; every tile is watered and crops grow twice as fast. */
export const raining = (s: GameState): boolean => boostLive(farm(s).rain);
export const cabbageRain = (s: GameState): boolean => fireBoost(farm(s).rain);
export const isRipe = (t: Tile): boolean => !!t.crop && t.g >= 1;

// ---------- tile actions ----------

export function plant(s: GameState, i: number, crop: string): boolean {
  const t = farm(s).tiles[i];
  if (!owned(s).includes(i) || t.crop || t.spr || !isLearned(s, crop)) return false;
  t.crop = crop;
  t.g = 0;
  return true;
}

export function water(s: GameState, i: number): boolean {
  const t = farm(s).tiles[i];
  if (!owned(s).includes(i) || t.spr || t.wet > WET_SEC - 1) return false;
  t.wet = WET_SEC;
  return true;
}

export interface Harvest {
  i: number;
  amount: Decimal;
  giant: boolean;
  crop: string;
}

type HarvestListener = (h: Harvest) => void;
const listeners = new Set<HarvestListener>();
/** The view listens for harvests to pop numbers over the field. */
export function onHarvest(fn: HarvestListener): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Pick a ripe cabbage by hand. */
export function harvest(s: GameState, i: number, roll = Math.random()): Harvest | null {
  const t = farm(s).tiles[i];
  if (!isRipe(t)) return null;
  const giant = roll < GIANT_CHANCE;
  const amount = harvestYield(s, i).mul(giant ? GIANT_MULT : 1);
  const crop = t.crop!;
  earnNow(s, 'cabbage', amount);
  collect(s, t, 1, giant);
  return { i, amount, giant, crop };
}

function collect(s: GameState, t: Tile, n: number, giant: boolean): void {
  const f = farm(s);
  f.harvests += n;
  if (giant) f.giants++;
  if (f.upg.drill) t.g = Math.max(0, t.g - n);
  else {
    t.crop = null;
    t.g = 0;
  }
}

/** Pull up a crop or a sprinkler (it goes back to the shed). */
export function dig(s: GameState, i: number): boolean {
  const t = farm(s).tiles[i];
  if (!t.crop && !t.spr) return false;
  t.crop = null;
  t.spr = false;
  t.g = 0;
  return true;
}

export const sprinklersPlaced = (s: GameState): number => farm(s).tiles.filter((t) => t.spr).length;
export const sprinklersFree = (s: GameState): number => farm(s).sprinklers - sprinklersPlaced(s);

export function placeSprinkler(s: GameState, i: number): boolean {
  const t = farm(s).tiles[i];
  if (!owned(s).includes(i) || t.spr || sprinklersFree(s) < 1) return false;
  Object.assign(t, emptyTile(), { spr: true });
  return true;
}

export type Tool = { kind: 'seed'; crop: string } | { kind: 'sprinkler' } | { kind: 'dig' };
export type TapResult = { kind: 'plant' | 'water' | 'sprinkler' | 'dig' } | { kind: 'harvest'; h: Harvest } | null;

/** One tap (or one tile of a swipe): harvest if ripe, plant if bare, water if thirsty. */
export function tap(s: GameState, i: number, tool: Tool): TapResult {
  const t = farm(s).tiles[i];
  if (tool.kind === 'dig') return dig(s, i) ? { kind: 'dig' } : null;
  if (tool.kind === 'sprinkler') return !t.crop && placeSprinkler(s, i) ? { kind: 'sprinkler' } : null;
  if (t.spr) return null;
  if (isRipe(t)) {
    const h = harvest(s, i);
    return h ? { kind: 'harvest', h } : null;
  }
  if (!t.crop) return plant(s, i, tool.crop) ? { kind: 'plant' } : null;
  if (!isWet(s, i)) return water(s, i) ? { kind: 'water' } : null;
  return null;
}

// ---------- seeds ----------

export const isLearned = (s: GameState, id: string): boolean => farm(s).learned.includes(id);

export function isAvailable(s: GameState, v: Variety): boolean {
  return tierOf(s) >= v.tier && lifetimeUnits(s).gte(v.unlock);
}

/** The next variety Eli will get seeds for (for the teaser). */
export function nextVariety(s: GameState): Variety | null {
  return VARIETIES.find((v) => !isAvailable(s, v) && tierOf(s) >= v.tier) ?? null;
}

export const learnCost = (v: Variety): Decimal => units(v.cost);

export function learn(s: GameState, id: string): boolean {
  const v = variety(id);
  if (isLearned(s, id) || !isAvailable(s, v)) return false;
  if (!spend(s, 'cabbage', learnCost(v))) return false;
  farm(s).learned.push(id);
  return true;
}

/** The most valuable variety you know. */
export const bestKnown = (s: GameState): Variety => farm(s).learned.map(variety).reduce((a, b) => (b.value > a.value ? b : a));

// ---------- land and sprinklers ----------

export function nextLand(s: GameState): { cost: Decimal; tier: number } | null {
  const lv = farm(s).land;
  if (lv >= LAND_MAX[2]) return null;
  return { cost: units(LAND_COSTS[lv]), tier: lv >= LAND_MAX[1] ? 2 : 1 };
}

export function buyLand(s: GameState): boolean {
  const next = nextLand(s);
  if (!next || tierOf(s) < next.tier) return false;
  if (!spend(s, 'cabbage', next.cost)) return false;
  farm(s).land++;
  return true;
}

export const sprinklersUnlocked = (s: GameState): boolean => farm(s).sprinklers > 0 || lifetimeUnits(s).gte(SPRINKLER_UNLOCK);

/** The next sprinkler for sale, or null. Beyond 8 they need tier 2. */
export function nextSprinkler(s: GameState): { cost: Decimal; tier: number } | null {
  const n = farm(s).sprinklers;
  if (n >= SPRINKLER_COSTS.length) return null;
  return { cost: units(SPRINKLER_COSTS[n]), tier: n >= 8 ? 2 : 1 };
}

export function buySprinkler(s: GameState): boolean {
  const next = nextSprinkler(s);
  if (!next || !sprinklersUnlocked(s) || tierOf(s) < next.tier) return false;
  if (!spend(s, 'cabbage', next.cost)) return false;
  farm(s).sprinklers++;
  return true;
}

// ---------- Eli ----------

/** Eli's appetite boosts every crop: +10% per cabbage he's eaten, doubling at milestones. */
export const eliMult = (level: number): number => (1 + EAT.per * level) * milestoneMult(level);

export function eatCost(s: GameState, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(EAT.base), EAT.growth, farm(s).eli);
}

export function affordableEat(s: GameState): number {
  return Decimal.affordGeometricSeries(s.currencies.cabbage, units(EAT.base), EAT.growth, farm(s).eli).toNumber();
}

export function eatCount(s: GameState): number {
  const a = farm(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableEat(s)) : a;
}

export function feedEli(s: GameState, n = eatCount(s)): boolean {
  if (n < 1 || !spend(s, 'cabbage', eatCost(s, n))) return false;
  farm(s).eli += n;
  return true;
}

// ---------- shed upgrades ----------

export const upgradeCost = (id: FarmUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export const upgradeShown = (s: GameState, id: FarmUpgId): boolean => {
  const u = upgDef(id);
  return tierOf(s) >= u.tier && (farm(s).upg[id] > 0 || lifetimeUnits(s).gte(u.unlock));
};

export function buyUpgrade(s: GameState, id: FarmUpgId): boolean {
  const u = upgDef(id);
  const level = farm(s).upg[id];
  if (level >= u.max || !upgradeShown(s, id)) return false;
  if (!spend(s, 'cabbage', upgradeCost(id, level))) return false;
  farm(s).upg[id] = level + 1;
  return true;
}

// ---------- tick ----------

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const f = farm(s);
  const ev = evaluate(s);
  const rain = raining(s);
  for (const i of owned(s)) {
    const t = f.tiles[i];
    if (t.crop && !t.spr && t.g < 1) {
      const wetSec = ev.sprinkled[i] || rain ? dt : Math.min(dt, t.wet);
      t.g += wetSec * growRate(s, i, ev) * boostMult(f.rain);
    }
    t.wet = Math.max(0, t.wet - dt);
    if (!t.crop || t.g < 1) continue;
    if (!f.upg.basket) {
      t.g = 1;
      continue;
    }
    const n = f.upg.drill ? Math.floor(t.g) : 1;
    const giant = n === 1 && !ctx.offline && Math.random() < GIANT_CHANCE;
    const amount = harvestYield(s, i, ev).mul(n === 1 && !ctx.offline ? (giant ? GIANT_MULT : 1) : n * GIANT_EXPECTED);
    const crop = t.crop;
    ctx.earn('cabbage', amount);
    collect(s, t, n, giant);
    if (!ctx.offline) listeners.forEach((l) => l({ i, amount, giant, crop }));
  }
  tickBoost(f.rain, dt);
}

/** Export power: everyone in the villa eats better. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const farmModule: MinigameModule = {
  id: 'farm',
  tick,
  exports: (s) => exportToOthers('farm', exportMult(s)),
};
