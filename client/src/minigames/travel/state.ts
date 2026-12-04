import { newBoost, type Boost } from '../../engine/boost';
import type { StaffId, TravelUpgId } from './config';

/** boarding (tap tourists aboard, then send it off) → trip → back (unloading, the fare is paid) → boarding. */
export type JeepPhase = 'boarding' | 'trip' | 'back';

export interface Jeep {
  /** Bigger Bus level (fares × this, with milestone doublings). */
  level: number;
  /** False until Artyum and Nastia have scouted it. */
  scouted: boolean;
  phase: JeepPhase;
  /** Tourists aboard (0..SEATS; fractional while the booking desk fills it). */
  seats: number;
  /** Seconds into the trip or the unloading. */
  t: number;
  /** Photo points taken by hand on this trip. */
  pts: number;
  /** Animals photographed by hand on this trip (for the trail cameras' share). */
  snapped: number;
  /** What the last trip paid, and how many photos it had (shown while unloading). */
  lastPay: string;
  lastPhotos: number;
}

/** An animal peeking out in the viewfinder. */
export interface Sighting {
  animal: string;
  /** Which hiding place (0..5). */
  spot: number;
  /** Seconds visible so far, and for how long it stays. */
  t: number;
  dur: number;
  snapped: boolean;
}

export interface TravelState {
  dests: Record<string, Jeep>;
  /** The jeep Artyum and Nastia ride in: its trip is the one in the viewfinder. */
  ride: string;
  /** A scouting trip in progress (to open a new destination). */
  scout: { id: string; t: number; found: number } | null;
  /** The animal in the viewfinder right now, and seconds until the next one peeks out. */
  sight: Sighting | null;
  spotIn: number;
  /** Animals that have peeked out so far (each sighting's number). */
  sightings: number;
  /** Index into VEHICLES. */
  vehicle: number;
  staff: Record<StaffId, boolean>;
  upg: Record<TravelUpgId, number>;
  golden: Boost;
  /** Field Guide: hand photos per species. */
  guide: Record<string, number>;
  trips: number;
  photos: number;
  buyAmt: 1 | 10 | 'max';
}

export const newJeep = (scouted = false): Jeep => ({ level: 1, scouted, phase: 'boarding', seats: 0, t: 0, pts: 0, snapped: 0, lastPay: '0', lastPhotos: 0 });

export function newTravel(): TravelState {
  return {
    dests: { mikhmoret: newJeep(true) },
    ride: 'mikhmoret',
    scout: null,
    sight: null,
    spotIn: 0.8,
    sightings: 0,
    vehicle: 0,
    staff: { desk: false, guides: false, cameras: false },
    upg: { hummus: 0, stories: 0, lens: 0, boots: 0, sunset: 0, nightvision: 0, lodge: 0, procam: 0 },
    golden: newBoost(),
    guide: {},
    trips: 0,
    photos: 0,
    buyAmt: 1,
  };
}
