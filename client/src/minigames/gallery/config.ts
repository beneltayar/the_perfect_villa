import type { GlobalUpgradeDef } from '../../engine/types';
import { DRAWINGS, type Drawing } from './art';

/**
 * Prices are written in "units" of this many Inspiration: about a second of income from a
 * value-1 painting for a typical player when the gallery opens (villa stage 4). Fixed, so a
 * player who arrives stronger simply learns the big pieces sooner.
 */
export const INSPIRATION_UNIT = 3e25;

export interface ArtDef {
  id: string;
  name: string;
  icon: string;
  tier: number;
  /** Inspiration/s per frame level at 100% quality, before boosts. */
  value: number;
  /** First gilding level of a frame holding it, in units; each level costs GILD_GROWTH times more. */
  gild: number;
  /** One-time price to learn it, in units (0 = known from the start). */
  cost: number;
  /** Lifetime Inspiration (in units) before Amit can teach it. */
  unlock: number;
  /** How far from the line (canvas is 100 wide) a stroke still earns credit. Smaller = harder. */
  tol: number;
  flavor: string;
  drawing: Drawing;
}

type Row = [id: string, name: string, icon: string, flavor: string];

// Easy to hard: each one is worth more, has more lines and less room for error.
const TIER1: Row[] = [
  ['mochi', 'Happy Mochi', '🍡', 'A squishy rice cake having the best day of its life.'],
  ['onigiri', 'Onigiri-kun', '🍙', 'Triangle. Rice. Feelings.'],
  ['kitty', 'Neko Face', '🐱', 'Nya.'],
  ['boba', 'Boba Buddy', '🧋', 'Fifty percent sugar, one hundred percent friend.'],
  ['bunny', 'Usagi', '🐰', 'All ears, no thoughts.'],
  ['rainbow', 'Rainbow Pals', '🌈', 'Two clouds holding up a rainbow. Teamwork.'],
];
const TIER2: Row[] = [
  ['whale', 'Kujira', '🐳', 'The ocean is big. So is this smile.'],
  ['shiba', 'Shiba Inu', '🐕', 'Much wow. Very frame.'],
  ['sakura', 'Sakura Branch', '🌸', 'Spring, but make it blush.'],
  ['ramen', 'Ramen Bowl', '🍜', 'The masterpiece Amit has been working toward all along.'],
];

const art = (r: Row, i: number, tier: number): ArtDef => {
  const [id, name, icon, flavor] = r;
  // Each design earns ×100 more and gilding under it costs ×10,000 more (like Irit's celebs, in double steps);
  // a gentler ×1000 for the masterpieces, once the other games' boosts have settled.
  const gild = 10 * 1e4 ** Math.min(i, 6) * 1000 ** Math.max(0, i - 6);
  return { id, name, icon, tier, value: 100 ** i, gild, cost: i === 0 ? 0 : 5 * gild, unlock: i === 0 ? 0 : 2 * gild, tol: 9 - 0.5 * i, flavor, drawing: DRAWINGS[id] };
};

export const ARTS: ArtDef[] = [...TIER1.map((r, i) => art(r, i, 1)), ...TIER2.map((r, i) => art(r, i + TIER1.length, 2))];
export const artDef = (id: string): ArtDef => ARTS.find((a) => a.id === id)!;

/** Frames you start with, and the price (in units) of each one after that, by tier. */
export const START_FRAMES = 1;
export const FRAME_COSTS: { cost: number; tier: number }[] = [
  { cost: 20, tier: 1 },
  { cost: 1e5, tier: 1 },
  { cost: 1e9, tier: 1 },
  { cost: 1e13, tier: 1 },
  { cost: 1e17, tier: 1 },
  { cost: 1e27, tier: 2 },
  { cost: 1e30, tier: 2 },
  { cost: 1e33, tier: 2 },
];

/** Gilding: a frame's painting earns × the frame's level. Level k+1 costs `art.gild × GILD_GROWTH^k` units. */
export const GILD_GROWTH = 1.2;

/** Paintings at or above this quality are masterworks (Perfectionist bonus). */
export const MASTER_Q = 0.95;
/** The Apprentice copies your best painting at this fraction of its quality. */
export const APPRENTICE_Q = 0.75;

export type GalUpgId = 'lights' | 'steady' | 'master' | 'fame' | 'apprentice';

export interface GalUpgDef {
  id: GalUpgId;
  name: string;
  icon: string;
  desc: string;
  /** In units. */
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const AMIT_UPGRADES: GalUpgDef[] = [
  { id: 'lights', name: 'Spotlights', icon: '💡', desc: 'Every frame earns ×1.5 per level.', base: 1000, growth: 100, max: 15, tier: 1 },
  { id: 'steady', name: 'Steady Hand', icon: '✍️', desc: 'Lines are 10% more forgiving per level.', base: 1e6, growth: 1e4, max: 5, tier: 1 },
  { id: 'master', name: 'Perfectionist', icon: '⭐', desc: `Paintings at ${MASTER_Q * 100}%+ earn +50% per level.`, base: 1e9, growth: 1e4, max: 5, tier: 1 },
  { id: 'fame', name: 'Famous Name', icon: '🖼️', desc: 'Collectors know your signature. Every frame earns ×2 per level.', base: 1e27, growth: 1000, max: 10, tier: 2 },
  {
    id: 'apprentice',
    name: 'Apprentice',
    icon: '🧑‍🎨',
    desc: `Touches up weaker frames: each earns at least ${APPRENTICE_Q * 100}% of your best painting, and keeps its own picture. Empty frames get one of his.`,
    base: 1e25,
    growth: 1,
    max: 1,
    tier: 2,
  },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Studio',
  2: 'Masterpieces',
};

export const GAL_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'gallery.decor',
    game: 'gallery',
    name: 'Villa Decor',
    icon: '🛋️',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'inspiration',
    base: 250 * INSPIRATION_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'gallery.night',
    game: 'gallery',
    name: 'Night Painting',
    icon: '🌙',
    desc: 'Offline efficiency +1%',
    currency: 'inspiration',
    base: 80 * INSPIRATION_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'gallery.drying',
    game: 'gallery',
    name: 'Slow-Drying Paint',
    icon: '🎨',
    desc: 'Max offline time +10 min',
    currency: 'inspiration',
    base: 50 * INSPIRATION_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
