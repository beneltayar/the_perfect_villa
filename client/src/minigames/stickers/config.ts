import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Tal's Sticker Factory: one group chat, and Tal won't stop sending stickers.
 *
 * Tap the sticker to send it to the group. Every send pays your Sticker Power: the worth of every
 * sticker you've made, added up. Make the next one (warp it with four silly sliders, then send
 * it), and let the WhatsApp API bot send for you. Send enough and the next pack opens. Tapping
 * fills the spam meter; when it's full, Spam Session floods the screen. Stop tapping and the meter drains. Office supplies for
 * Daniella Corp pay Daniella's firm as well. At the end of tier 1, Tal's real sticker packs leak.
 *
 * Prices are written in "units" of this many Stickers Sent: one send of the first sticker for a
 * typical player when the factory opens (villa stage 12).
 */
export const STK_UNIT = 3e83;

/** A tap pays your Sticker Power × this many sends at the reference tap rate (for the "by hand" rate). */
export const HAND_TAPS_PER_SEC = 3;

/** "⏩ Forwarded many times": a tap now and then pays × this. Its average is folded into the rates. */
export const CRIT_CHANCE = 0.04;
export const CRIT_MULT = 5;
export const CRIT_EXPECTED = 1 - CRIT_CHANCE + CRIT_CHANCE * CRIT_MULT;

/** Spam Session: × this for this long (plus Group Admin), then a short break before the meter fills again. */
export const SPAM_MULT = 2;
export const SPAM_SEC = 30;
export const SPAM_COOLDOWN = 20;
/**
 * The spam meter: every tap adds one, and it drains this much a second while you aren't tapping
 * (never below Determination's floor). Full, it stays full until the session is fired.
 */
export const SPAM_TAPS = 100;
export const SPAM_DRAIN = 1.5;
/** Determination: the share of the meter each level keeps. */
export const DETERM_FLOOR = 0.12;

export type PackId = 'p1' | 'p2' | 'p3' | 'p4' | 'leak';

export interface PackDef {
  id: PackId;
  name: string;
  icon: string;
  /** Villa tier the pack needs, and the lifetime Stickers Sent (in units) that open it. */
  tier: number;
  at: number;
}

export const PACKS: PackDef[] = [
  { id: 'p1', name: 'Good Morning', icon: '☀️', tier: 1, at: 0 },
  { id: 'p2', name: 'Spicy', icon: '🌶️', tier: 1, at: 6.2e7 },
  { id: 'p3', name: 'Roast Night', icon: '🔥', tier: 2, at: 1.3e16 },
  { id: 'p4', name: 'Daniella Said No', icon: '⚖️', tier: 2, at: 6.4e21 },
  { id: 'leak', name: 'Leaked', icon: '📦', tier: 1, at: 0 },
];
export const packDef = (id: PackId): PackDef => PACKS.find((p) => p.id === id)!;

export type FriendId = 'iftach' | 'skuchi' | 'benel' | 'irit' | 'amit' | 'eli' | 'schneider' | 'avramoon' | 'ido' | 'daniella';

export interface StickerDef {
  id: string;
  pack: PackId;
  /** Cartoon stickers: whose face. Leaked ones: the slot in the leaked manifest. */
  friend?: FriendId;
  leak?: number;
  /** What it adds to the Sticker Power, before boosts. */
  worth: number;
  /** Price to make it, in units. */
  cost: number;
}

type Row = [pack: PackId, friend: FriendId, worth: number, cost: number];

/**
 * The 20 cartoon stickers, in the order New sticker makes them. Every price in this file is a
 * share of what the sim's active player has earned by the hour the thing should be bought:
 * tier 1 lasts about 7 hours of active play (the leak comes near hour 5), tier 2 about 7 more.
 */
const ROWS: Row[] = [
  ['p1', 'iftach', 1, 0],
  ['p1', 'skuchi', 3, 230],
  ['p1', 'benel', 9, 3100],
  ['p1', 'irit', 27, 7.7e4],
  ['p1', 'amit', 81, 1.8e6],
  ['p2', 'eli', 243, 3.6e7],
  ['p2', 'schneider', 729, 5.6e8],
  ['p2', 'avramoon', 2187, 8.6e9],
  ['p2', 'ido', 6561, 9.9e10],
  ['p2', 'daniella', 19683, 1e12],
  ['p3', 'iftach', 59049, 1.8e16],
  ['p3', 'skuchi', 177147, 5.9e17],
  ['p3', 'benel', 531441, 9.7e18],
  ['p3', 'irit', 1594323, 7.9e19],
  ['p3', 'amit', 4782969, 4.8e20],
  ['p4', 'eli', 14348907, 3.1e21],
  ['p4', 'schneider', 43046721, 3e22],
  ['p4', 'avramoon', 129140163, 2.7e23],
  ['p4', 'ido', 387420489, 2.8e24],
  ['p4', 'daniella', 1162261467, 2.1e25],
];

