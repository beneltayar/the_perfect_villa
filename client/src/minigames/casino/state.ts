import { D, Decimal } from '../../engine/decimal';
import type { CasinoUpgId, CigarId, GenId } from './config';

export type HandResult = '' | 'win' | 'blackjack' | 'push' | 'lose' | 'bust';

export interface Hand {
  phase: 'idle' | 'player' | 'done';
  /** Cards as 0..51 (rank = floor(c/4)+1, suit = c%4). */
  player: number[];
  dealer: number[];
  bet: Decimal;
  doubled: boolean;
  result: HandResult;
  payout: Decimal;
}

export interface CasinoState {
  gens: Record<GenId, number>;
  upg: Record<CasinoUpgId, number>;
  /** Hot Streak meter, 0..1. */
  streak: number;
  hand: Hand;
  betIdx: number;
  handsPlayed: number;
  cigar: { id: CigarId | null; t: number };
  buyAmt: 1 | 10 | 'max';
}

export const newHand = (): Hand => ({
  phase: 'idle',
  player: [],
  dealer: [],
  bet: D(0),
  doubled: false,
  result: '',
  payout: D(0),
});

export function newCasino(): CasinoState {
  return {
    gens: { slots: 1, blackjack: 0, craps: 0 },
    upg: { loose: 0, counter: 0, charm: 0, comps: 0, ashtray: 0, humidor: 0 },
    streak: 0,
    hand: newHand(),
    betIdx: 0,
    handsPlayed: 0,
    cigar: { id: null, t: 0 },
    buyAmt: 1,
  };
}
