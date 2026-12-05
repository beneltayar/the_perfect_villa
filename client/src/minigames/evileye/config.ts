import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Yanna's Evil Eye Removal: salt on the stove, and the shapes it burns into.
 *
 * A client sits down with a complaint. Yanna pinches salt straight onto the burner cap (three pinches), lights it,
 * and catches every grain that pops out (a pop you miss leaves a black spot). Then she reads the
 * shape the burnt salt made (pick the right reading from three cards) and pours it away. Every pop
 * caught and the right reading make a Clear reading. About 1 client in 6 has a Heavy Eye: more
 * pops, triple the pay. Readers at the kitchen table read every service on their own and fill the
 * salt bucket; the Salt Jar pinches for Yanna and the Neighbour's Kid sweeps the burner and empties the
 * bucket. Wedding Season is the boost. Tier 2 brings spirits: a salt circle to close, and dybbuks
 * that throw fake pops.
 *
 * Prices are written in "units" of this many Blessings: about one Burnt reading of the evil eye
 * for a typical player when the game opens (villa stage 13).
 */
export const BLESS_UNIT = 1e88;

/** Three pinches of salt onto the burner cap. */
export const PINCHES = 3;

/** Heating: the pops come out over this long; each one stays catchable for POP_SEC. */
export const HEAT_SEC = 2.4;
export const POP_SEC = 0.9;
/** Pops per reading: a light eye and a Heavy Eye. */
export const POPS = 3;
export const HEAVY_POPS = 5;
/** A Heavy Eye turns up this often and pays × this. */
export const HEAVY_CHANCE = 1 / 6;
export const HEAVY_MULT = 3;
/** The average client, counting Heavy Eyes (what the readers earn on average). */
export const CLIENT_AVG = 1 - HEAVY_CHANCE + HEAVY_CHANCE * HEAVY_MULT;

/** What each grade of reading is worth. */
export type Grade = 'clear' | 'cloudy' | 'burnt';
export const GRADES: Grade[] = ['clear', 'cloudy', 'burnt'];
export const GRADE_WORTH: Record<Grade, number> = { clear: 2, cloudy: 1.4, burnt: 1 };
export const GRADE_NAME: Record<Grade, string> = { clear: 'Clear', cloudy: 'Cloudy', burnt: 'Burnt' };

/** Clear readings in a row by hand: every STREAK_EVERY-th pays × STREAK_MULT ("Tfu tfu tfu!"). */
export const STREAK_EVERY = 5;
export const STREAK_MULT = 1.5;

/** A new service: Yanna's teacher watches until she reads INIT_NEED Clear ones of it in INIT_SEC. */
export const INIT_NEED = 3;
export const INIT_SEC = 30;

/** Yanna's Notebook: a page for every shape read Clear this many times; each page +this. */
export const PAGE_AT = 10;
export const PAGE_BONUS = 0.05;

/** The bucket: the readers' salt waits here (this many readings) until someone pours it away. */
export const BUCKET_SIZE = 20;

/** The shapes the salt burns into, and what Yanna tells the client. */
export interface ShapeDef {
  id: string;
  name: string;
  icon: string;
  reading: string;
}
export const SHAPES: ShapeDef[] = [
  { id: 'eye', name: 'An eye', icon: '👁️', reading: 'Someone envies you. Badly.' },
  { id: 'fish', name: 'A fish', icon: '🐟', reading: 'Luck is coming. The eye is going.' },
  { id: 'snake', name: 'A snake', icon: '🐍', reading: "A friend who isn't a friend." },
  { id: 'hand', name: 'A hamsa', icon: '✋', reading: "You're protected. Mostly." },
  { id: 'heart', name: 'A broken heart', icon: '💔', reading: 'The ex. Obviously the ex.' },
  { id: 'ring', name: 'A ring', icon: '💍', reading: 'A wedding, and a jealous cousin.' },
  { id: 'car', name: 'A car', icon: '🚗', reading: 'The neighbour hates your new car.' },
  { id: 'granny', name: 'An old woman', icon: '👵', reading: "It's your mother-in-law. Sorry." },
];
export const shapeDef = (id: string): ShapeDef => SHAPES.find((x) => x.id === id) ?? SHAPES[0];
/** Cards offered when reading the salt (the right one and two others). */
export const CHOICES = 3;

/** The extra step a service adds: a salt circle to close before heating, and fake pops to leave alone. */
export interface ServiceDef {
  id: string;
  name: string;
  icon: string;
  tier: number;
  /** Blessings per worth point at level 1, before boosts (the evil eye is 1). */
  value: number;
  /** Price in units (0 = the first one), and lifetime Blessings (units) before it's offered. */
  cost: number;
  unlock: number;
  /** First Word of Mouth price in units (it grows by WORD_GROWTH each level). */
  word: number;
  circle: boolean;
  fakes: boolean;
  client: string;
  flavor: string;
}

type Row = [id: string, name: string, icon: string, tier: number, value: number, cost: number, unlock: number, word: number, circle: boolean, fakes: boolean, client: string, flavor: string];

