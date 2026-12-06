import { D, Decimal } from '../engine/decimal';
import type { CostCurveId } from '../engine/types';
import { ROSTER, type MinigameId } from './roster';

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
 * Global upgrade cost: base × growth^level. Fixed numbers, so neither opening a mini game nor
 * adding one to the roster ever re-prices upgrades a player is already climbing.
 */
const GROWTH: Record<CostCurveId, number> = {
  steep: 10, // power upgrades
  gentle: 5, // utility upgrades (offline, etc.)
};

export function globalCost(base: number, level: number, curve: CostCurveId): Decimal {
  return D(base).mul(D(GROWTH[curve]).pow(level));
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
export const EXPORT_ALPHA = 0.25 / 3;

/**
 * A game takes outside boosts from at most this many other games: the strongest ones. Each open
 * game adds a source, so without a limit the outside boosts would grow faster with every new
 * building. Eight is what nine open games already give, so nothing changes up to Ido's Party
 * Empire; from the tenth game on, a new game only counts once its export beats the weakest of the
 * eight. Opening a game can never lower anyone's boosts, and the total can't run away.
 */
export const MAX_IMPORT_SOURCES = 8;
export const EXPORT_REF = 1000;

/** The same export multiplier for every other mini game. */
export function exportToOthers(self: MinigameId, m: number): Partial<Record<MinigameId, number>> {
  const out: Partial<Record<MinigameId, number>> = {};
  for (const g of ROSTER) if (g.id !== self) out[g.id] = m;
  return out;
}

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

/**
 * Signed-in players earn ×3 in every game, offline time included: just for being with the group.
 * It's the pace the launch-week group had with friend boosts at their old ×3 cap, and the game is
 * balanced for it.
 */
export const SIGNED_IN_PACE = 3;

/**
 * Social boosts multiply Villa Coins only. They add up instead of multiplying: a high five is
 * +100%, a friend's villa stage +25%. The total is capped so a busy group can't stack them forever.
 */
export const BOOST_CAP = 2;

/** How a boost reads in the UI: ×1.25 → "+25%". */
export const boostText = (mult: number): string => `+${Math.round((mult - 1) * 100)}%`;
