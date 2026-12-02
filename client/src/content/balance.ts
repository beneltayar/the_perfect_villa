import { D, Decimal } from '../engine/decimal';
import type { CostCurveId } from '../engine/types';
import { MINIGAME_COUNT } from './roster';

/** Simulation tick for the live game loop. */
export const TICK_MS = 100;
/** Real-time gaps longer than this count as "offline" (tab hidden, phone locked). */
export const OFFLINE_THRESHOLD_SEC = 3;

/** Fraction of every mini-game income that also becomes Villa Coins. */
export const VILLA_RATE = 0.05;

/** Signing in (cloud saves, friends) multiplies Villa Coin income. */
export const SIGNED_IN_VILLA_MULT = 1.2;

/** Offline progress: 1% for 10 min at the start, up to 100% for 72h (VISION §7). */
export const OFFLINE = {
  baseEff: 0.01,
  baseCapSec: 10 * 60,
  maxEff: 1,
  maxCapSec: 72 * 3600,
};

/**
 * Global upgrade cost: base × growth^level.
 *
 * Power upgrades ("all income ×1.5") feed back into themselves: with N mini games each selling
 * one, every ×growth of income buys N more levels. Keeping that loop below break-even needs
 * growth to rise exponentially with N (a linear rule ran away once the third game opened), so:
 * growth = 1.5^(N·STEEP_K). Utility upgrades (offline) don't feed back and stay gentle.
 */
const STEEP_K = Number((globalThis as { STEEP_K?: number }).STEEP_K ?? 2);
const GROWTH: Record<CostCurveId, number> = {
  steep: 1.5 ** (MINIGAME_COUNT * STEEP_K),
  gentle: 3 + 0.5 * MINIGAME_COUNT,
};

export function globalCost(base: number, level: number, curve: CostCurveId): Decimal {
  return D(base).mul(D(GROWTH[curve]).pow(level));
}

/**
 * Standard cross-game export: a permanent multiplier that grows with the
 * source mini game's lifetime earnings. The exponent shrinks as more mini
 * games exist, so more games add sources rather than power (VISION §8.3).
 */
export const EXPORT_ALPHA = 0.5 / Math.max(1, MINIGAME_COUNT - 1);
export const EXPORT_REF = 1000;

export function standardExport(lifetime: Decimal): number {
  if (lifetime.lte(EXPORT_REF)) return 1;
  return lifetime.div(EXPORT_REF).pow(EXPORT_ALPHA).toNumber();
}

/** Owning this many of one generator doubles its output (per milestone). Shared by all mini games. */
export const MILESTONES = [25, 50, 100, 150, 200, 300, 400, 500, 650, 800, 1000];

export function milestoneMult(owned: number): number {
  let n = 0;
  for (const m of MILESTONES) if (owned >= m) n++;
  return 2 ** n;
}

export const nextMilestone = (owned: number): number | null => MILESTONES.find((m) => m > owned) ?? null;

/** Friend high fives add up (×2 each → +1×), capped so a big group can't stack them forever. */
export const FRIEND_BOOST_CAP = 5;
