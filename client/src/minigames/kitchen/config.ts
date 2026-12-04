import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Roni's Grape Leaves: stuffed grape leaves, rolled by hand.
 *
 * Roll a leaf on the board: lay it, spoon the filling (hold, and let go in the green band), fold the
 * sides, then roll it with three taps on the beat. Three on the beat make a Perfect roll, a tight
 * cigar. Rolls go into the pot of the recipe on the board; a full pot cooks, then you flip it onto
 * the platter (tap when the plate is level). Every recipe has its own pot. Grandmas sit at the long
 * table and roll into every pot at their own pace and grade; the Stove Timer cooks full pots and
 * the Grandkids flip them. A new recipe opens once a grandma tastes three of your Perfect rolls.
 * Friday Rush is the boost.
 *
 * Prices are written in "units" of this many Rolls: about one Loose roll of the classic recipe,
 * for a typical player when the kitchen opens (villa stage 11).
 */
export const ROLLS_UNIT = 1e79;

/** Rolls in a full pot (and on the tray waiting for the next one). */
export const POT_SIZE = 12;
/** Seconds a full pot simmers. */
export const COOK_SEC = 20;

/** What each grade of roll is worth. */
export type Grade = 'perfect' | 'good' | 'loose' | 'burst';
export const GRADES: Grade[] = ['perfect', 'good', 'loose', 'burst'];
export const GRADE_WORTH: Record<Grade, number> = { perfect: 2, good: 1.4, loose: 1, burst: 0 };
export const GRADE_NAME: Record<Grade, string> = { perfect: 'Perfect', good: 'Good', loose: 'Loose', burst: 'Burst' };

/** The filling: hold to spoon it, at this much of a full leaf per second. Let go inside the band. */
export const FILL_RATE = 0.75;
export const FILL_BAND: [number, number] = [0.55, 0.8];
/** Coring a vegetable (tier 2): hold to hollow it out; past 1 it tears. */
export const CORE_RATE = 0.8;
export const CORE_BAND: [number, number] = [0.5, 0.85];
/** A torn leaf turns up this often; rolled anyway, it bursts half the time. */
export const TORN_CHANCE = 1 / 8;
export const TORN_BURST = 0.5;

/** Rolling: the tightness ring takes RING_SEC to close; a tap within the beat window is on the beat. */
export const ROLL_TURNS = 3;
export const RING_SEC = 0.9;
export const BEAT_WINDOW = 0.22;

/** The flip: a clean one pays this much more. */
export const FLIP_BONUS = 0.25;
/** The plate tilts back and forth this fast (seconds per swing) and this far; within CLEAN_DEG it's level. */
export const FLIP_SWING_SEC = 1.6;
export const FLIP_TILT_DEG = 30;
export const CLEAN_DEG = 7;
/** The Grandkids flip cleanly this often. */
export const GRANDKIDS_CLEAN = 0.5;

/** Perfect rolls in a row by hand: every STREAK_EVERY adds this much to the pot they land in. */
export const STREAK_EVERY = 5;
export const STREAK_BONUS = 0.1;

/** Savta tastes a new recipe: roll this many Perfects of it in this long to open it. */
export const TASTE_NEED = 3;
export const TASTE_SEC = 30;

/** Savta's Recipe Book: every page (a full pot of Perfects in a row by hand) and every grandma's secret: +this. */
export const BOOK_BONUS = 0.05;

export type RecipeKind = 'leaf' | 'veg';

export interface RecipeDef {
  id: string;
  name: string;
  icon: string;
  tier: number;
  /** Rolls per worth point at level 1, before boosts (the classic is 1). */
  value: number;
  /** Price in units (0 = the first one), and lifetime Rolls (units) before it's offered. */
  cost: number;
  unlock: number;
  /** First Bigger Pot price in units (it grows by POT_GROWTH each level). */
  pot: number;
  /** Rolled in a leaf (lay, fill, fold, roll) or a hollowed vegetable (pick, core, fill, pack). */
  kind: RecipeKind;
  flavor: string;
}

type Row = [id: string, name: string, icon: string, tier: number, value: number, cost: number, unlock: number, pot: number, kind: RecipeKind, flavor: string];

