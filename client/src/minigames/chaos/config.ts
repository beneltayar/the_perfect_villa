import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Idan's Chaos Factory: Idan eats protein all day and converts it to chaos.
 *
 * Idan eats everything in the fridge by himself, every item at its own pace, and an item pays Chaos
 * for as long as there is some of it left. When one runs out, tap it to reorder (later Tiv Taam
 * reorders by itself, after a wait). A new item has to be found first, shop after shop. The phone
 * is the group chat: every press on Send fills the button, and a full button catches fire: every
 * bite pays more for as long as you keep pressing. Each arena has someone new to drive up the wall.
 *
 * Prices are written in "units" of this much Chaos: what the first item pays in a second for a
 * typical player when the factory opens (villa stage 14).
 */
export const CHAOS_UNIT = 9e91;

/** The reference rate of presses on Send, and of reorders with the other thumb (the balance sim plays at these). */
export const PRESS_PER_SEC = 3;
export const REORDER_PER_SEC = 1;

/**
 * The Send button. Every press adds 1/FILL_PRESSES of juice (fewer presses with Voice Notes), and
 * the juice drains while nobody presses. Full, it catches fire: every bite pays × FIRE_MULT. The
 * fire has FIRE_PAD seconds in it at most and every press adds FIRE_PER_PRESS, so it only lasts
 * while you keep pressing (and a couple of seconds after). When it goes out, FIRE_LEFT of the juice is still in the button.
 */
export const FIRE_MULT = 2;
export const FIRE_PAD = 2.25;
export const FIRE_PER_PRESS = 0.6;
export const FIRE_LEFT = 0.5;
export const FILL_PRESSES = [24, 20, 17, 14, 12, 10];
export const JUICE_DRAIN = 0.04;

/** Bigger Fridge: every shelf holds this much more per level. */
export const FRIDGE_STEP = 0.3;

export type StoreId = 'ampm' | 'tivtaam' | 'iherb' | 'wolt';

export interface ItemDef {
  id: string;
  /** What it pays for a second of being eaten, before boosts. */
  worth: number;
  /** Seconds a full shelf of it lasts, at Idan's first eating speed and before Bigger Fridge. */
  dur: number;
  /** Price to go and find it, in units. */
  cost: number;
  tier: number;
  /** Where it turns up in the end. */
  store: StoreId;
  gold?: boolean;
}

/** The nine things in Idan's fridge, in the order he finds them. Each is worth ×4 the last. */
export const ITEMS: ItemDef[] = [
  { id: 'achla', worth: 1, dur: 12, cost: 0, tier: 1, store: 'ampm' },
  { id: 'pro25', worth: 4, dur: 9, cost: 300, tier: 1, store: 'ampm' },
  { id: 'challah', worth: 16, dur: 15, cost: 3e4, tier: 1, store: 'tivtaam' },
  { id: 'pro40', worth: 64, dur: 11, cost: 1e7, tier: 1, store: 'tivtaam' },
  { id: 'monster', worth: 256, dur: 8, cost: 1.5e9, tier: 1, store: 'ampm' },
  { id: 'halva', worth: 1024, dur: 18, cost: 5e10, tier: 1, store: 'tivtaam' },
  { id: 'supps', worth: 4096, dur: 22, cost: 2e13, tier: 2, store: 'iherb' },
  { id: 'cheesecake', worth: 16384, dur: 14, cost: 9e14, tier: 2, store: 'wolt' },
  { id: 'goldhummus', worth: 65536, dur: 26, cost: 4e16, tier: 2, store: 'iherb', gold: true },
];

/** How many shops a new item takes to find, by its place in ITEMS: each one is a screen to spot it on. */
export const HUNT_PLACES = [2, 3, 3, 3, 4, 4, 4, 5, 5];

/** Bulking Season: how fast Idan eats (and so how fast everything pays, and runs out). Each replaces the last. */
export const BULK: { id: string; speed: number; cost: number; tier: number }[] = [
  { id: 'none', speed: 1, cost: 0, tier: 1 },
  { id: 'snacking', speed: 1.5, cost: 330, tier: 1 },
  { id: 'bulking', speed: 2.25, cost: 6000, tier: 1 },
  { id: 'dirty', speed: 3.5, cost: 2e7, tier: 1 },
  { id: 'competitive', speed: 5, cost: 1e10, tier: 1 },
];

