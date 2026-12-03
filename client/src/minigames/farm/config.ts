import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Eli's Cabbage Farm: plant, water and harvest cabbages on a grid.
 *
 * A crop grows only while its soil is wet. Watering by hand lasts WET_SEC; a sprinkler takes a
 * tile and keeps the 8 tiles around it wet for good. Ripe cabbages wait to be harvested (by hand,
 * or by the Basket), and an empty tile waits to be planted (by hand, or by the Seed Drill).
 *
 * Varieties touching each other (the 8 tiles around) interact: some boost their neighbours, some
 * love company, some want variety. A tile earns value × (1 + bonuses) × multipliers × speed.
 *
 * Prices are written in "units" of this many Cabbages: about a second of one Green Cabbage's
 * harvest for a typical player when the farm opens (villa stage 5). Fixed, so stronger players
 * simply get there sooner.
 */
export const CABBAGE_UNIT = 3e34;

/** Seconds a hand-watered tile stays wet. */
export const WET_SEC = 20;
/** Sometimes a cabbage comes out giant. */
export const GIANT_CHANCE = 0.05;
export const GIANT_MULT = 5;
export const GIANT_EXPECTED = 1 - GIANT_CHANCE + GIANT_CHANCE * GIANT_MULT;

export type Rule =
  | { kind: 'plain' }
  /** Every crop of another kind touching it earns +add. */
  | { kind: 'friendly'; add: number }
  /** Crops touching it grow +add faster. */
  | { kind: 'tall'; add: number }
  /** +add for each crop of its own kind touching it. */
  | { kind: 'cozy'; add: number }
  /** +add for each different kind of crop touching it. */
  | { kind: 'curious'; add: number }
  /** +add for each Green Cabbage touching it. */
  | { kind: 'mini'; add: number }
  /** Crops of other kinds touching it earn +add. */
  | { kind: 'superfood'; add: number }
  /** +add for each crop touching it. */
  | { kind: 'crowd'; add: number }
  /** ×mult for each different kind touching it. */
  | { kind: 'fractal'; mult: number }
  /** Crops touching it earn ×mult. */
  | { kind: 'royal'; mult: number };

export interface Variety {
  id: string;
  name: string;
  tier: number;
  /** Cabbages per second while it grows (in units), before bonuses. */
  value: number;
  /** Seconds to grow at normal speed. */
  grow: number;
  /** One-time price to learn it, in units (0 = known from the start). */
  cost: number;
  /** Lifetime Cabbages (in units) before Eli has the seeds. */
  unlock: number;
  rule: Rule;
  /** What the rule does, in words. */
  ruleText: string;
  flavor: string;
  /** Drawing style and colours (see CropSvg). */
  look: { shape: 'round' | 'tall' | 'crinkly' | 'bulb' | 'sprouts' | 'frilly' | 'cauli' | 'cone' | 'crown'; fill: string; dark: string };
}

type Row = Omit<Variety, 'tier' | 'value' | 'cost' | 'unlock'>;

// Easy to hard. Each one is worth ×100 more; seeds cost ×10,000 more in the Patch and far more in the
// Empire, where the rest of the villa grows slowly and the varieties carry the farm.
const TIER1: Row[] = [
  {
    id: 'green',
    name: 'Green Cabbage',
    grow: 5,
    rule: { kind: 'plain' },
    ruleText: 'No tricks. Just cabbage.',
    flavor: "Eli's first love. Crunchy, honest, round.",
    look: { shape: 'round', fill: '#9be36b', dark: '#4e9a2f' },
  },
  {
    id: 'red',
    name: 'Red Cabbage',
    grow: 7,
    rule: { kind: 'friendly', add: 0.5 },
    ruleText: 'Friendly: every crop of another kind touching it earns +50%.',
    flavor: 'Purple, actually. Nobody tells it.',
    look: { shape: 'round', fill: '#b06ad9', dark: '#6b2f93' },
  },
  {
    id: 'napa',
    name: 'Napa Cabbage',
    grow: 6,
    rule: { kind: 'tall', add: 0.3 },
    ruleText: 'Tall: crops touching it grow 30% faster.',
    flavor: 'Long, pale and destined for kimchi.',
    look: { shape: 'tall', fill: '#e8f5a8', dark: '#8fbf3a' },
  },
  {
    id: 'savoy',
    name: 'Savoy Cabbage',
    grow: 9,
    rule: { kind: 'cozy', add: 0.5 },
    ruleText: 'Cozy: +50% for each Savoy touching it.',
    flavor: 'Crinkly and clingy. Plant them in a huddle.',
    look: { shape: 'crinkly', fill: '#6fbf4a', dark: '#2f6f22' },
  },
  {
    id: 'kohlrabi',
    name: 'Kohlrabi',
    grow: 11,
    rule: { kind: 'curious', add: 0.6 },
    ruleText: 'Curious: +60% for each different kind of crop touching it.',
    flavor: 'An alien turnip that is secretly a cabbage.',
    look: { shape: 'bulb', fill: '#c9a0f0', dark: '#7a4fb0' },
  },
  {
    id: 'brussels',
    name: 'Brussels Sprouts',
    grow: 13,
    rule: { kind: 'mini', add: 1 },
    ruleText: 'Mini-me: +100% for each Green Cabbage touching it.',
    flavor: 'Tiny cabbages that look up to the big ones.',
    look: { shape: 'sprouts', fill: '#7ed957', dark: '#3d8a2a' },
  },
];

