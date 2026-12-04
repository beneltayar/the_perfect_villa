import type { Decimal } from './decimal';
import type { CurrencyId, MinigameId } from '../content/roster';
import type { GameState } from './state';

export type CostCurveId = 'steep' | 'gentle';

export type GlobalEffect =
  | { kind: 'incomeAll'; mult: number }
  | { kind: 'offlineEff'; add: number }
  | { kind: 'offlineCap'; addSec: number }
  | { kind: 'villaRate'; mult: number };

/** A global upgrade: sold inside a mini game, paid in its currency, affects the whole game. */
export interface GlobalUpgradeDef {
  id: string;
  game: MinigameId;
  name: string;
  icon: string;
  desc: string;
  currency: CurrencyId;
  base: number;
  curve: CostCurveId;
  maxLevel?: number;
  /** Mini-game tier required before it shows up. */
  tier: number;
  effect: GlobalEffect;
}

export interface TickCtx {
  offline: boolean;
  /** Add income. Applies offline efficiency and Villa Coin conversion. */
  earn(cur: CurrencyId, amount: Decimal): void;
}

export interface MinigameModule {
  id: MinigameId;
  tick(state: GameState, ctx: TickCtx, dt: number): void;
  /** Permanent multipliers this mini game grants to others (VISION §6). */
  exports?(state: GameState): Partial<Record<MinigameId, number>>;
  /**
   * A deal with one particular game, bought inside this one (Tal's office supplies for Daniella
   * Corp pay Daniella's firm too). Unlike exports, deals don't count toward the strongest-8 limit.
   */
  deals?(state: GameState): Partial<Record<MinigameId, number>>;
}
