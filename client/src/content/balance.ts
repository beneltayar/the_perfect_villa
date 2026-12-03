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
 * Global upgrade cost: base × (g0 + γ·N)^level, where N = number of mini games in the roster
 * (fixed, so opening a new game never re-prices the old ones).
 */
const CURVES: Record<CostCurveId, { g0: number; gamma: number }> = {
  steep: { g0: 6, gamma: 1 }, // power upgrades
  gentle: { g0: 3, gamma: 0.5 }, // utility upgrades (offline, etc.)
};
const GROWTH = (curve: CostCurveId): number => CURVES[curve].g0 + CURVES[curve].gamma * MINIGAME_COUNT;

export function globalCost(base: number, level: number, curve: CostCurveId): Decimal {
  return D(base).mul(D(GROWTH(curve)).pow(level));
}

/**
 * Standard cross-game export: a permanent multiplier that grows with the
 * source mini game's lifetime earnings. The exponent shrinks as more mini
 * games exist, so more games add sources rather than power (VISION §8.3).
 *
 * Exports and "all income ×1.5" globals both feed income back into itself. The total export
 * exponent (0.25) is what keeps that loop from running away with three games open; at 0.35+
 * the simulator's villa stages collapse into minutes.
 */
export const EXPORT_ALPHA = 0.25 / Math.max(1, MINIGAME_COUNT - 1);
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