const ROWS: Row[] = [
  ['eye', 'Evil Eye', '🧿', 1, 1, 0, 0, 6, false, false, '🤕', "Headaches, bad luck, a yawn that won't stop. The classic."],
  ['baby', 'Newborn Blessing', '👶', 1, 4, 3000, 900, 150, false, false, '🤱', 'Everyone said the baby was beautiful. Out loud. Now look.'],
  ['bride', 'Bride Before the Wedding', '👰', 1, 16, 3e8, 1e8, 1.5e7, false, false, '👰', 'The happiest day of her life, and every aunt is jealous.'],
  ['shop', 'Shop Cleansing', '🏪', 1, 64, 1e12, 3e11, 5e10, false, false, '🧑‍💼', 'No customers for a week? Somebody looked at the till.'],
  ['car', 'New Car Protection', '🚙', 1, 256, 1e13, 3e12, 5e11, false, false, '😎', 'Brand new, and the neighbour already said "nice car".'],
  ['curse', 'Breaking a Curse', '🪢', 2, 1024, 3e14, 1e14, 1.5e13, false, false, '😰', 'An old curse in a knotted thread. Salt it, then cut it.'],
  ['house', 'House Cleansing', '🏚️', 2, 4096, 3e16, 1e16, 1.5e15, true, false, '🏠', 'Doors that slam by themselves. A salt circle in every room.'],
  ['spirit', 'Banishing Spirits', '👻', 2, 16384, 3e18, 1e18, 1.5e17, true, false, '😱', 'Close the circle and the spirit has nowhere to go but out.'],
  ['dybbuk', 'Dybbuk Removal', '👹', 2, 65536, 3e20, 1e20, 1.5e19, true, true, '🫨', 'He talks back. He throws fake salt. Ignore him and keep going.'],
  ['exorcism', 'The Great Exorcism', '🕯️', 2, 262144, 3e22, 1e22, 1.5e21, true, true, '🧟', 'Seven candles, a shofar and every burner in the house.'],
];

export const SERVICES: ServiceDef[] = ROWS.map(([id, name, icon, tier, value, cost, unlock, word, circle, fakes, client, flavor]) => ({
  id,
  name,
  icon,
  tier,
  value,
  cost,
  unlock,
  word,
  circle,
  fakes,
  client,
  flavor,
}));
export const serviceDef = (id: string): ServiceDef => SERVICES.find((r) => r.id === id) ?? SERVICES[0];
export const WORD_GROWTH = 1.15;

/** The salt on the burner: each replaces the last and multiplies every reading. */
export const SALTS: { name: string; icon: string; mult: number; cost: number; tier: number }[] = [
  { name: 'Table Salt', icon: '🧂', mult: 1, cost: 0, tier: 1 },
  { name: 'Coarse Sea Salt', icon: '🌊', mult: 1.5, cost: 9000, tier: 1 },
  { name: 'Dead Sea Salt', icon: '🏜️', mult: 2.25, cost: 3e10, tier: 1 },
  { name: 'Himalayan Pink Salt', icon: '🏔️', mult: 3.4, cost: 3e12, tier: 1 },
  { name: 'Atlantic Grey Salt', icon: '🌫️', mult: 5, cost: 3e17, tier: 2 },
  { name: "Savta's Blessed Salt", icon: '✨', mult: 7.5, cost: 3e21, tier: 2 },
];

export type ReaderId = 'ruti' | 'simcha' | 'malka' | 'lior' | 'kabbalist';

export interface ReaderDef {
  id: ReaderId;
  name: string;
  icon: string;
  /** Seconds per reading (of every service), and the grade she reads. */
  every: number;
  grade: Grade;
  cost: number;
  tier: number;
  /** This reader reads this service twice as well. */
  double?: string;
  says: string;
  desc: string;
}

/** The kitchen table: each reader does readings of every service on her own. */
export const READERS: ReaderDef[] = [
  {
    id: 'ruti',
    name: 'Doda Ruti',
    icon: '👩‍🦳',
    every: 12,
    grade: 'cloudy',
    cost: 75,
    tier: 1,
    says: 'I also read coffee cups. Just saying.',
    desc: 'The neighbour, always here anyway: a Cloudy reading every 12s.',
  },
  {
    id: 'simcha',
    name: 'Savta Simcha',
    icon: '👵',
    every: 20,
    grade: 'clear',
    cost: 3e5,
    tier: 1,
    says: 'Tfu tfu tfu. Next!',
    desc: 'Taught Yanna everything: a Clear reading every 20s.',
  },
  {
    id: 'malka',
    name: 'Rebbetzin Malka',
    icon: '🧕',
    every: 15,
    grade: 'cloudy',
    cost: 3e9,
    tier: 1,
    double: 'bride',
    says: 'Every bride needs a red string. Every one.',
    desc: 'A Cloudy reading every 15s, and hers count double for brides.',
  },
  {
    id: 'lior',
    name: 'Cousin Lior',
    icon: '🧑‍💻',
    every: 6,
    grade: 'burnt',
    cost: 3e10,
    tier: 1,
    says: 'I learned this on TikTok, it’s basically the same.',
    desc: 'Fast and sloppy: a Burnt reading every 6s.',
  },
  {
    id: 'kabbalist',
    name: 'The Kabbalist from Tzfat',
    icon: '🧙',
    every: 10,
    grade: 'cloudy',
    cost: 3e15,
    tier: 2,
    says: 'The salt does not lie. People lie. Salt, never.',
    desc: 'A Cloudy reading every 10s, and he teaches the table: every reader reads one grade better.',
  },
];
export const readerDef = (id: ReaderId): ReaderDef => READERS.find((g) => g.id === id)!;

