import type { Decimal } from './decimal';
import type { MinigameId } from '../content/roster';
import { ALL_GLOBALS } from '../content/globals';
import { globalCost } from '../content/balance';
import type { GlobalUpgradeDef } from './types';
import type { GameState } from './state';
import { spend } from './wallet';

export const globalLevel = (s: GameState, id: string): number => s.globals[id] ?? 0;

export function globalCostOf(def: GlobalUpgradeDef, level: number): Decimal {
  return globalCost(def.base, level, def.curve);
}

/** Highest level allowed right now (undefined = no cap). */
export function maxLevelOf(s: GameState, def: GlobalUpgradeDef): number | undefined {
  if (def.maxLevel === undefined) return undefined;
  return def.maxLevel + (def.maxLevelPerStage ?? 0) * s.hubLevel;
}

export function isMaxed(s: GameState, def: GlobalUpgradeDef): boolean {
  const max = maxLevelOf(s, def);
  return max !== undefined && globalLevel(s, def.id) >= max;
}

export function globalsFor(s: GameState, game: MinigameId): GlobalUpgradeDef[] {
  return ALL_GLOBALS.filter((g) => g.game === game && (s.tiers[game] ?? 0) >= g.tier);
}

export function buyGlobal(s: GameState, id: string): boolean {
  const def = ALL_GLOBALS.find((g) => g.id === id);
  if (!def || isMaxed(s, def)) return false;
  if ((s.tiers[def.game] ?? 0) < def.tier) return false;
  const level = globalLevel(s, id);
  if (!spend(s, def.currency, globalCostOf(def, level))) return false;
  s.globals[id] = level + 1;
  return true;
}