const ROWS: Row[] = [
  ['classic', 'Classic Rice & Herbs', '🍋', 1, 1, 0, 0, 6, 'leaf', "Rice, parsley, mint and lots of lemon. Roni's signature."],
  ['tomato', 'Tomato & Rice', '🍅', 1, 4, 3000, 900, 150, 'leaf', 'Cooked in grated tomato until the rice goes sweet.'],
  ['lamb', 'Lamb & Allspice', '🥩', 1, 16, 3e8, 1e8, 1.5e7, 'leaf', 'Minced lamb, rice and a pinch of allspice. Shabbat food.'],
  ['sweet', 'Iraqi Sweet & Sour', '🍯', 1, 64, 1e12, 3e11, 5e10, 'leaf', 'Silan and lemon in the pot. Savta Naima will taste it twice.'],
  ['pinenut', 'Pine Nuts & Raisins', '🌰', 1, 256, 1e13, 3e12, 5e11, 'leaf', 'Toasted pine nuts and raisins for weddings and holidays.'],
  ['cabbage', 'Cabbage Rolls', '🥬', 2, 1024, 3e14, 1e14, 1.5e13, 'leaf', "Eli's cabbages, finally put to good use."],
  ['onion', 'Stuffed Onions', '🧅', 2, 4096, 3e16, 1e16, 1.5e15, 'leaf', 'Each onion layer rolled around the filling, then caramelised.'],
  ['pepper', 'Stuffed Peppers', '🫑', 2, 16384, 3e18, 1e18, 1.5e17, 'veg', 'Red, yellow and green, packed tight with rice.'],
  ['kousa', 'Kousa', '🥒', 2, 65536, 3e20, 1e20, 1.5e19, 'veg', 'Little zucchini, cored thin as paper.'],
  ['mahshi', "Savta's Mixed Mahshi Pot", '🫕', 2, 262144, 3e22, 1e22, 1.5e21, 'veg', 'Everything in one pot, flipped onto the biggest platter in the house.'],
];

export const RECIPES: RecipeDef[] = ROWS.map(([id, name, icon, tier, value, cost, unlock, pot, kind, flavor]) => ({ id, name, icon, tier, value, cost, unlock, pot, kind, flavor }));
export const recipeDef = (id: string): RecipeDef => RECIPES.find((r) => r.id === id) ?? RECIPES[0];
export const POT_GROWTH = 1.15;

/** What the pots sit on: each replaces the last and multiplies every pot. */
export const COOKWARE: { name: string; icon: string; mult: number; cost: number; tier: number }[] = [
  { name: 'Camping Burner', icon: '🔥', mult: 1, cost: 0, tier: 1 },
  { name: 'Enamel Pot', icon: '🍲', mult: 1.5, cost: 9000, tier: 1 },
  { name: 'Copper Pot', icon: '🥘', mult: 2.25, cost: 3e10, tier: 1 },
  { name: "Savta's Ancient Pot", icon: '🫕', mult: 3.4, cost: 3e12, tier: 1 },
  { name: 'Clay Taboon', icon: '🧱', mult: 5, cost: 3e17, tier: 2 },
  { name: 'Restaurant Range', icon: '🏭', mult: 7.5, cost: 3e21, tier: 2 },
];

export type GrandmaId = 'mazal' | 'rivka' | 'naima' | 'raya' | 'shoshana';

export interface GrandmaDef {
  id: GrandmaId;
  name: string;
  from: string;
  /** Seconds per roll, and the grade she rolls. */
  every: number;
  grade: Grade;
  cost: number;
  tier: number;
  says: string;
  secret: string;
  desc: string;
  /** Her look (see GrandmaSvg): hair, headscarf (or none), glasses. */
  hair: string;
  scarf?: string;
  glasses?: boolean;
}

/** The long table: each grandma rolls into every pot on the stove at her own pace. */
export const GRANDMAS: GrandmaDef[] = [
  {
    id: 'mazal',
    name: 'Savta Mazal',
    from: 'Moroccan',
    every: 12,
    grade: 'good',
    cost: 75,
    tier: 1,
    says: "Eat, eat! You're too thin.",
    secret: 'A spoon of the cooking water goes back over the top. Always.',
    desc: 'Steady as a clock: a Good roll every 12s.',
    hair: '#d9d4cc',
    scarf: '#c2410c',
  },
  {
    id: 'rivka',
    name: 'Nona Rivka',
    from: 'Turkish',
    every: 20,
    grade: 'perfect',
    cost: 3e5,
    tier: 1,
    says: 'Thinner. Thinner!',
    secret: 'Lay the leaf shiny side down, veins up.',
    desc: 'Pencil-thin Perfect rolls, one every 20s.',
    hair: '#f1efe9',
    glasses: true,
  },
  {
    id: 'naima',
    name: 'Savta Naima',
    from: 'Iraqi',
    every: 15,
    grade: 'good',
    cost: 3e9,
    tier: 1,
    says: 'More silan. No, more.',
    secret: 'A spoon of silan and a whole lemon: sweet and sour, never one or the other.',
    desc: 'A Good roll every 15s, and hers count double in the Iraqi Sweet & Sour.',
    hair: '#3a3330',
    scarf: '#1d4ed8',
  },
  {
    id: 'raya',
    name: 'Babushka Raya',
    from: 'Romanian',
    every: 6,
    grade: 'loose',
    cost: 3e10,
    tier: 1,
    says: 'In my day we used cabbage.',
    secret: 'A plate on top of the pot, so nothing unrolls.',
    desc: 'Fast and loose: a Loose roll every 6s.',
    hair: '#e6e1d8',
    scarf: '#be185d',
    glasses: true,
  },
  {
    id: 'shoshana',
    name: 'Savta Shoshana',
    from: 'Kurdish',
    every: 10,
    grade: 'good',
    cost: 3e15,
    tier: 2,
    says: 'Sit. I will show them all how it is done.',
    secret: 'Chard leaves, sour plums, and patience.',
    desc: "A Good roll every 10s, and Grandma's Council: every grandma rolls one grade better.",
    hair: '#cfc8bd',
    scarf: '#15803d',
  },
];
export const grandmaDef = (id: GrandmaId): GrandmaDef => GRANDMAS.find((g) => g.id === id)!;

