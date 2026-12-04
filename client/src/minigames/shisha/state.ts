import type { ShishaUpgId } from './config';
import { newBoost, type Boost } from '../../engine/boost';

export type Phase = 'queue' | 'order' | 'smoke';

export interface Customer {
  id: number;
  /** Index into COLORS, or -1 for a VIP. */
  color: number;
  flavor: string;
  phase: Phase;
  /** Seconds left in this phase (patience, or smoking time). */
  t: number;
  /** Couch id (see seatIds), or -1 while at the door. */
  seat: number;
  /** Sat in their own colour. */
  match: boolean;
  /** What they've paid so far, in units before outside boosts (tips are a share of it). */
  paid: number;
}

export interface ShishaState {
  /** Regular couches; VIP couches separately. */
  seats: number;
  vipSeats: number;
  customers: Customer[];
  nextId: number;
  /** Fractional arrivals and waiter actions carried between ticks. */
  arrive: number;
  work: number;
  /** Flavours Schneider stocks. */
  learned: string[];
  /** Index into PIPES. */
  pipe: number;
  waiters: number;
  /** Premium coal level. */
  coal: number;
  upg: Record<ShishaUpgId, number>;
  buyAmt: 1 | 10 | 'max';
  served: number;
  lost: number;
  /** Puff Puff Pass: puffs ×2 and nobody walks out, for a while. */
  pass: Boost;
}

export function newShisha(): ShishaState {
  return {
    seats: 2,
    vipSeats: 0,
    customers: [],
    nextId: 1,
    arrive: 1,
    work: 0,
    learned: ['apple'],
    pipe: 0,
    waiters: 0,
    coal: 0,
    upg: { stay: 0, tip: 0, lounge: 0 },
    buyAmt: 1,
    served: 0,
    lost: 0,
    pass: newBoost(),
  };
}
