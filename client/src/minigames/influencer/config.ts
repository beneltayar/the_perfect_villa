import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Prices are written in "units" of this many Followers: about a second of income from an
 * output-1 celeb for a typical player when the hub opens (villa stage 3). Fixed, so a player
 * who arrives stronger simply signs the big names sooner.
 */
export const FOLLOWER_UNIT = 3e21;

export type NicheId = 'fitness' | 'food' | 'gaming' | 'fashion' | 'music' | 'pets';

export const NICHES: Record<NicheId, { name: string; icon: string; color: string }> = {
  fitness: { name: 'Fitness', icon: '💪', color: '#4ade80' },
  food: { name: 'Food', icon: '🍕', color: '#fb923c' },
  gaming: { name: 'Gaming', icon: '🎮', color: '#60a5fa' },
  fashion: { name: 'Fashion', icon: '👗', color: '#f472b6' },
  music: { name: 'Music', icon: '🎵', color: '#c084fc' },
  pets: { name: 'Pets', icon: '🐾', color: '#facc15' },
};
export const NICHE_IDS = Object.keys(NICHES) as NicheId[];

export interface CelebDef {
  id: string;
  name: string;
  icon: string;
  niche: NicheId;
  tier: number;
  /** Followers/s per level, in units, before boosts. */
  output: number;
  /** Cost of the first level-up, in units; each level costs `growth` times more. */
  levelCost: number;
  growth: number;
  /** One-time signing fee, in units. */
  fee: number;
  /** Lifetime Followers (in units) before the agency can book them. */
  unlock: number;
  /** Follower count shown on the card, for flavour. */
  fame: string;
  flavor: string;
}

type Row = [id: string, name: string, icon: string, niche: NicheId, fame: string, flavor: string];

// From people nobody has heard of to people everybody has heard of (all made up).
const TIER1: Row[] = [
  ['avi', 'Your Cousin Avi', '🧔', 'food', '212', 'Reviews every shawarma in town. All of them are 10/10.'],
  ['gal', 'Gym Bro Gal', '🏋️', 'fitness', '1.4K', 'Has never once skipped a mirror selfie.'],
  ['whiskers', "Mrs. Whiskers' Human", '🐈', 'pets', '3.9K', 'The cat has more followers. The cat knows it.'],
  ['noobslayer', 'xX_N00bSlayer_Xx', '🎮', 'gaming', '8K', 'Streams to three viewers. One of them is his mom.'],
  ['dj', 'DJ Hummus', '🎧', 'music', '20K', 'Plays bar mitzvahs, weddings, and one very confused funeral.'],
  ['noa', 'Thrift Queen Noa', '🧥', 'fashion', '55K', 'Everything is vintage. Some of it is just old.'],
  ['chef', 'Chef Shakshuka', '🍳', 'food', '140K', 'Cracks eggs one-handed, live, with commentary.'],
  ['yael', 'Yoga Yael', '🧘', 'fitness', '380K', 'Namaste-ing all over your feed since 2019.'],
  ['bamba', 'Bamba the Dog', '🐕', 'pets', '1M', 'A very good boy with a very aggressive manager.'],
  ['speedrun', 'Speedrun Shmulik', '⏱️', 'gaming', '2.6M', 'Finished the game before it finished loading.'],
  ['runnerup', 'Reality Show Runner-Up', '🎤', 'music', '7M', 'Came second. Will tell you about it. Every time.'],
  ['rina', 'Runway Rina', '💄', 'fashion', '18M', 'Walks like the floor owes her money.'],
];

const TIER2: Row[] = [
  ['striker', 'The Striker', '⚽', 'fitness', '60M', 'Scored once in 2014. Still gets paid to talk about it.'],
  ['tvchef', 'Prime-Time Chef', '👨‍🍳', 'food', '150M', 'Yells at contestants. Sells a lot of pans.'],
  ['champ', 'Esports Champion', '🏆', 'gaming', '380M', 'Wrists insured for more than your house.'],
  ['grumpy', "The Internet's Cat", '😾', 'pets', '900M', 'Has never smiled. Has never needed to.'],
  ['supermodel', 'The Supermodel', '👠', 'fashion', '2.2B', "Won't get out of bed for less than a sponsorship."],
  ['popstar', 'The Pop Megastar', '🌟', 'music', '5B', 'Fans have a name. The name has merch.'],
];