export const CARTOONS: StickerDef[] = ROWS.map(([pack, friend, worth, cost]) => ({ id: `${pack}-${friend}`, pack, friend, worth, cost }));

/**
 * The leaked pack's price slots. Fixed, so adding or removing a leaked file never re-prices
 * stickers a player already owns: the pack uses the first N slots.
 */
export const LEAK_SLOTS = 20;
export const LEAK_BASE = 9.2e12;
export const LEAK_STEP = 2.2;
/** Leaks go viral: worth this × a cartoon sticker of the same price. */
export const LEAK_WORTH = 1.5;

/** A cartoon sticker's worth at a given price (log-log between the rows). */
export function worthAtCost(cost: number): number {
  const rows = CARTOONS.slice(1);
  const lc = Math.log(cost);
  if (lc <= Math.log(rows[0].cost)) return rows[0].worth;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1];
    const b = rows[i];
    if (lc <= Math.log(b.cost)) {
      const f = (lc - Math.log(a.cost)) / (Math.log(b.cost) - Math.log(a.cost));
      return Math.exp(Math.log(a.worth) + f * (Math.log(b.worth) - Math.log(a.worth)));
    }
  }
  const z = rows[rows.length - 1];
  const y = rows[rows.length - 2];
  const slope = (Math.log(z.worth) - Math.log(y.worth)) / (Math.log(z.cost) - Math.log(y.cost));
  return Math.exp(Math.log(z.worth) + slope * (lc - Math.log(z.cost)));
}

export const leakCost = (slot: number): number => LEAK_BASE * LEAK_STEP ** slot;

export function leakDef(slot: number): StickerDef {
  const cost = leakCost(slot);
  return { id: `leak-${String(slot + 1).padStart(2, '0')}`, pack: 'leak', leak: slot, worth: LEAK_WORTH * worthAtCost(cost), cost };
}

/** The leak: once lifetime Stickers Sent (units) passes this, Tal's real packs leak. End of tier 1. */
export const LEAK_AT = 2.6e13;

/** WhatsApp API plans: the Sticker Bot's sends per second. Each replaces the last. */
export const PLANS: { name: string; icon: string; rate: number; cost: number; tier: number }[] = [
  { name: 'No API', icon: '📵', rate: 0, cost: 0, tier: 1 },
  { name: 'Starter', icon: '🤖', rate: 0.25, cost: 870, tier: 1 },
  { name: 'Business', icon: '💼', rate: 1, cost: 3.2e4, tier: 1 },
  { name: 'Pro', icon: '⚡', rate: 3, cost: 1.1e8, tier: 1 },
  { name: 'Enterprise', icon: '🏢', rate: 6, cost: 3.1e11, tier: 1 },
];

export type OutfitId = 'tee' | 'irondome' | 'leopard' | 'pink' | 'sequin' | 'robe';

/** Bolder fashion choices: the suit Tal wears multiplies every send (each one comes with its own backdrop). */
export const FASHION: { id: OutfitId; name: string; icon: string; mult: number; cost: number; tier: number }[] = [
  { id: 'tee', name: 'Band Tee', icon: '👕', mult: 1, cost: 0, tier: 1 },
  { id: 'irondome', name: 'Iron Dome Uniform', icon: '🛡️', mult: 1.5, cost: 4.3e5, tier: 1 },
  { id: 'leopard', name: 'Leopard Shirt & Gold Chain', icon: '🐆', mult: 2.25, cost: 2.8e9, tier: 1 },
  { id: 'pink', name: 'Pink Suit & Shades', icon: '🕶️', mult: 3.4, cost: 2.6e12, tier: 1 },
  { id: 'sequin', name: 'Sequins, Boa & Crown', icon: '👑', mult: 5, cost: 1.9e18, tier: 2 },
  { id: 'robe', name: 'Robe Made of Stickers', icon: '🧷', mult: 7.5, cost: 9.5e22, tier: 2 },
];

