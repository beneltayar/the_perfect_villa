import type { CurrencyId, MinigameId } from './roster';

/**
 * Hub Upgrades = the villa's construction stages (VISION §8.1).
 * Each one multiplies all income and unlocks new gameplay. They are the
 * balance checkpoints: content inside each era is priced against them.
 */
export interface HubStage {
  id: string;
  name: string;
  icon: string;
  desc: string;
  cost: Partial<Record<CurrencyId, number>>;
  /** All-income multiplier granted. The main balancing knob. */
  mult: number;
  unlockGames?: MinigameId[];
  unlockTiers?: Partial<Record<MinigameId, number>>;
  offlineEff?: number;
  offlineCapSec?: number;
  unlockText: string;
}

// Stages 2+ use placeholder costs until their mini games exist and the
// simulator can tune them.
export const HUB_STAGES: HubStage[] = [
  {
    id: 'lot',
    name: 'Clear the Lot',
    icon: '🚜',
    desc: 'Bulldoze the weeds. Every villa starts with dirt.',
    cost: { villa: 400, sakura: 4000 },
    mult: 20,
    unlockGames: ['casino'],
    unlockTiers: { otaku: 2 },
    offlineEff: 0.01,
    offlineCapSec: 10 * 60,
    unlockText: "Otaku Shop: Hype Season · Skuchi's Casino",
  },
  {
    id: 'foundations',
    name: 'Pour the Foundations',
    icon: '🧱',
    desc: 'Concrete, rebar, and a lot of borrowed chips.',
    cost: { villa: 2e5, sakura: 5e6, chips: 1e5 },
    mult: 20,
    unlockGames: ['battlestation'],
    unlockTiers: { casino: 2 },
    offlineEff: 0.02,
    offlineCapSec: 30 * 60,
    unlockText: "Benel's Battlestation · Casino: Smoke Lounge",
  },
  {
    id: 'walls',
    name: 'Raise the Walls',
    icon: '🏗️',
    desc: 'Load-bearing walls, hopefully.',
    cost: { villa: 4e8, sakura: 1e10, chips: 2e8, bits: 1e7 },
    mult: 20,
    unlockGames: ['gallery'],
    offlineEff: 0.03,
    offlineCapSec: 60 * 60,
    unlockText: "Amit's Gallery · new tiers everywhere",
  },
  {
    id: 'roof',
    name: 'Put on a Roof',
    icon: '🏠',
    desc: 'Finally, shelter from the rain.',
    cost: { villa: 1e12, sakura: 3e13, chips: 5e11, bits: 3e10, inspiration: 1e9 },
    mult: 20,
    offlineEff: 0.04,
    offlineCapSec: 2 * 3600,
    unlockText: 'New tiers everywhere',
  },
];

/** Planned length of Act I, for the progress display. */
export const ACT1_STAGE_COUNT = 12;