export type HelperId = 'timer' | 'grandkids';

/** The kitchen helpers take the last two steps over, in every pot. */
export const HELPERS: { id: HelperId; name: string; icon: string; step: string; desc: string; cost: number }[] = [
  { id: 'timer', name: 'Stove Timer', icon: '⏲️', step: 'Cook the full pots', desc: 'Puts every full pot on to cook.', cost: 1500 },
  {
    id: 'grandkids',
    name: 'The Grandkids',
    icon: '🧒',
    step: 'Flip and serve',
    desc: `Flip every cooked pot onto the platter (clean ${Math.round(GRANDKIDS_CLEAN * 100)}% of the time; they're still learning).`,
    cost: 6000,
  },
];

export type KitchenUpgId = 'mint' | 'lemon' | 'brine' | 'spoon' | 'pressure' | 'gossip' | 'vineyard' | 'platter';

export interface KitchenUpgDef {
  id: KitchenUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const KITCHEN_UPGRADES: KitchenUpgDef[] = [
  { id: 'mint', name: 'Fresh Mint', icon: '🌿', desc: 'Every pot +25% per level.', base: 300, growth: 30, max: 10, tier: 1 },
  { id: 'lemon', name: 'Lemon Squeeze', icon: '🍋', desc: 'Every pot +25% per level. More lemon is always the answer.', base: 3e4, growth: 30, max: 10, tier: 1 },
  { id: 'brine', name: 'Brined Leaves', icon: '🫙', desc: 'Soft leaves: the beat window is 15% wider per level.', base: 900, growth: 100, max: 4, tier: 1 },
  { id: 'spoon', name: 'Wooden Spoon', icon: '🥄', desc: 'The filling comes out 12% slower per level, so it’s easier to stop in the band.', base: 900, growth: 100, max: 3, tier: 1 },
  { id: 'pressure', name: 'Pressure Lid', icon: '♨️', desc: 'Pots cook 10% faster per level.', base: 3000, growth: 100, max: 5, tier: 1 },
  { id: 'gossip', name: 'Tea & Gossip', icon: '🫖', desc: 'Grandmas roll 10% faster per level. Did you hear about Benel’s computer?', base: 3000, growth: 100, max: 5, tier: 1 },
  { id: 'vineyard', name: 'Family Vineyard', icon: '🍇', desc: 'Every pot ×1.5 per level: leaves picked that morning.', base: 3e15, growth: 100, max: 10, tier: 2 },
  { id: 'platter', name: 'Silver Platter', icon: '🍽️', desc: 'Clean flips pay +25% more per level.', base: 3e17, growth: 1000, max: 4, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: "Savta's Kitchen",
  2: 'The Mahshi Table',
};

/** What the grandmas chat about at the table (pure flavour). */
export const GOSSIP: string[] = [
  "Did you see Benel's computer? It glows like a wedding.",
  'Skuchi says the casino is "a family business". Which family?',
  'Eli brought cabbages again. We have a whole cellar of cabbages.',
  'Ido had a party until four in the morning. Again.',
  'Daniella says the house rules are legally binding. Ha!',
  'Artyum and Nastia saw a leopard. Without a camera, it didn’t happen.',
  'Amit painted me. I look like a lemon.',
  'Avramoon wants to send a pot of these to the moon.',
  'Irit filmed my hands rolling. Now I am famous, apparently.',
  'Schneider asked for the recipe. I told him: never.',
];

export const KITCHEN_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'kitchen.catering',
    game: 'kitchen',
    name: 'Catering for the Villa',
    icon: '🍱',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'rolls',
    base: 750 * ROLLS_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'kitchen.freezer',
    game: 'kitchen',
    name: 'Freezer Full of Rolls',
    icon: '🧊',
    desc: 'Offline efficiency +1%',
    currency: 'rolls',
    base: 240 * ROLLS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'kitchen.tupperware',
    game: 'kitchen',
    name: "Savta's Tupperware",
    icon: '🥡',
    desc: 'Max offline time +10 min',
    currency: 'rolls',
    base: 150 * ROLLS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
