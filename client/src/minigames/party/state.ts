import type { CrewId, PartyUpgId } from './config';

/** free → booked (tickets, bar, setup) → party → cleanup → free. */
export type HallPhase = 'free' | 'booked' | 'party' | 'cleanup';

export interface HallRun {
  /** Expansion level (guests × this, with milestone doublings). */
  level: number;
  phase: HallPhase;
  /** Seconds into the party or the clean-up. */
  t: number;
  /** Share of the tickets sold, and of the setup done (0..1). */
  sold: number;
  prep: number;
  stocked: boolean;
}

export interface PartyState {
  /** Owned halls by id. */
  halls: Record<string, HallRun>;
  /** Index into BAR_MENU. */
  bar: number;
  crew: Record<CrewId, boolean>;
  upg: Record<PartyUpgId, number>;
  /** Ido's DJ set: seconds left on the decks, and until he can play again. */
  dj: { t: number; cd: number };
  parties: number;
  guests: number;
  djSets: number;
  buyAmt: 1 | 10 | 'max';
}

export const newHall = (): HallRun => ({ level: 1, phase: 'free', t: 0, sold: 0, prep: 0, stocked: false });

export function newParty(): PartyState {
  return {
    halls: { living: newHall() },
    bar: 0,
    crew: { book: false, promo: false, bar: false, setup: false },
    upg: { lights: 0, sound: 0, turntables: 0, blast: 0, decor: 0, elite: 0, playlist: 0 },
    dj: { t: 0, cd: 0 },
    parties: 0,
    guests: 0,
    djSets: 0,
    buyAmt: 1,
  };
}
