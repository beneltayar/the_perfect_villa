import { D, Decimal } from '../../engine/decimal';
import type { BsUpgId } from './config';

/** A part you own. Placed parts sit on the workbench; the rest wait in the parts bin. */
export interface Item {
  uid: number;
  id: string;
  /** What it cost; selling refunds exactly this. */
  paid: Decimal;
  placed: boolean;
  x: number;
  y: number;
  /** Clockwise quarter turns. */
  rot: number;
}

export interface BattleState {
  /** Workbench level (grid size). */
  bench: number;
  items: Item[];
  nextUid: number;
  upg: Record<BsUpgId, number>;
  /**
   * Bits/s of a power-1 rig when the game opened. Every price is in these units, so the
   * catalogue fits whatever income the player brings (0 until the first tick).
   */
  unit: Decimal;
  /** Part models the player has already been told about (for "new" badges). */
  seen: string[];
}

export function newBattle(): BattleState {
  // The garage build: a breadboard with a potato CPU on top, free of charge.
  return {
    bench: 0,
    items: [
      { uid: 1, id: 'breadboard', paid: D(0), placed: true, x: 0, y: 1, rot: 0 },
      { uid: 2, id: 'potato', paid: D(0), placed: true, x: 0, y: 0, rot: 0 },
    ],
    nextUid: 3,
    upg: { overclock: 0, rgb: 0, paste: 0 },
    unit: D(0),
    seen: ['breadboard', 'potato'],
  };
}

export type { Decimal };
