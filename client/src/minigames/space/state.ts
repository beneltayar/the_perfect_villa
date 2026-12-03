import type { SpaceUpgId } from './config';

export type FlightPhase = 'pad' | 'countdown' | 'burn' | 'coast' | 'descent';

export interface SpaceState {
  phase: FlightPhase;
  /** Seconds into the current phase. */
  t: number;
  /** Throttle, 0..1. */
  thr: number;
  /** km climbed this flight, and the speed right now (km/s). */
  alt: number;
  v: number;
  /** Speed when the engine cut out (the coast slows down from here). */
  vEnd: number;
  /** Satellites still aboard this flight. */
  payload: number;
  /** Seconds left for each satellite in orbit. */
  sats: number[];
  /** Highest flight ever, km. */
  best: number;
  flights: number;
  taps: number;
  /** Index into ENGINES and FINS. */
  engine: number;
  fins: number;
  boosters: number;
  /** Satellite slots (0 = no payload bay yet). */
  slots: number;
  autoLaunch: boolean;
  autopilot: number;
  /** Rocket fuel grade. */
  fuel: number;
  upg: Record<SpaceUpgId, number>;
  buyAmt: 1 | 10 | 'max';
}

export function newSpace(): SpaceState {
  return {
    phase: 'pad',
    t: 0,
    thr: 0,
    alt: 0,
    v: 0,
    vEnd: 0,
    payload: 0,
    sats: [],
    best: 0,
    flights: 0,
    taps: 0,
    engine: 0,
    fins: 0,
    boosters: 0,
    slots: 0,
    autoLaunch: false,
    autopilot: 0,
    fuel: 0,
    upg: { tank: 0, nose: 0, orbit: 0, sponsor: 0 },
    buyAmt: 1,
  };
}
