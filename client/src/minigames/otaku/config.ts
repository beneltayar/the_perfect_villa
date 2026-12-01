import type { GlobalUpgradeDef } from '../../engine/types';

export type CatId = 'manga' | 'posters' | 'figures' | 'pillows';

export interface CatDef {
  id: CatId;
  name: string;
  icon: string;
  /** Cost of the first shelf; buying it unlocks the category. */
  baseCost: number;
  growth: number;
  /** Sakura per item sold. */
  price: number;
  /** Items sold per second, per shelf. */
  rate: number;
  /** Stock capacity per shelf. stock / rate = seconds between restocks. */
  stock: number;
}

export const CATS: CatDef[] = [
  { id: 'manga', name: 'Manga', icon: '📚', baseCost: 8, growth: 1.15, price: 1, rate: 1, stock: 20 },
  { id: 'posters', name: 'Posters', icon: '🖼️', baseCost: 60, growth: 1.16, price: 7, rate: 0.8, stock: 16 },
  { id: 'figures', name: 'Figures', icon: '🎎', baseCost: 1200, growth: 1.17, price: 55, rate: 0.6, stock: 12 },
  { id: 'pillows', name: 'Body Pillows', icon: '🛏️', baseCost: 2.5e4, growth: 1.18, price: 500, rate: 0.4, stock: 10 },
];

/** Owning this many shelves of a category doubles its revenue (per milestone). */
export const MILESTONES = [25, 50, 100, 150, 200, 300, 400, 500, 650, 800, 1000];

export type UpgId = 'parttimer' | 'tags' | 'shelves' | 'register' | 'forecast';

export interface UpgDef {
  id: UpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const UPGRADES: UpgDef[] = [
  {
    id: 'parttimer',
    name: 'Part-timer',
    icon: '🧑‍💼',
    desc: 'Restocks empty shelves on their own, slowly. Works while you are away. Each level is faster.',
    base: 40,
    growth: 6,
    max: 5,
    tier: 1,
  },
  {
    id: 'tags',
    name: 'Price Tags',
    icon: '🏷️',
    desc: 'All prices ×1.5 per level.',
    base: 120,
    growth: 8,
    max: 15,
    tier: 1,
  },
  {
    id: 'shelves',
    name: 'Bigger Shelves',
    icon: '🗄️',
    desc: 'Shelf capacity ×1.5 per level, so you restock less often.',
    base: 250,
    growth: 6,
    max: 8,
    tier: 1,
  },
  {
    id: 'register',
    name: 'Faster Register',
    icon: '💳',
    desc: 'Customers buy 25% faster per level. Shelves also empty faster.',
    base: 500,
    growth: 7,
    max: 10,
    tier: 1,
  },
  {
    id: 'forecast',
    name: 'Hype Forecast',
    icon: '📈',
    desc: 'Hype demand +1× per level.',
    base: 5e4,
    growth: 10,
    max: 5,
    tier: 2,
  },
];

/** Part-timer restock delay (seconds an empty shelf waits) by level. */
export const PARTTIMER_DELAY = [Infinity, 60, 45, 35, 28, 22];

export const TIER_NAMES: Record<number, string> = {
  1: 'Corner Shop',
  2: 'Hype Season',
};

export const HYPE = {
  calmMin: 50,
  calmMax: 90,
  announceSec: 10,
  activeSec: 30,
  rateMult: 3,
  priceMult: 2,
  /** Preorder fills the hyped shelf to this multiple of its capacity. */
  preorderCapMult: 3,
  /** Preorder costs this many seconds of the category's normal revenue. */
  preorderCostSec: 15,
};

export const OTAKU_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'otaku.waifu',
    game: 'otaku',
    name: 'Waifu Motivation',
    icon: '💖',
    desc: 'All income in every mini game ×1.5',
    currency: 'sakura',
    base: 1500,
    curve: 'steep',
    tier: 1,
    effect: { kind: 'incomeAll', mult: 1.5 },
  },
  {
    id: 'otaku.flyers',
    game: 'otaku',
    name: 'Flyers',
    icon: '📰',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'sakura',
    base: 800,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'otaku.nightshift',
    game: 'otaku',
    name: 'Night Shift',
    icon: '🌙',
    desc: 'Offline efficiency +1%',
    currency: 'sakura',
    base: 300,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'otaku.cat',
    game: 'otaku',
    name: 'Shop Cat',
    icon: '🐈',
    desc: 'Max offline time +10 min',
    currency: 'sakura',
    base: 200,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
