import { D, Decimal } from './decimal';
import type { CurrencyId, MinigameId } from '../content/roster';
import { newOtaku, type OtakuState } from '../minigames/otaku/state';
import { newCasino, type CasinoState } from '../minigames/casino/state';

export const SAVE_VERSION = 1;

export type Wallet = Record<CurrencyId, Decimal>;

export interface GameState {
  v: number;
  createdAt: number;
  /** Wall-clock ms of the last simulated moment. Used for offline progress. */
  lastSeen: number;
  /** Seconds of active (online) play. */
  playTimeSec: number;
  currencies: Wallet;
  lifetime: Wallet;
  /** Number of Hub Upgrades (villa stages) bought. */
  hubLevel: number;
  unlocked: MinigameId[];
  /** Highest unlocked tier per mini game (0 = locked). */
  tiers: Record<MinigameId, number>;
  /** Global upgrade levels by id. */
  globals: Record<string, number>;
  games: { otaku: OtakuState; casino: CasinoState };
  tutorial: { step: number; skipped: boolean };
}

const wallet = (): Wallet => ({ villa: D(0), sakura: D(0), chips: D(0), bits: D(0), inspiration: D(0) });

export function newGame(now = Date.now()): GameState {
  return {
    v: SAVE_VERSION,
    createdAt: now,
    lastSeen: now,
    playTimeSec: 0,
    currencies: wallet(),
    lifetime: wallet(),
    hubLevel: 0,
    unlocked: ['otaku'],
    tiers: { otaku: 1, casino: 0, battlestation: 0, gallery: 0 },
    globals: {},
    games: { otaku: newOtaku(), casino: newCasino() },
    tutorial: { step: 0, skipped: false },
  };
}
