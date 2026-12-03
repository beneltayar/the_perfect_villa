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

// Stage costs are tuned with `npm run sim` (target: stage 1 ≈ 5 min active / 10 min semi-idle, stage 2 ≈ 30 min
// of active play). Stages 3+ are placeholders until their mini games exist.
export const HUB_STAGES: HubStage[] = [
  {
    id: 'lot',
    name: 'Clear the Lot',
    icon: '🚜',
    desc: 'Bulldoze the weeds. Every villa starts with dirt.',
    cost: { villa: 30000, sakura: 100000 },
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
    cost: { villa: 3e21, sakura: 5e18, chips: 1e18 },
    mult: 20,
    unlockGames: ['battlestation'],
    unlockTiers: { casino: 2 },
    offlineEff: 0.02,
    offlineCapSec: 30 * 60,
    unlockText: "Casino: Smoke Lounge · Benel's Battlestation",
  },
  {
    id: 'walls',
    name: 'Raise the Walls',
    icon: '🏗️',
    desc: 'Load-bearing walls, hopefully.',
    cost: { villa: 2e32, sakura: 3e28, chips: 1e28, bits: 5e23 },
    mult: 20,
    unlockGames: ['influencer'],
    unlockTiers: { battlestation: 2 },
    offlineEff: 0.03,
    offlineCapSec: 60 * 60,
    unlockText: "Irit's Influencer Hub · Battlestation: Overclocking",
  },
  {
    id: 'roof',
    name: 'Put on a Roof',
    icon: '🏠',
    desc: 'Finally, shelter from the rain.',
    cost: { villa: 3e58, sakura: 5e50, chips: 3e49, bits: 7e49, followers: 2e54 },
    mult: 20,
    unlockGames: ['gallery'],
    unlockTiers: { influencer: 2 },
    offlineEff: 0.04,
    offlineCapSec: 2 * 3600,
    unlockText: "Amit's Gallery · Influencer Hub: Blue Check",
  },
];

/** Planned length of Act I, for the progress display. */
export const ACT1_STAGE_COUNT = 12;
