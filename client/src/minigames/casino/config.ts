import type { GlobalUpgradeDef } from '../../engine/types';

export type GenId = 'slots' | 'blackjack' | 'craps';

export interface GenDef {
  id: GenId;
  name: string;
  icon: string;
  baseCost: number;
  growth: number;
  /** Chips per second, per unit (the house's take). */
  output: number;
}

// Priced against the post-stage-1 baseline: the casino opens after the first ×20.
export const GENS: GenDef[] = [
  { id: 'slots', name: 'Slot Machine', icon: '🎰', baseCost: 200, growth: 1.15, output: 1 },
  { id: 'blackjack', name: 'Blackjack Table', icon: '🃏', baseCost: 4000, growth: 1.16, output: 12 },
  { id: 'craps', name: 'Craps Table', icon: '🎲', baseCost: 8e4, growth: 1.17, output: 150 },
];

export type CasinoUpgId = 'loose' | 'counter' | 'charm' | 'comps' | 'ashtray' | 'humidor';

export interface CasinoUpgDef {
  id: CasinoUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const CASINO_UPGRADES: CasinoUpgDef[] = [
  { id: 'loose', name: 'Loose Slots', icon: '🔧', desc: 'Every machine and table earns ×1.5 per level.', base: 2000, growth: 8, max: 15, tier: 1 },
  { id: 'counter', name: 'Card Counter', icon: '🧮', desc: 'Blackjack winnings +10% per level.', base: 3000, growth: 6, max: 10, tier: 1 },
  { id: 'charm', name: 'Lucky Charm', icon: '🍀', desc: 'Your Hot Streak cools 15% slower per level.', base: 5000, growth: 7, max: 8, tier: 1 },
  { id: 'comps', name: 'Comp Drinks', icon: '🍸', desc: 'Max Hot Streak bonus +1× per level.', base: 2e4, growth: 10, max: 5, tier: 1 },
  { id: 'ashtray', name: 'Crystal Ashtray', icon: '🫙', desc: 'Cigars burn 25% longer per level.', base: 1e23, growth: 8, max: 8, tier: 2 },
  { id: 'humidor', name: 'Humidor', icon: '🗃️', desc: 'Cigar bonus +0.5× per level.', base: 1e24, growth: 10, max: 5, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Back Room',
  2: 'Smoke Lounge',
};

/** Hot Streak: finishing blackjack hands heats it up; it cools over time. */
export const STREAK = {
  /** Fraction of the meter lost per second. */
  decayPerSec: 0.025,
  /** Max multiplier is 1 + baseBonus (+ Comp Drinks). */
  baseBonus: 3,
};

export interface BetDef {
  name: string;
  /** Bet = this many seconds of base casino income. */
  seconds: number;
  /** Streak gained per finished hand. */
  heat: number;
}

export const BETS: BetDef[] = [
  { name: 'Low', seconds: 10, heat: 0.12 },
  { name: 'Mid', seconds: 30, heat: 0.2 },
  { name: 'High', seconds: 60, heat: 0.3 },
];

export type CigarId = 'cigarillo' | 'cuban';

export interface CigarDef {
  id: CigarId;
  name: string;
  icon: string;
  mult: number;
  durationSec: number;
  /** Cost in seconds of base casino income (0 = free). */
  costSec: number;
}

export const CIGARS: CigarDef[] = [
  { id: 'cigarillo', name: 'Cigarillo', icon: '🚬', mult: 1.5, durationSec: 45, costSec: 0 },
  { id: 'cuban', name: 'Cuban Cigar', icon: '🌴', mult: 3, durationSec: 120, costSec: 60 },
];

export const CASINO_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'casino.house',
    game: 'casino',
    name: 'House Edge',
    icon: '🏦',
    desc: 'All income in every mini game ×1.5',
    currency: 'chips',
    base: 3e4,
    curve: 'steep',
    maxLevel: 20,
    maxLevelPerStage: 10,
    tier: 1,
    effect: { kind: 'incomeAll', mult: 1.5 },
  },
  {
    id: 'casino.laundry',
    game: 'casino',
    name: 'Money Laundry',
    icon: '🧺',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'chips',
    base: 1.5e4,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'casino.insurance',
    game: 'casino',
    name: 'Insurance',
    icon: '🛡️',
    desc: 'Offline efficiency +1%',
    currency: 'chips',
    base: 5000,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'casino.nightowls',
    game: 'casino',
    name: 'Night Owls',
    icon: '🦉',
    desc: 'Max offline time +10 min',
    currency: 'chips',
    base: 3000,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