const TIER2: Row[] = [
  {
    id: 'kale',
    name: 'Kale',
    grow: 16,
    rule: { kind: 'superfood', add: 0.6 },
    ruleText: 'Superfood: crops of other kinds touching it earn +60%.',
    flavor: 'Eli pretends to like it. The other crops actually do.',
    look: { shape: 'frilly', fill: '#6cc07a', dark: '#2a6b40' },
  },
  {
    id: 'cauli',
    name: 'Cauliflower',
    grow: 19,
    rule: { kind: 'crowd', add: 0.4 },
    ruleText: 'Crowd-pleaser: +40% for each crop touching it.',
    flavor: 'A cloud that grew in the dirt.',
    look: { shape: 'cauli', fill: '#fff6dc', dark: '#7fbf5a' },
  },
  {
    id: 'romanesco',
    name: 'Romanesco',
    grow: 23,
    rule: { kind: 'fractal', mult: 1.5 },
    ruleText: 'Fractal: ×1.5 for each different kind of crop touching it.',
    flavor: 'Spirals all the way down.',
    look: { shape: 'cone', fill: '#a6e05a', dark: '#5a9a24' },
  },
  {
    id: 'golden',
    name: 'Golden Cabbage',
    grow: 28,
    rule: { kind: 'royal', mult: 2 },
    ruleText: 'Royal: every crop touching it earns ×2.',
    flavor: 'The cabbage of legend. Eli has dreamed of it since he was six.',
    look: { shape: 'crown', fill: '#ffd34d', dark: '#c48a10' },
  },
];

const SEED_COSTS = [0, 5e5, 5e9, 5e13, 5e17, 5e20, 1e26, 3e29, 1e33, 3e36];
const make = (r: Row, i: number, tier: number): Variety => ({ ...r, tier, value: 100 ** i, cost: SEED_COSTS[i], unlock: 0.4 * SEED_COSTS[i] });

export const VARIETIES: Variety[] = [...TIER1.map((r, i) => make(r, i, 1)), ...TIER2.map((r, i) => make(r, i + TIER1.length, 2))];
export const variety = (id: string): Variety => VARIETIES.find((v) => v.id === id)!;

/** The field is a fixed 8×8 grid; land level decides how much of it you own. */
export const GRID = 8;
export const LAND_MAX = { 1: 6, 2: 10 } as Record<number, number>;
export function landSize(level: number): { w: number; h: number } {
  return { w: 3 + Math.ceil(level / 2), h: 3 + Math.floor(level / 2) };
}
/** Price (units) of land level k+1. */
export const LAND_COSTS = [30, 1e3, 1e5, 1e8, 1e11, 1e15, 1e27, 1e30, 1e33, 1e36];

/** Sprinklers: price (units) of the n-th one and when they show up. */
export const SPRINKLER_UNLOCK = 300;
export const SPRINKLER_COSTS = [200, 3e3, 5e4, 1e6, 3e7, 1e9, 3e10, 1e12, 1e26, 3e29, 1e33, 3e36];

/** Feeding Eli: level L+1 costs EAT.base × EAT.growth^L units; he boosts every crop. */
export const EAT = { base: 5, growth: 1.12, per: 0.1 };

export type FarmUpgId = 'fert' | 'basket' | 'drill' | 'hoe' | 'sun';

export interface FarmUpgDef {
  id: FarmUpgId;
  name: string;
  icon: string;
  desc: string;
  /** In units. */
  base: number;
  growth: number;
  max: number;
  tier: number;
  /** Lifetime Cabbages (units) before it shows up. */
  unlock: number;
}

export const FARM_UPGRADES: FarmUpgDef[] = [
  { id: 'basket', name: 'Harvest Basket', icon: '🧺', desc: 'Ripe cabbages roll into the basket by themselves.', base: 3e9, growth: 1, max: 1, tier: 1, unlock: 1e9 },
  { id: 'drill', name: 'Seed Drill', icon: '🌱', desc: 'A harvested tile replants the same seed by itself.', base: 1e14, growth: 1, max: 1, tier: 1, unlock: 3e13 },
  { id: 'fert', name: 'Compost Heap', icon: '💩', desc: 'Every crop earns ×1.5 per level.', base: 1000, growth: 100, max: 15, tier: 1, unlock: 300 },
  { id: 'sun', name: 'Grow Lights', icon: '☀️', desc: 'Every crop grows 20% faster per level.', base: 1e29, growth: 1e3, max: 10, tier: 2, unlock: 0 },
  { id: 'hoe', name: 'Golden Hoe', icon: '⛏️', desc: 'Every crop earns ×2 per level.', base: 1e30, growth: 1e3, max: 10, tier: 2, unlock: 0 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Backyard Patch',
  2: 'Brassica Empire',
};

export const FARM_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'farm.market',
    game: 'farm',
    name: 'Farmers Market',
    icon: '🧺',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'cabbage',
    base: 250 * CABBAGE_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'farm.scarecrow',
    game: 'farm',
    name: 'Night Scarecrow',
    icon: '🎃',
    desc: 'Offline efficiency +1%',
    currency: 'cabbage',
    base: 80 * CABBAGE_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'farm.cellar',
    game: 'farm',
    name: 'Root Cellar',
    icon: '🪣',
    desc: 'Max offline time +10 min',
    currency: 'cabbage',
    base: 50 * CABBAGE_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];

/** Things Eli says when you feed him. */
export const ELI_SAYS = [
  'Nom.',
  'CRUNCH.',
  'Still hungry.',
  'Best. Cabbage. Ever.',
  'Just one more…',
  'Is there… more cabbage?',
  'Mmmf. Leafy.',
  'I could eat this forever.',
  'Coleslaw? No. Raw.',
  'This one had a nice personality.',
];
