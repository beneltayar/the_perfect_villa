import { newBoost, type Boost } from '../../engine/boost';
import type { StkUpgId } from './config';

/**
 * A sticker's four sliders, just for fun: they never change earnings. On a cartoon they go from 0
 * to 10 (Warp it, Make it AI, More offensive, Shittier) with a noise seed. On a leaked photo the
 * first three bend it either way, from -10 to 10 (w fisheye, a skew, o blender), and s is Shittier.
 */
export interface StickerFx {
  w: number;
  a: number;
  o: number;
  s: number;
  seed: number;
}

export interface OwnedSticker {
  /** Missing on stickers sent as they came. */
  fx?: StickerFx;
}

export interface StickersState {
  /** Made stickers by id (cartoon `p1-iftach`… and leaked `leak-01`…), in the order they were made. */
  owned: Record<string, OwnedSticker>;
  /** The sticker being made (paid for, not saved yet), or null. */
  draft: string | null;
  /** WhatsApp API plan, the suit Tal wears, Daniella Corp office supplies (indices into their ladders). */
  plan: number;
  fashion: number;
  office: number;
  /** Once every suit is bought, the one Tal wears (a tap on the backdrop picks it). Missing: the last. */
  look?: number;
  upg: Record<StkUpgId, number>;
  spam: Boost;
  /** The spam meter, in taps: every tap fills it, and it drains while you aren't tapping. */
  meter: number;
  /** Tal's message: the seconds it has been filling up (full at MSG_SEC), and how many were sent. */
  msg: number;
  msgs: number;
  /** The leak: 0 not yet, 1 it happened (the chat hasn't shown it), 2 seen. */
  leak: 0 | 1 | 2;
  /** Stickers sent in total (by hand and by bot), taps, "Forwarded many times" crits. */
  sent: number;
  taps: number;
  crits: number;
}

export function newStickers(): StickersState {
  return {
    owned: {},
    draft: null,
    plan: 0,
    fashion: 0,
    office: 0,
    upg: { food: 0, internet: 0, flex: 0, ai: 0, admin: 0, determ: 0, antenna: 0, broadcast: 0 },
    spam: newBoost(),
    meter: 0,
    msg: 0,
    msgs: 0,
    leak: 0,
    sent: 0,
    taps: 0,
    crits: 0,
  };
}
