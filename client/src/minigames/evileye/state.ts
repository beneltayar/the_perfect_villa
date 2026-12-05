import { newBoost, type Boost } from '../../engine/boost';
import type { EyeUpgId, Grade, HelperId, ReaderId } from './config';

export interface Service {
  /** Word of Mouth level (readings pay × this, with milestone doublings). */
  level: number;
  /** False until Yanna has read three Clear ones of it while her teacher watches. */
  blessed: boolean;
  /** Readings of it by hand, and Clear ones in a row. */
  read: number;
}

/** The reading in Yanna's pan: salt → (circle) → heat → read → pour → salt. */
export type PanStep = 'salt' | 'circle' | 'heat' | 'read' | 'pour';

export interface Pan {
  step: PanStep;
  /** The client's eye: a Heavy Eye has more pops and pays more. */
  heavy: boolean;
  pinches: number;
  /** The salt circle (tier 2 spirits): closed, or left with a gap. */
  closed: boolean;
  /** Pops so far, caught, and fake ones tapped (a dybbuk's). */
  pops: number;
  caught: number;
  fooled: number;
  /** The shape the salt burnt into, the cards offered, and whether the right one was picked. */
  shape: string;
  choices: string[];
  right: boolean;
  /** The finished reading's grade, waiting to be poured. */
  grade: Grade | null;
}

export interface EvilEyeState {
  services: Record<string, Service>;
  /** The service on Yanna's stove: her readings are of this one. */
  service: string;
  pan: Pan;
  /** A new service on trial: read INIT_NEED Clear ones of it before time runs out. */
  init: { id: string; t: number; clear: number } | null;
  /** Clear readings in a row by hand (any service). */
  streak: number;
  /** Index into SALTS. */
  salt: number;
  readers: Record<ReaderId, boolean>;
  helpers: Record<HelperId, boolean>;
  upg: Record<EyeUpgId, number>;
  wedding: Boost;
  /** The readers' bucket: readings waiting to be poured away, and what they'll pay. */
  bucket: number;
  bucketPay: string;
  /** Yanna's Notebook: Clear readings of each shape by hand (PAGE_AT of one writes its page). */
  shapes: Record<string, number>;
  /** Readings by hand by grade, and what the last one paid. */
  readings: Record<Grade, number>;
  lastPay: string;
  buyAmt: 1 | 10 | 'max';
}

export const newPan = (): Pan => ({
  step: 'salt',
  heavy: false,
  pinches: 0,
  closed: false,
  pops: 0,
  caught: 0,
  fooled: 0,
  shape: 'eye',
  choices: [],
  right: false,
  grade: null,
});

export const newService = (blessed = false): Service => ({ level: 1, blessed, read: 0 });

export function newEvilEye(): EvilEyeState {
  return {
    services: { eye: newService(true) },
    service: 'eye',
    pan: newPan(),
    init: null,
    streak: 0,
    salt: 0,
    readers: { ruti: false, simcha: false, malka: false, lior: false, kabbalist: false },
    helpers: { jar: false, kid: false },
    upg: { nazar: 0, hamsa: 0, rue: 0, string: 0, burner: 0, coffee: 0, pan: 0, candles: 0 },
    wedding: newBoost(),
    bucket: 0,
    bucketPay: '0',
    shapes: {},
    readings: { clear: 0, cloudy: 0, burnt: 0 },
    lastPay: '0',
    buyAmt: 1,
  };
}
