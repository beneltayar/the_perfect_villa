import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Avramoon's Space Agency: a tap-to-fly rocket game.
 *
 * Launch, then tap as fast as you can: every tap opens the throttle, and it slowly closes again on
 * its own. The rocket burns until the tank is empty, coasts, then parachutes home. Every km flown
 * pays Moon Miles. Rocket parts make it faster; satellites dropped off in orbit give a temporary,
 * capped boost; the launch crew and the autopilot fly it for you while you're away.
 *
 * Prices are written in "units" of this many Moon Miles: about one km flown, for a typical player
 * when the agency opens (villa stage 7).
 */
export const MILES_UNIT = 3e50;

/** km/s at full throttle with the starting parts. A first flight tops out just short of space. */
export const BASE_SPEED = 10;

/** Flight phases, in seconds. */
export const COUNTDOWN_SEC = 1.5;
export const BURN_SEC = 8;
export const COAST_SEC = 5;
/** Speed halves about every 1.4s once the engine cuts out. */
export const COAST_TAU = 2;
export const DESCENT_SEC = 4;

/** Each tap adds this much throttle; it slides back toward the floor at this rate (per second, exponential). */
export const TAP_GAIN = 0.2;
export const THROTTLE_DECAY = 1.2;
/** An untouched rocket still burns at this throttle. */
export const IDLE_THROTTLE = 0.15;

/** Satellites: each one in orbit adds this much to Moon Miles, for this long. */
export const SAT_BOOST = 0.5;
export const SAT_LIFE = 180;

export interface Engine {
  id: string;
  name: string;
  icon: string;
  tier: number;
  /** Speed × this. */
  value: number;
  /** Price in units (0 = the one you start with). */
  cost: number;
  /** Lifetime Moon Miles (units) before it shows up. */
  unlock: number;
  flavor: string;
  /** Flame colours (outer, inner). */
  flame: [string, string];
}

type Row = [id: string, name: string, icon: string, flavor: string, outer: string, inner: string];

const TIER1: Row[] = [
  ['bottle', 'Bottle Rocket', '🍾', 'Vinegar, baking soda and pure confidence.', '#fb923c', '#fde68a'],
  ['hobby', 'Hobby Motor', '🧨', 'Ordered online. Shipping took longer than the flight.', '#f97316', '#fef08a'],
  ['kerosene', 'Kerosene Kicker', '🛢️', 'Smells like a barbecue. Goes much higher.', '#ef4444', '#fdba74'],
  ['turbo', 'Twin Turbopump', '🌀', 'Two pumps, twice the noise.', '#f43f5e', '#fcd34d'],
  ['cabbage', 'Cabbage Gas Engine', '🥬', 'Runs on what Eli leaves behind. Do not ask.', '#84cc16', '#ecfccb'],
  ['hydrolox', 'Hydrolox Heavy', '💧', 'Hydrogen and oxygen. The exhaust is just steam.', '#60a5fa', '#e0f2fe'],
];
const TIER2: Row[] = [
  ['ion', 'Ion Drive', '⚡', 'A gentle push that never stops.', '#38bdf8', '#cffafe'],
  ['fusion', 'Fusion Torch', '☀️', 'A tiny sun, bolted to the bottom.', '#facc15', '#ffffff'],
  ['antimatter', 'Antimatter Kick', '🌌', 'Handle with care. Actually, do not handle it.', '#c084fc', '#f5d0fe'],
  ['warp', 'Warp Coil', '💫', 'Folds space so the Moon comes to you.', '#f0abfc', '#ffffff'],
];

/** Each engine flies ×100 faster than the one before. */
const ENGINE_COSTS = [0, 1e6, 3e11, 1e17, 3e20, 1e23, 3e29, 1e33, 3e36, 1e40];
const make = (r: Row, i: number, tier: number): Engine => {
  const [id, name, icon, flavor, outer, inner] = r;
  return { id, name, icon, tier, flavor, flame: [outer, inner], value: 100 ** i, cost: ENGINE_COSTS[i], unlock: 0.4 * ENGINE_COSTS[i] };
};
export const ENGINES: Engine[] = [...TIER1.map((r, i) => make(r, i, 1)), ...TIER2.map((r, i) => make(r, i + TIER1.length, 2))];

export interface Fins {
  id: string;
  name: string;
  tier: number;
  mult: number;
  cost: number;
  color: string;
  edge: string;
}

/** Fins: each set replaces the last and multiplies speed. */
export const FINS: Fins[] = [
  { id: 'cardboard', name: 'Cardboard Fins', tier: 1, mult: 1, cost: 0, color: '#c8a36a', edge: '#8a6a3a' },
  { id: 'plywood', name: 'Plywood Fins', tier: 1, mult: 4, cost: 1e4, color: '#e3b778', edge: '#a16207' },
  { id: 'aluminium', name: 'Aluminium Fins', tier: 1, mult: 16, cost: 3e13, color: '#cbd5e1', edge: '#64748b' },
  { id: 'carbon', name: 'Carbon Fibre Fins', tier: 1, mult: 64, cost: 1e19, color: '#334155', edge: '#0f172a' },
  { id: 'titanium', name: 'Titanium Fins', tier: 2, mult: 256, cost: 1e30, color: '#a8a29e', edge: '#f59e0b' },
  { id: 'graphene', name: 'Graphene Fins', tier: 2, mult: 1024, cost: 1e37, color: '#1e1b4b', edge: '#22d3ee' },
];

