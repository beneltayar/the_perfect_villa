import type { InflUpgId, NicheId } from './config';

export interface InflState {
  /** Signed celebs and their level (1 when signed). */
  signed: Record<string, number>;
  /** Celebs in the seats, in seat order. Only seated celebs earn. */
  seats: string[];
  /** Seats bought on top of the starting ones. */
  seatsBought: number;
  upg: Record<InflUpgId, number>;
  /** The niche everyone is talking about, and seconds until the feed moves on. */
  trend: { niche: NicheId; t: number };
  /** Irit's live stream: seconds left on air, and seconds until she can go live again. */
  live: { t: number; cd: number };
  buyAmt: 1 | 10 | 'max';
}

export function newInfluencer(): InflState {
  return {
    signed: { avi: 1 },
    seats: ['avi'],
    seatsBought: 0,
    upg: { ringlight: 0, hashtags: 0, collab: 0, presence: 0, bluecheck: 0, manager: 0 },
    trend: { niche: 'food', t: 150 },
    live: { t: 0, cd: 0 },
    buyAmt: 1,
  };
}
