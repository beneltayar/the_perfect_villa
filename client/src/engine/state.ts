import type { ProgressEntry } from './progress';
import { D, Decimal } from './decimal';
import type { CurrencyId, MinigameId } from '../content/roster';
import { newOtaku, type OtakuState } from '../minigames/otaku/state';
import { newCasino, type CasinoState } from '../minigames/casino/state';
import { newBattle, type BattleState } from '../minigames/battlestation/state';
import { newInfluencer, type InflState } from '../minigames/influencer/state';
import { newGallery, type GalleryState } from '../minigames/gallery/state';
import { newFarm, type FarmState } from '../minigames/farm/state';
import { newShisha, type ShishaState } from '../minigames/shisha/state';
import { newSpace, type SpaceState } from '../minigames/space/state';
import { newParty, type PartyState } from '../minigames/party/state';
import { newLaw, type LawState } from '../minigames/law/state';
import { newTravel, type TravelState } from '../minigames/travel/state';
import { newKitchen, type KitchenState } from '../minigames/kitchen/state';
import { newStickers, type StickersState } from '../minigames/stickers/state';
import { newEvilEye, type EvilEyeState } from '../minigames/evileye/state';
import { newChaos, type ChaosState } from '../minigames/chaos/state';

/** 2: Waifu Motivation's cap went from 20 to 21 (see migrate in engine/save). */
/** 3: Yanna's Salt Jar is gone; a save that bought it gets its price back. */
export const SAVE_VERSION = 3;

export type Wallet = Record<CurrencyId, Decimal>;

/** A temporary multiplier from the social layer (friend high five or group buff). */
export interface Buff {
  id: string;
  kind: 'friend' | 'group';
  mult: number;
  /** Wall-clock ms. */
  expiresAt: number;
  label: string;
}

export interface GameEvent {
  t: number;
  text: string;
}

export interface GameState {
  v: number;
  createdAt: number;
  /** Wall-clock ms of the last simulated moment. Used for offline progress. */
  lastSeen: number;
  /** Seconds of active (online) play. */
  playTimeSec: number;
  /** Seconds spent away (wall clock, uncapped), counted when offline progress runs. */
  awaySec: number;
  currencies: Wallet;
  lifetime: Wallet;
  /** Number of Hub Upgrades (villa stages) bought. */
  hubLevel: number;
  unlocked: MinigameId[];
  /** Highest unlocked tier per mini game (0 = locked). */
  tiers: Record<MinigameId, number>;
  /** Global upgrade levels by id. */
  globals: Record<string, number>;
  games: { otaku: OtakuState; casino: CasinoState; battlestation: BattleState; influencer: InflState; gallery: GalleryState; farm: FarmState; shisha: ShishaState; space: SpaceState; party: PartyState; law: LawState; travel: TravelState; kitchen: KitchenState; stickers: StickersState; evileye: EvilEyeState; chaos: ChaosState };
  tutorial: { step: number; skipped: boolean };
  buffs: Buff[];
  /** Recent notable events, shown to friends. */
  events: GameEvent[];
  /** Every milestone with its date, play time and time away (engine/progress). */
  progress: ProgressEntry[];
  /** Cloud sync bookkeeping: save_version of the last save pushed or pulled; progress entries uploaded. */
  /**
   * lastSynced: the cloud save version this device last uploaded or loaded. unsynced: seconds
   * this device was played on screen since then. by: the device that made this save.
   * signedIn: signed in when last seen, so time away is paid at the signed-in pace before sign-in
   * finishes loading.
   */
  cloud: { lastSynced: number; progressSent: number; unsynced: number; by: string; signedIn: boolean };
}

export function logEvent(s: GameState, text: string): void {
  s.events = [{ t: s.lastSeen, text }, ...s.events].slice(0, 20);
}

const wallet = (): Wallet => ({ villa: D(0), sakura: D(0), chips: D(0), bits: D(0), followers: D(0), inspiration: D(0), cabbage: D(0), puffs: D(0), miles: D(0), vibes: D(0), fees: D(0), marks: D(0), rolls: D(0), sent: D(0), blessings: D(0), chaos: D(0) });

export function newGame(now = Date.now()): GameState {
  return {
    v: SAVE_VERSION,
    createdAt: now,
    lastSeen: now,
    playTimeSec: 0,
    awaySec: 0,
    currencies: wallet(),
    lifetime: wallet(),
    hubLevel: 0,
    unlocked: ['otaku'],
    tiers: { otaku: 1, casino: 0, battlestation: 0, influencer: 0, gallery: 0, farm: 0, shisha: 0, space: 0, party: 0, law: 0, travel: 0, kitchen: 0, stickers: 0, evileye: 0, chaos: 0 },
    globals: {},
    games: { otaku: newOtaku(), casino: newCasino(), battlestation: newBattle(), influencer: newInfluencer(), gallery: newGallery(), farm: newFarm(), shisha: newShisha(), space: newSpace(), party: newParty(), law: newLaw(), travel: newTravel(), kitchen: newKitchen(), stickers: newStickers(), evileye: newEvilEye(), chaos: newChaos() },
    tutorial: { step: 0, skipped: false },
    buffs: [],
    events: [],
    progress: [{ key: 'start', kind: 'start', n: 0, game: 'otaku', label: 'Started the villa', t: now, playSec: 0, awaySec: 0 }],
    cloud: { lastSynced: 0, progressSent: 0, unsynced: 0, by: '', signedIn: false },
  };
}