export type HelperId = 'jar' | 'kid';

/** The helpers take the dull steps over: the salt in, and the salt out. */
export const HELPERS: { id: HelperId; name: string; icon: string; step: string; desc: string; cost: number }[] = [
  { id: 'jar', name: 'The Salt Jar', icon: '🫙', step: 'Pinch the salt', desc: 'Three pinches land on the burner by themselves, so Yanna goes straight to the pops.', cost: 1500 },
  {
    id: 'kid',
    name: "The Neighbour's Kid",
    icon: '🧒',
    step: 'Sweep it away',
    desc: 'Sweeps the burnt salt off the burner, flushes it (three times) and empties the readers’ bucket, so the table runs by itself.',
    cost: 6000,
  },
];

export type EyeUpgId = 'nazar' | 'hamsa' | 'rue' | 'string' | 'burner' | 'coffee' | 'pan' | 'candles';

export interface EyeUpgDef {
  id: EyeUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const EYE_UPGRADES: EyeUpgDef[] = [
  { id: 'nazar', name: 'Nazar Beads', icon: '🧿', desc: 'Every reading +25% per level.', base: 300, growth: 30, max: 10, tier: 1 },
  { id: 'hamsa', name: 'Hamsa on the Door', icon: '🪬', desc: 'Every reading +25% per level.', base: 3e4, growth: 30, max: 10, tier: 1 },
  { id: 'rue', name: 'Sprig of Rue', icon: '🌿', desc: 'Pops hang in the air 15% longer per level, so they’re easier to catch.', base: 900, growth: 100, max: 4, tier: 1 },
  { id: 'string', name: 'Red String', icon: '🧶', desc: 'Forgives one missed pop per reading, per level.', base: 900, growth: 100, max: 2, tier: 1 },
  { id: 'burner', name: 'Hotter Burner', icon: '🔥', desc: 'The salt heats 10% faster per level.', base: 3000, growth: 100, max: 5, tier: 1 },
  { id: 'coffee', name: 'Turkish Coffee', icon: '☕', desc: 'The readers read 10% faster per level. Then they read the cups.', base: 3000, growth: 100, max: 5, tier: 1 },
  { id: 'pan', name: "Savta's Old Stove", icon: '♨️', desc: 'Every reading ×1.5 per level. Seventy years of burnt salt on it.', base: 3e15, growth: 100, max: 10, tier: 2 },
  { id: 'candles', name: 'Seven Candles', icon: '🕯️', desc: 'Clear readings pay +25% more per level.', base: 3e17, growth: 1000, max: 4, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Salt on the Stove',
  2: 'Spirits & Dybbuks',
};

/** What the clients complain about (pure flavour). */
export const COMPLAINTS: string[] = [
  "Benel's computer crashed three times today. Someone's jealous of the RGB.",
  'Skuchi lost at his own casino. That never happens.',
  'Eli’s cabbages wilted overnight. All of them.',
  'Irit’s followers dropped by a thousand. In one hour.',
  'Ido’s party had no vibe. None. Somebody looked at the DJ.',
  'Daniella lost a parking ticket appeal. She never loses.',
  "Tal's stickers stopped loading. He says it's the eye.",
  'Roni’s grape leaves keep tearing. Savta says it’s the neighbour.',
  'Avramoon’s rocket went sideways.',
  'Amit can’t finish a painting. Something keeps staring back.',
  'Schneider’s coals won’t light.',
  'Artyum and Nastia got lost on a marked trail.',
];

/** What the dybbuk says while you work (tier 2). */
export const DYBBUK_LINES: string[] = ['You missed one!', 'That pop was real, I swear.', 'Your salt is from the supermarket.', 'I like it in here.', 'Boo.'];

export const EYE_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'evileye.villa',
    game: 'evileye',
    name: 'Hamsa Over the Villa Door',
    icon: '🪬',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'blessings',
    base: 750 * BLESS_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'evileye.string',
    game: 'evileye',
    name: 'Red String on Every Wrist',
    icon: '🧶',
    desc: 'Offline efficiency +1%',
    currency: 'blessings',
    base: 240 * BLESS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'evileye.stockpile',
    game: 'evileye',
    name: 'Salt Stockpile',
    icon: '🧂',
    desc: 'Max offline time +10 min',
    currency: 'blessings',
    base: 150 * BLESS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
