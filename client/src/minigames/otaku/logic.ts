import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { standardExport } from '../../content/balance';
import { CATS, HYPE, MILESTONES, PARTTIMER_DELAY, UPGRADES, type CatDef, type CatId, type UpgId } from './config';

const catDef = (id: CatId): CatDef => CATS.find((c) => c.id === id)!;
const upgDef = (id: UpgId) => UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.otaku ?? 1;

// ---------- derived values ----------

export function milestoneMult(owned: number): number {
  let n = 0;
  for (const m of MILESTONES) if (owned >= m) n++;
  return 2 ** n;
}

export const nextMilestone = (owned: number): number | null => MILESTONES.find((m) => m > owned) ?? null;

export function isHyped(s: GameState, id: CatId): boolean {
  const h = s.games.otaku.hype;
  return tierOf(s) >= 2 && h.phase === 'active' && h.cat === id;
}

export const hypeRateMult = (s: GameState): number => HYPE.rateMult + s.games.otaku.upg.forecast;

export function capacity(s: GameState, id: CatId): number {
  const o = s.games.otaku;
  return catDef(id).stock * o.shelves[id].owned * 1.5 ** o.upg.shelves;
}

/** Items per second, ignoring stock. */
export function saleRate(s: GameState, id: CatId, withHype = true): number {
  const o = s.games.otaku;
  let r = catDef(id).rate * o.shelves[id].owned * 1.25 ** o.upg.register;
  if (withHype && isHyped(s, id)) r *= hypeRateMult(s);
  return r;
}

/** Sakura per item, before outside multipliers. */
export function unitPrice(s: GameState, id: CatId, withHype = true): number {
  const o = s.games.otaku;
  let p = catDef(id).price * 1.5 ** o.upg.tags * milestoneMult(o.shelves[id].owned);
  if (withHype && isHyped(s, id)) p *= HYPE.priceMult;
  return p;
}

/** Sakura/sec while the shelf has stock. */
export function revenuePerSec(s: GameState, id: CatId, withHype = true): Decimal {
  return D(saleRate(s, id, withHype) * unitPrice(s, id, withHype)).mul(incomeMult(s, 'otaku'));
}

export const restockDelay = (s: GameState): number =>
  PARTTIMER_DELAY[Math.min(s.games.otaku.upg.parttimer, PARTTIMER_DELAY.length - 1)];

// ---------- shelves ----------

export function isCatAvailable(s: GameState, id: CatId): boolean {
  const i = CATS.findIndex((c) => c.id === id);
  return i === 0 || s.games.otaku.shelves[CATS[i - 1].id].owned > 0;
}

export function affordableShelves(s: GameState, id: CatId): number {
  const def = catDef(id);
  return Decimal.affordGeometricSeries(s.currencies.sakura, def.baseCost, def.growth, s.games.otaku.shelves[id].owned).toNumber();
}

/** How many shelves the current buy-amount setting would buy (at least 1, for pricing). */
export function buyCount(s: GameState, id: CatId): number {
  const a = s.games.otaku.buyAmt;
  return a === 'max' ? Math.max(1, affordableShelves(s, id)) : a;
}

export function shelfCost(s: GameState, id: CatId, n: number): Decimal {
  const def = catDef(id);
  return Decimal.sumGeometricSeries(n, def.baseCost, def.growth, s.games.otaku.shelves[id].owned);
}

export function buyShelf(s: GameState, id: CatId, n = buyCount(s, id)): boolean {
  if (!isCatAvailable(s, id) || n < 1) return false;
  if (!spend(s, 'sakura', shelfCost(s, id, n))) return false;
  s.games.otaku.shelves[id].owned += n;
  return true;
}

export function restock(s: GameState, id: CatId): void {
  const sh = s.games.otaku.shelves[id];
  if (sh.owned === 0) return;
  sh.stock = Math.max(sh.stock, capacity(s, id));
  sh.timer = 0;
}

// ---------- upgrades ----------

export const upgradeCost = (id: UpgId, level: number): Decimal => {
  const u = upgDef(id);
  return D(u.base).mul(D(u.growth).pow(level));
};

export function buyUpgrade(s: GameState, id: UpgId): boolean {
  const u = upgDef(id);
  const level = s.games.otaku.upg[id];
  if (level >= u.max || tierOf(s) < u.tier) return false;
  if (!spend(s, 'sakura', upgradeCost(id, level))) return false;
  s.games.otaku.upg[id] = level + 1;
  return true;
}

// ---------- hype season (tier 2) ----------

export function preorderCost(s: GameState): Decimal {
  return revenuePerSec(s, s.games.otaku.hype.cat, false).mul(HYPE.preorderCostSec);
}

export function canPreorder(s: GameState): boolean {
  const h = s.games.otaku.hype;
  return tierOf(s) >= 2 && h.phase !== 'calm' && !h.preordered && s.games.otaku.shelves[h.cat].owned > 0;
}

export function preorder(s: GameState): boolean {
  if (!canPreorder(s)) return false;
  const h = s.games.otaku.hype;
  if (!spend(s, 'sakura', preorderCost(s))) return false;
  const sh = s.games.otaku.shelves[h.cat];
  sh.stock = Math.max(sh.stock, capacity(s, h.cat) * HYPE.preorderCapMult);
  sh.timer = 0;
  h.preordered = true;
  return true;
}

function tickHype(s: GameState, dt: number): void {
  const h = s.games.otaku.hype;
  h.t -= dt;
  if (h.t > 0) return;
  if (h.phase === 'calm') {
    const owned = CATS.filter((c) => s.games.otaku.shelves[c.id].owned > 0);
    h.cat = owned[Math.floor(Math.random() * owned.length)].id;
    h.preordered = false;
    h.phase = 'announce';
    h.t = HYPE.announceSec;
  } else if (h.phase === 'announce') {
    h.phase = 'active';
    h.t = HYPE.activeSec;
  } else {
    h.phase = 'calm';
    h.t = HYPE.calmMin + Math.random() * (HYPE.calmMax - HYPE.calmMin);
  }
}

// ---------- tick ----------

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const o = s.games.otaku;
  if (!ctx.offline && tierOf(s) >= 2) tickHype(s, dt);

  const delay = restockDelay(s);
  let earned = 0;
  for (const def of CATS) {
    const sh = o.shelves[def.id];
    if (sh.owned === 0) continue;

    let active = dt;
    if (sh.stock > 0) {
      sh.timer = 0;
    } else if (Number.isFinite(delay)) {
      // Part-timer: an empty shelf is refilled after `delay` seconds.
      sh.timer += dt;
      if (sh.timer < delay) continue;
      active = Math.min(dt, sh.timer - delay);
      sh.stock = capacity(s, def.id);
      sh.timer = 0;
    } else {
      continue;
    }

    const sold = Math.min(sh.stock, saleRate(s, def.id) * active);
    sh.stock -= sold;
    if (sh.stock < 1e-9) sh.stock = 0;
    o.totalSold += sold;
    earned += sold * unitPrice(s, def.id);
  }
  if (earned > 0) ctx.earn('sakura', D(earned).mul(incomeMult(s, 'otaku')));
}

export const otakuModule: MinigameModule = {
  id: 'otaku',
  tick,
  // Fans spend at the casino; fan art inspires the gallery (VISION §6).
  exports: (s) => {
    const m = standardExport(s.lifetime.sakura);
    return { casino: m, gallery: m };
  },
};