/** Office supplies for Daniella Corp: legal cover. Every send × OFFICE_MULT per level, and the same for Daniella's firm. */
export const OFFICE_MULT = 1.5;
export const OFFICE: { name: string; icon: string; cost: number; tier: number }[] = [
  { name: 'Stapler & Sticky Notes', icon: '📎', cost: 2e8, tier: 1 },
  { name: 'Industrial Shredder', icon: '🗑️', cost: 1e17, tier: 2 },
  { name: 'Corner Office', icon: '🪑', cost: 5.4e21, tier: 2 },
];

export type StkUpgId = 'food' | 'internet' | 'flex' | 'ai' | 'admin' | 'determ' | 'antenna' | 'broadcast';

export interface StkUpgDef {
  id: StkUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
  /** Levels above this need tier 2. */
  maxT1?: number;
}

export const STK_UPGRADES: StkUpgDef[] = [
  { id: 'food', name: 'Iron Dome Food', icon: '🥫', desc: 'The food in Hagna was awful. It made you stronger. Every tap sends +25% per level.', base: 800, growth: 17, max: 10, tier: 1 },
  { id: 'internet', name: 'Faster Internet', icon: '📶', desc: 'The Sticker Bot sends 25% faster per level, and stickers load quicker.', base: 6200, growth: 14, max: 12, tier: 1, maxT1: 10 },
  { id: 'flex', name: 'Overflexibility', icon: '🤸', desc: 'Two-handed sending: every tap sends one more sticker per level.', base: 2.1e6, growth: 3400, max: 3, tier: 1 },
  { id: 'ai', name: 'AI (Artificial Indian)', icon: '🧑‍💻', desc: "The AI turned out to be a guy. He taps the sticker for you, slowly at first, and his taps count like yours: they fill the spam meter too. From level 3 he also sends Tal's messages for you.", base: 3.3e5, growth: 120, max: 5, tier: 1 },
  { id: 'admin', name: 'Group Admin', icon: '👑', desc: "Spam Session lasts 10s longer per level, and each of Tal's messages is worth 4 more taps.", base: 1.2e5, growth: 120, max: 5, tier: 1 },
  { id: 'determ', name: 'Determination', icon: '😤', desc: 'Tal never fully gives up: the spam meter never drains below 12% per level.', base: 2.5e5, growth: 76, max: 5, tier: 1 },
  { id: 'antenna', name: 'Sticker Antenna', icon: '📡', desc: 'The Iron Dome radar doubles as a sticker antenna. Every send ×1.5 per level.', base: 2.7e15, growth: 11, max: 10, tier: 2 },
  { id: 'broadcast', name: 'Broadcast Lists', icon: '📣', desc: 'Spam Session pays +50% more per level.', base: 1.4e17, growth: 2000, max: 3, tier: 2 },
];
export const stkUpgDef = (id: StkUpgId): StkUpgDef => STK_UPGRADES.find((u) => u.id === id)!;

/** AI (Artificial Indian): the taps a second he makes for you at each level. They count like yours. */
export const AI_TAPS = [0, 0.4, 0.7, 1, 1.5, 2];

/**
 * Tal's message: the message box fills up by itself, always in this many seconds (no upgrade
 * hurries it). Full, one press sends a line of Tal's to the group, worth this many taps at
 * once; Group Admin adds more per level. From this AI level on, the AI presses it for you.
 */
export const MSG_SEC = 30;
export const MSG_TAPS = 15;
export const MSG_TAPS_PER_ADMIN = 4;
export const MSG_AI_LEVEL = 3;

/** The sliders on a new cartoon sticker: Warp it, Make it AI, More offensive, Shittier. A toy: they never change earnings. */
export type FxKey = 'w' | 'a' | 'o' | 's';
export const FX_KEYS: FxKey[] = ['w', 'a', 'o', 's'];

export const TIER_NAMES: Record<number, string> = {
  1: 'Group Chat Menace',
  2: 'Seven Life Sentences',
};

export const STICKERS_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'stickers.viral',
    game: 'stickers',
    name: 'Viral Status',
    icon: '⭐',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'sent',
    base: 1.2e6 * STK_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'stickers.scheduled',
    game: 'stickers',
    name: 'Scheduled Messages',
    icon: '⏰',
    desc: 'Offline efficiency +1%',
    currency: 'sent',
    base: 4.3e5 * STK_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'stickers.backup',
    game: 'stickers',
    name: 'Chat Backup',
    icon: '☁️',
    desc: 'Max offline time +10 min',
    currency: 'sent',
    base: 1.3e5 * STK_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
