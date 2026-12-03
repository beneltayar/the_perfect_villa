import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Schneider's Shisha Bar: a lounge-rush game.
 *
 * Customers queue at the door, each wearing a colour. Seat them on a couch (their own colour
 * makes them twice as happy and pays ×2), then bring the flavour they ask for. While they smoke
 * they pay every second; when they leave they tip. Every taste on the menu is worth the same: your
 * best one. Schneider smokes it on his big couch and keeps most of what each guest brings in. Customers who wait too long walk out.
 * Waiters seat and serve by themselves, so the bar keeps going while you're away.
 *
 * Prices are written in "units" of this many Puffs: about a second of one customer smoking the
 * first flavour, for a typical player when the bar opens (villa stage 6).
 */
export const PUFF_UNIT = 4e42;

/** Couch colours, in the order couches are added. */
export const COLORS = [
  { id: 'red', name: 'Red', hex: '#f87171' },
  { id: 'blue', name: 'Blue', hex: '#60a5fa' },
  { id: 'green', name: 'Green', hex: '#4ade80' },
  { id: 'yellow', name: 'Yellow', hex: '#facc15' },
  { id: 'purple', name: 'Purple', hex: '#c084fc' },
] as const;
/** VIP couches are gold. */
export const VIP_COLOR = '#f5c542';

/** Seconds a customer waits at the door, then on a couch for their order. */
export const QUEUE_PATIENCE = 30;
export const ORDER_PATIENCE = 25;
/** Seconds a customer smokes before leaving (Comfy Cushions add to it). */
export const BASE_STAY = 20;
/** The door holds this many people; more just walk past. */
export const QUEUE_MAX = 6;
/** Customers arrive about this much faster than the couches free up, so there's always a line. */
export const DEMAND = 1.2;
/** Seconds between a waiter's actions. */
export const WAITER_SEC = 4;
/** Sitting in their own colour. */
export const MATCH_MULT = 2;
/** VIPs pay this much more, sit only on VIP couches, and are twice as impatient. */
export const VIP_MULT = 5;
export const VIP_CHANCE = 0.12;
/** Schneider smokes along with every guest and keeps this share of what they bring in. */
export const SCHNEIDER_SHARE = 0.8;
/** Base tip, as a share of what a customer paid. */
export const BASE_TIP = 0.1;

export interface Flavor {
  id: string;
  name: string;
  icon: string;
  tier: number;
  /** What every pipe in the bar is worth per second once this is your best taste (in units). */
  value: number;
  /** One-time price to put it on the menu, in units (0 = from the start). */
  cost: number;
  /** Lifetime Puffs (in units) before Schneider can get it. */
  unlock: number;
  flavor: string;
}

type Row = [id: string, name: string, icon: string, flavor: string];

const TIER1: Row[] = [
  ['apple', 'Double Apple', '🍏', 'The classic. Tastes like a grandfather’s living room.'],
  ['mint', 'Fresh Mint', '🌿', 'Cold air for your soul.'],
  ['grape', 'Grape', '🍇', 'Purple clouds, purple mood.'],
  ['melon', 'Watermelon', '🍉', 'Summer in a bowl.'],
  ['lemon', 'Lemon Mint', '🍋', 'Sour, then sweet, then very relaxed.'],
  ['berry', 'Blueberry', '🫐', 'Blue lips, big smiles.'],
];
const TIER2: Row[] = [
  ['peach', 'Peach Ice', '🍑', 'Fuzzy and frosty.'],
  ['mango', 'Mango Tango', '🥭', 'It takes two. Usually more.'],
  ['cherry', 'Cherry Cola', '🍒', 'Fizzy smoke. Do not ask how.'],
  ['gold', 'Gold Dust', '✨', 'Schneider’s secret blend. He won’t say what’s in it.'],
];

/** Each flavour pays ×100 more than the one before. */
const FLAVOR_COSTS = [0, 5e5, 5e9, 5e13, 5e17, 5e20, 1e26, 3e29, 1e33, 3e36];
const make = (r: Row, i: number, tier: number): Flavor => {
  const [id, name, icon, flavor] = r;
  return { id, name, icon, tier, flavor, value: 100 ** i, cost: FLAVOR_COSTS[i], unlock: 0.4 * FLAVOR_COSTS[i] };
};
export const FLAVORS: Flavor[] = [...TIER1.map((r, i) => make(r, i, 1)), ...TIER2.map((r, i) => make(r, i + TIER1.length, 2))];
export const flavorDef = (id: string): Flavor => FLAVORS.find((f) => f.id === id)!;

/** Customers order from your newest flavours: this many are on the menu, by tier. */
export const MENU_SIZE: Record<number, number> = { 1: 3, 2: 4 };