/** Strap-on boosters: the n-th one's price (units) and tier. Each adds +1× to speed. */
export const BOOSTER_COSTS: { cost: number; tier: number }[] = [
  ...[20, 500, 2e4, 1e6, 1e8, 1e10, 3e12, 1e15, 1e17, 3e18].map((cost) => ({ cost, tier: 1 })),
  ...[3e29, 1e32, 3e34, 1e37].map((cost) => ({ cost, tier: 2 })),
];

/** Satellite slots: the first one is the payload bay. */
export const SLOT_COSTS: { cost: number; tier: number }[] = [
  { cost: 1e7, tier: 1 },
  { cost: 1e14, tier: 1 },
  { cost: 3e19, tier: 1 },
  { cost: 1e30, tier: 2 },
  { cost: 1e35, tier: 2 },
];

/** The launch crew: relaunches by itself whenever the pad is free. */
export const AUTO_LAUNCH_COST = 1e11;

/** Autopilot levels: each one holds the throttle at least this open, and deploys satellites for you. */
export const AUTOPILOT: { cost: number; tier: number; floor: number }[] = [
  { cost: 1e16, tier: 1, floor: 0.3 },
  { cost: 1e21, tier: 1, floor: 0.5 },
  { cost: 1e31, tier: 2, floor: 0.7 },
  { cost: 1e35, tier: 2, floor: 0.8 },
  { cost: 1e39, tier: 2, floor: 0.9 },
];

/** Rocket fuel grade: level L+1 costs base × growth^L units; every level burns hotter. */
export const FUEL = { base: 5, growth: 1.12, per: 0.1 };

export type SpaceUpgId = 'tank' | 'nose' | 'orbit' | 'sponsor';

export interface SpaceUpgDef {
  id: SpaceUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
  /** Lifetime Moon Miles (units) before it shows up. */
  unlock: number;
  /** Which tab sells it. */
  tab: 'hangar' | 'control';
}

export const SPACE_UPGRADES: SpaceUpgDef[] = [
  { id: 'tank', name: 'Bigger Tanks', icon: '⛽', desc: 'The engine burns 10% longer per level.', base: 500, growth: 100, max: 10, tier: 1, unlock: 100, tab: 'hangar' },
  { id: 'nose', name: 'Pointy Nose Cone', icon: '🔺', desc: 'Less drag: +20% speed per level.', base: 3000, growth: 200, max: 10, tier: 1, unlock: 1000, tab: 'hangar' },
  { id: 'orbit', name: 'Higher Orbits', icon: '🛰️', desc: 'Satellites stay up 50% longer per level.', base: 1e8, growth: 1e3, max: 5, tier: 1, unlock: 0, tab: 'control' },
  { id: 'sponsor', name: 'Billionaire Sponsors', icon: '💼', desc: 'Every km pays ×2 per level.', base: 1e31, growth: 1e3, max: 10, tier: 2, unlock: 0, tab: 'control' },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Garage Rocketry',
  2: 'Deep Space',
};

export const SPACE_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'space.broadcast',
    game: 'space',
    name: 'Live Broadcast',
    icon: '📺',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'miles',
    base: 250 * MILES_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'space.nightshift',
    game: 'space',
    name: 'Night Shift',
    icon: '🌃',
    desc: 'Offline efficiency +1%',
    currency: 'miles',
    base: 80 * MILES_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'space.spares',
    game: 'space',
    name: 'Spare Fuel Tanks',
    icon: '🧯',
    desc: 'Max offline time +10 min',
    currency: 'miles',
    base: 50 * MILES_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];

/** Things you fly past, in km from the pad. */
export const LANDMARKS: { km: number; name: string; icon: string }[] = [
  { km: 11, name: 'the planes', icon: '✈️' },
  { km: 100, name: 'the edge of space', icon: '🌌' },
  { km: 408, name: 'the space station', icon: '🛰️' },
  { km: 35786, name: 'the TV satellites', icon: '📡' },
  { km: 384400, name: 'the Moon', icon: '🌕' },
  { km: 5.5e7, name: 'Mars', icon: '🔴' },
  { km: 6.3e8, name: 'Jupiter', icon: '🪐' },
  { km: 5.9e9, name: 'Pluto', icon: '🥶' },
  { km: 2.4e10, name: 'the oldest space probe', icon: '📼' },
  { km: 4e13, name: 'the nearest star', icon: '⭐' },
  { km: 2.6e17, name: 'the middle of the galaxy', icon: '🌀' },
  { km: 2.4e19, name: 'the next galaxy over', icon: '🌌' },
  { km: 4.4e23, name: 'the edge of the universe', icon: '🧱' },
  { km: 1e30, name: 'the universe next door', icon: '🚪' },
  { km: 1e40, name: 'where maps stop', icon: '🗺️' },
  { km: 1e55, name: "Avramoon's ego", icon: '😎' },
];

/** Avramoon's lines on a new record. */
export const AVRAMOON_SAYS = [
  'One small click for a man!',
  'Houston, we have a record.',
  'To the Moon! Then a bit further.',
  'Next stop: higher.',
  'Space agencies hate this one trick.',
  'Write that down. Actually, frame it.',
];
