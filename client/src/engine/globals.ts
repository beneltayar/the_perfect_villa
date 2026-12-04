import type { Decimal } from './decimal';
import type { MinigameId } from '../content/roster';
import { allGlobals } from '../content/globals';
import { globalCost } from '../content/balance';
import type { GlobalUpgradeDef } from './types';
import type { GameState } from './state';
import { spend } from './wallet';

export const globalLevel = (s: GameState, id: string): number => s.globals[id] ?? 0;

export function globalCostOf(def: GlobalUpgradeDef, level: number): Decimal {
  return globalCost(def.base, level, def.curve);
}

export function isMaxed(s: GameState, def: GlobalUpgradeDef): boolean {
  return def.maxLevel !== undefined && globalLevel(s, def.id) >= def.maxLevel;
}

export function globalsFor(s: GameState, game: MinigameId): GlobalUpgradeDef[] {
  return allGlobals().filter((g) => g.game === game && (s.tiers[game] ?? 0) >= g.tier);
}

export function buyGlobal(s: GameState, id: string): boolean {
  const def = allGlobals().find((g) => g.id === id);
  if (!def || isMaxed(s, def)) return false;
  if ((s.tiers[def.game] ?? 0) < def.tier) return false;
  const level = globalLevel(s, id);
  if (!spend(s, def.currency, globalCostOf(def, level))) return false;
  s.globals[id] = level + 1;
  return true;
}