const celeb = (r: Row, i: number, tier: number): CelebDef => {
  const [id, name, icon, niche, fame, flavor] = r;
  // Steep while the hub is new (other games' boosts pour in), gentler once they settle.
  const levelCost = 10 * 1e4 ** Math.min(i, 6) * 100 ** Math.max(0, i - 6);
  return {
    id,
    name,
    icon,
    niche,
    tier,
    output: 10 ** i,
    levelCost,
    growth: 1.2 + 0.005 * i,
    fee: i === 0 ? 0 : levelCost * 5,
    unlock: i === 0 ? 0 : levelCost * 2,
    fame,
    flavor,
  };
};

export const CELEBS: CelebDef[] = [...TIER1.map((r, i) => celeb(r, i, 1)), ...TIER2.map((r, i) => celeb(r, i + TIER1.length, 2))];

export const celebDef = (id: string): CelebDef => CELEBS.find((c) => c.id === id)!;

/** Seats you start with, and the price (in units) of each one after that, by tier. */
export const START_SEATS = 2;
export const SEAT_COSTS: { cost: number; tier: number }[] = [
  { cost: 1e9, tier: 1 },
  { cost: 1e17, tier: 1 },
  { cost: 1e27, tier: 1 },
  { cost: 1e33, tier: 1 },
  { cost: 1e38, tier: 2 },
  { cost: 1e40, tier: 2 },
  { cost: 1e42, tier: 2 },
  { cost: 1e44, tier: 2 },
];

/** A celeb earns ×(1 + SYNERGY) for every other seated celeb in the same niche ("collabs"). */
export const SYNERGY = 0.25;

export const TREND = {
  /** Seconds each trending niche lasts. */
  duration: 150,
  /** Trending celebs earn this much more. */
  mult: 3,
};

export const LIVE = {
  durationSec: 30,
  cooldownSec: 120,
  mult: 3,
};

export type InflUpgId = 'ringlight' | 'hashtags' | 'collab' | 'presence' | 'bluecheck' | 'manager';

export interface InflUpgDef {
  id: InflUpgId;
  name: string;
  icon: string;
  desc: string;
  /** In units. */
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const IRIT_UPGRADES: InflUpgDef[] = [
  { id: 'ringlight', name: 'Ring Light', icon: '💡', desc: 'Every celeb earns ×1.5 per level. Good lighting is everything.', base: 1000, growth: 100, max: 15, tier: 1 },
  { id: 'hashtags', name: 'Hashtag Game', icon: '#️⃣', desc: 'Trending bonus +1× per level.', base: 1e6, growth: 1e4, max: 5, tier: 1 },
  { id: 'collab', name: 'Collab Network', icon: '🤝', desc: 'Same-niche collab bonus +10% per partner, per level.', base: 1e8, growth: 1000, max: 8, tier: 1 },
  { id: 'presence', name: 'Stage Presence', icon: '🎙️', desc: 'Going live earns +1× per level.', base: 1e10, growth: 1e4, max: 5, tier: 1 },
  { id: 'bluecheck', name: 'Blue Check', icon: '✔️', desc: 'Verified. Every celeb earns ×2 per level.', base: 1e38, growth: 1000, max: 10, tier: 2 },
  { id: 'manager', name: 'Talent Manager', icon: '🧑‍💼', desc: 'Re-seats your best lineup by herself whenever the trend changes.', base: 1e37, growth: 1, max: 1, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Micro-influencers',
  2: 'Blue Check',
};

export const INFL_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'infl.sponsored',
    game: 'influencer',
    name: 'Sponsored Posts',
    icon: '📣',
    desc: 'All income in every mini game ×1.5',
    currency: 'followers',
    base: 500 * FOLLOWER_UNIT,
    curve: 'steep',
    maxLevel: 20,
    tier: 1,
    effect: { kind: 'incomeAll', mult: 1.5 },
  },
  {
    id: 'infl.merch',
    game: 'influencer',
    name: 'Merch Drop',
    icon: '👕',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'followers',
    base: 250 * FOLLOWER_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'infl.fanclub',
    game: 'influencer',
    name: 'Fan Club',
    icon: '🫶',
    desc: 'Offline efficiency +1%',
    currency: 'followers',
    base: 80 * FOLLOWER_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'infl.scheduled',
    game: 'influencer',
    name: 'Scheduled Posts',
    icon: '🗓️',
    desc: 'Max offline time +10 min',
    currency: 'followers',
    base: 50 * FOLLOWER_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