export interface Pipe {
  id: string;
  name: string;
  tier: number;
  /** Every customer pays × this. */
  mult: number;
  /** Price in units. */
  cost: number;
  look: { glass: string; metal: string };
}

/** Shisha types: each new pipe replaces the last and multiplies everything. */
export const PIPES: Pipe[] = [
  { id: 'clay', name: 'Clay Classic', tier: 1, mult: 1, cost: 0, look: { glass: '#7dd3fc', metal: '#b45309' } },
  { id: 'brass', name: 'Brass Egyptian', tier: 1, mult: 4, cost: 3e3, look: { glass: '#86efac', metal: '#d4a017' } },
  { id: 'glass', name: 'Glass Tower', tier: 1, mult: 16, cost: 3e8, look: { glass: '#c4b5fd', metal: '#cbd5e1' } },
  { id: 'crystal', name: 'Crystal Kaa', tier: 1, mult: 64, cost: 3e15, look: { glass: '#f0abfc', metal: '#e2e8f0' } },
  { id: 'sultan', name: 'Golden Sultan', tier: 2, mult: 256, cost: 1e27, look: { glass: '#fde68a', metal: '#f59e0b' } },
  { id: 'diamond', name: 'Diamond Dream', tier: 2, mult: 1024, cost: 1e32, look: { glass: '#e0f2fe', metal: '#a5f3fc' } },
];

/** Couches: price (units) of the n-th one after the first two, and the tier it needs. */
export const START_SEATS = 2;
export const SEAT_COSTS: { cost: number; tier: number }[] = [
  ...[20, 300, 5e3, 1e5, 3e6, 1e8, 5e9, 3e11, 2e13, 1e15].map((cost) => ({ cost, tier: 1 })),
  ...[1e26, 1e28, 1e30, 1e32].map((cost) => ({ cost, tier: 2 })),
];
/** VIP couches (tier 2). */
export const VIP_COSTS = [3e26, 1e29, 3e31, 1e34];

/** Waiters: price (units) of each hire. */
export const WAITER_COSTS: { cost: number; tier: number }[] = [
  { cost: 1e8, tier: 1 },
  { cost: 1e12, tier: 1 },
  { cost: 3e15, tier: 1 },
  { cost: 1e27, tier: 2 },
  { cost: 1e30, tier: 2 },
  { cost: 1e33, tier: 2 },
];

/** Premium coals: level L+1 costs base × growth^L units; every customer pays more. */
export const COAL = { base: 5, growth: 1.12, per: 0.1 };

export type ShishaUpgId = 'stay' | 'tip' | 'lounge';

export interface ShishaUpgDef {
  id: ShishaUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
  /** Lifetime Puffs (units) before it shows up. */
  unlock: number;
}

export const SHISHA_UPGRADES: ShishaUpgDef[] = [
  { id: 'stay', name: 'Comfy Cushions', icon: '🛋️', desc: 'Customers stay 20% longer per level (and pay the whole time).', base: 500, growth: 30, max: 10, tier: 1, unlock: 100 },
  { id: 'tip', name: 'Charm School', icon: '😎', desc: 'Schneider’s charm: tips +10% of the bill per level.', base: 2000, growth: 40, max: 10, tier: 1, unlock: 500 },
  { id: 'lounge', name: 'Famous Lounge', icon: '🌟', desc: 'Everyone wants in. Every customer pays ×2 per level.', base: 1e29, growth: 1e3, max: 10, tier: 2, unlock: 0 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Corner Lounge',
  2: 'VIP Nights',
};

export const SHISHA_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'shisha.neon',
    game: 'shisha',
    name: 'Neon Sign',
    icon: '🌃',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'puffs',
    base: 250 * PUFF_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'shisha.latenight',
    game: 'shisha',
    name: 'Late Night License',
    icon: '🌙',
    desc: 'Offline efficiency +1%',
    currency: 'puffs',
    base: 80 * PUFF_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'shisha.coalstock',
    game: 'shisha',
    name: 'Coal Stockpile',
    icon: '🔥',
    desc: 'Max offline time +10 min',
    currency: 'puffs',
    base: 50 * PUFF_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];

/** Faces for customers (picked by id). */
export const FACES = ['🧔', '👩', '🧑', '👨‍🦱', '👩‍🦰', '👱', '🧑‍🦲', '👩‍🦱', '👨', '🧕', '👴', '👵', '🧑‍🦰', '👱‍♀️'];

/** Schneider's lines when a customer tips well. */
export const SCHNEIDER_SAYS = ['Yalla, enjoy!', 'Best clouds in town.', 'Another happy customer.', 'Smooth, right?', 'On the house. Just kidding.'];