/** Tiv Taam Weekly Order: an empty shelf reorders by itself, and the delivery takes this many seconds. A tap is still at once. */
export const TIV: { sec: number; cost: number; tier: number }[] = [
  { sec: 0, cost: 0, tier: 1 },
  { sec: 10, cost: 860, tier: 1 },
  { sec: 6, cost: 2e5, tier: 1 },
  { sec: 3, cost: 4e9, tier: 1 },
];

export type ArenaId = 'class' | 'cyber' | 'lahatz' | 'hightech' | 'world';

/** The arenas: where Idan raises blood pressure. Each multiplies every bite, with its own backdrop and a bigger moustache. */
export const ARENAS: { id: ArenaId; mult: number; cost: number; tier: number }[] = [
  { id: 'class', mult: 1, cost: 0, tier: 1 },
  { id: 'cyber', mult: 1.5, cost: 1.5e5, tier: 1 },
  { id: 'lahatz', mult: 2.25, cost: 8e9, tier: 1 },
  { id: 'hightech', mult: 3.4, cost: 6e13, tier: 2 },
  { id: 'world', mult: 5, cost: 1.5e16, tier: 2 },
];

/** Channel 14 Subscription: every bite × this per level, and the same for Eli's Cabbage Farm. */
export const CHANNEL_MULT = 1.5;
export const CHANNEL: { cost: number; tier: number }[] = [
  { cost: 6e7, tier: 1 },
  { cost: 2.2e14, tier: 2 },
  { cost: 2.3e16, tier: 2 },
];

/** Creatine, Protein, Very: each level puts another word in front of every item, and every bite × this. */
export const WORD_MULT = 1.5;
export const WORD: { cost: number; tier: number }[] = [
  { cost: 1e13, tier: 2 },
  { cost: 8.9e14, tier: 2 },
  { cost: 3.3e16, tier: 2 },
];

export type ChaosUpgId = 'bites' | 'fridge' | 'voice' | 'forward';

export interface ChaosUpgDef {
  id: ChaosUpgId;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const CHAOS_UPGRADES: ChaosUpgDef[] = [
  // Bigger Bites: every bite pays 25% more per level.
  { id: 'bites', base: 330, growth: 8.2, max: 10, tier: 1 },
  // Bigger Fridge: every shelf holds FRIDGE_STEP more per level.
  { id: 'fridge', base: 2500, growth: 66, max: 5, tier: 1 },
  // Voice Notes: the Send button fills in fewer presses (FILL_PRESSES).
  { id: 'voice', base: 9100, growth: 52, max: 5, tier: 1 },
  // Forward to All Groups: the fire pays +0.5× per level.
  { id: 'forward', base: 1.1e13, growth: 41, max: 3, tier: 2 },
];
export const chaosUpgDef = (id: ChaosUpgId): ChaosUpgDef => CHAOS_UPGRADES.find((u) => u.id === id)!;

/**
 * Protein per Serving: the endless one, on the Fridge screen once everything else (Upgrades and Global too) is bought. Level L+1 costs
 * base × growth^L units; every bite ×(1 + per × level), doubling at the shared milestones. It's
 * shown as a percentage: PCT_START at level 0, PCT_STEP more per level, so it reads 100% at level 25.
 */
export const SERVING = { base: 1e17, growth: 1.12, per: 0.1 };
export const PCT_START = 25;
export const PCT_STEP = 3;

export const TIER_NAMES: Record<number, string> = {
  1: 'Local Chaos',
  2: 'World-Level Chaos',
};

export const CHAOS_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'chaos.employee',
    game: 'chaos',
    name: 'Employee of the Month',
    icon: '🏅',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'chaos',
    base: 60 * CHAOS_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'chaos.camaro',
    game: 'chaos',
    name: 'Chevrolet Camaro',
    icon: '🏎️',
    desc: 'Offline efficiency +1%',
    currency: 'chaos',
    base: 9900 * CHAOS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'chaos.passport',
    game: 'chaos',
    name: 'PassportCard Insurance',
    icon: '🛂',
    desc: 'Max offline time +10 min',
    currency: 'chaos',
    base: 2000 * CHAOS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
