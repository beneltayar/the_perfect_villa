import type { ChaosUpgId } from './config';

export interface ChaosState {
  /** Items in the fridge, by id (by id, not a count, so a new item never re-prices a save). */
  owned: Record<string, 1>;
  /** The item being looked for (paid for, not in the fridge yet), or null. */
  draft: string | null;
  /** What is left on each item's shelf, in seconds of eating at Idan's first speed. */
  food: Record<string, number>;
  /** Seconds until Tiv Taam delivers to an empty shelf (0 or missing: nothing on its way). */
  wait: Record<string, number>;
  /** Bulking Season, Tiv Taam Weekly Order, the arena (indices into their ladders). */
  bulk: number;
  tiv: number;
  arena: number;
  /** Once every arena is bought, the one on show (a tap on the backdrop picks it). Missing: the last. */
  look?: number;
  /** Channel 14 Subscription and the Creatine / Protein / Very words: levels. */
  channel: number;
  word: number;
  /** Protein per Serving: the endless one. */
  serving: number;
  upg: Record<ChaosUpgId, number>;
  /** The Send button: how full it is (0 to 1), and the seconds of fire left in it (0: not on fire). */
  juice: number;
  fire: number;
  /** Presses on Send, times the button caught fire, shelves reordered by hand. */
  presses: number;
  fires: number;
  orders: number;
  buyAmt: 1 | 10 | 'max';
}

export function newChaos(): ChaosState {
  return {
    owned: {},
    draft: null,
    food: {},
    wait: {},
    bulk: 0,
    tiv: 0,
    arena: 0,
    channel: 0,
    word: 0,
    serving: 0,
    upg: { bites: 0, fridge: 0, voice: 0, forward: 0 },
    juice: 0,
    fire: 0,
    presses: 0,
    fires: 0,
    orders: 0,
    buyAmt: 1,
  };
}
