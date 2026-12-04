import { D, Decimal } from '../../engine/decimal';
import type { BsUpgId } from './config';
import { newBoost, type Boost } from '../../engine/boost';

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
  /** Part models the player has already been told about (for "new" badges). */
  seen: string[];
  /** WiFi Surge: Bits ×2 for a while. */
  surge: Boost;
  /** Something Benel wants to tell you (e.g. a redesigned part went back to the bin). */
  notice: string;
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
    seen: ['breadboard', 'potato'],
    surge: newBoost(),
    notice: '',
  };
}

export type { Decimal };
