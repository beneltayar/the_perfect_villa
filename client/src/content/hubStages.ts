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

// Stage costs are tuned with `npm run sim`. Active / semi-idle targets: stage 1 ≈ 5 / 10 min, stage 2 ≈ 25 / 45 min,
// stage 3 ≈ 1 / 2 h, stage 4 ≈ 2.3 / 4.5 h, stage 5 ≈ 4 / 8.5 h, stage 6 ≈ 6 / 13.5 h,
// stage 7 ≈ 8.5 / 18 h, stage 8 ≈ 11 / 23 h, stage 9 ≈ 15.5 / 31 h,
// stage 10 ≈ 21 / 31.5 h, stage 11 ≈ 27 / 40 h, stage 12 ≈ 34.5 / 50 h,
// stage 13 ≈ 43 / 62.5 h, stage 14 ≈ 53 / 77 h, stage 15 ≈ 64.5 / 90 h.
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
    cost: { villa: 2e29, sakura: 2e25, chips: 3e25, bits: 3e22 },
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
    cost: { villa: 5e35, sakura: 1e30, chips: 2e31, bits: 3e29, followers: 1e28 },
    mult: 20,
    unlockGames: ['gallery'],
    unlockTiers: { influencer: 2, battlestation: 3 },
    offlineEff: 0.04,
    offlineCapSec: 2 * 3600,
    unlockText: "Amit's Gallery · Influencer Hub: Blue Check · Battlestation: Quantum Computing",
  },
  {
    id: 'windows',
    name: 'Fit the Windows',
    icon: '🪟',
    desc: 'Let the light in. Amit insists it is for the paintings.',
    cost: { villa: 3e58, sakura: 1e42, chips: 3e42, bits: 3e41, followers: 5e52, inspiration: 3e49 },
    mult: 20,
    unlockGames: ['farm'],
    unlockTiers: { gallery: 2 },
    offlineEff: 0.05,
    offlineCapSec: 3 * 3600,
    unlockText: "Gallery: Masterpieces · Eli's Cabbage Farm",
  },
  {
    id: 'garden',
    name: 'Plant the Garden',
    icon: '🌳',
    desc: 'Trees, a lawn, and a suspicious number of cabbage beds.',
    cost: { villa: 1e71, sakura: 1e49, chips: 1e49, bits: 3e51, followers: 5e62, inspiration: 5e62, cabbage: 1e58 },
    // ×18, not ×20: the Quantum Lattice (Battlestation tier 3) arrives in this era and its rig
    // lifts every game through Benel's export. Tuned in the simulator to keep the villa's pace.
    mult: 18,
    unlockGames: ['shisha'],
    unlockTiers: { farm: 2 },
    offlineEff: 0.06,
    offlineCapSec: 4 * 3600,
    unlockText: "Farm: Brassica Empire · Schneider's Shisha Bar",
  },
  {
    id: 'terrace',
    name: 'Build the Terrace',
    icon: '🌅',
    desc: 'Somewhere to sit, sip and watch the sunset. Schneider already moved in.',
    cost: { villa: 2e83, sakura: 2e57, chips: 3e57, bits: 2e59, followers: 5e72, inspiration: 1e72, cabbage: 3e76, puffs: 3e65 },
    // ×15 for the same reason as the garden's ×18.
    mult: 15,
    unlockGames: ['space'],
    unlockTiers: { shisha: 2 },
    offlineEff: 0.07,
    offlineCapSec: 5 * 3600,
    unlockText: "Shisha Bar: VIP Nights · Avramoon's Space Agency",
  },
  {
    id: 'pool',
    name: 'Dig the Pool',
    icon: '🏊',
    desc: 'Crystal-clear water. Avramoon calls it the splashdown zone.',
    cost: { villa: 1.5e95, sakura: 3e66, chips: 1e67, bits: 3e68, followers: 5e81, inspiration: 3e83, cabbage: 2e86, puffs: 1e86, miles: 3e76 },
    mult: 20,
    unlockGames: ['party'],
    unlockTiers: { space: 2 },
    offlineEff: 0.08,
    offlineCapSec: 6 * 3600,
    unlockText: "Space Agency: Deep Space · Ido's Party Empire",
  },
  {
    id: 'lights',
    name: 'Light Up the Garden',
    icon: '🏮',
    desc: 'Fairy lights, a dance floor and a DJ booth by the pool. Ido says it is for the neighbours.',
    cost: { villa: 6e106, sakura: 3e76, chips: 2e77, bits: 2e78, followers: 2e92, inspiration: 1e94, cabbage: 2e97, puffs: 1e97, miles: 5e97, vibes: 3e76 },
    mult: 20,
    unlockGames: ['law'],
    unlockTiers: { party: 2 },
    offlineEff: 0.09,
    offlineCapSec: 7 * 3600,
    unlockText: "Party Empire: Nightlife Mogul · Daniella's Law Firm",
  },
  {
    id: 'guesthouse',
    name: 'Build the Guest House',
    icon: '🏡',
    desc: 'Somewhere for friends to crash after the party. Daniella drew up the house rules.',
    cost: { villa: 3e114, sakura: 3e82, chips: 1.5e81, bits: 1.5e84, followers: 1e98, inspiration: 4e99, cabbage: 1e103, puffs: 4e103, miles: 3e104, vibes: 5e85, fees: 5e80 },
    mult: 20,
    unlockGames: ['travel'],
    unlockTiers: { law: 2 },
    offlineEff: 0.1,
    offlineCapSec: 8 * 3600,
    unlockText: "Law Firm: Big Law · Artyum & Nastia's Wild Israel Tours",
  },
  {
    id: 'pond',
    name: 'Dig the Nature Pond',
    icon: '🐢',
    desc: 'Reeds, lilies and two rescued turtles. Artyum and Nastia say it is for the wildlife.',
    cost: { villa: 8e120, sakura: 2e87, chips: 1e87, bits: 3e92, followers: 5e102, inspiration: 3e104, cabbage: 1e108, puffs: 2e108, miles: 1e110, vibes: 5e91, fees: 2e89, marks: 1e85 },
    mult: 20,
    unlockGames: ['kitchen'],
    unlockTiers: { travel: 2 },
    offlineEff: 0.11,
    offlineCapSec: 9 * 3600,
    unlockText: "Wild Israel Tours: Desert Expeditions · Roni's Grape Leaves",
  },
  {
    id: 'pergola',
    name: 'Build the Vine Pergola',
    icon: '🍇',
    desc: 'A vine over the terrace, for shade and for leaves. Roni already picked the best ones.',
    cost: { villa: 2e126, sakura: 5e91, chips: 3e90, bits: 1e97, followers: 5e106, inspiration: 1e109, cabbage: 2e112, puffs: 1e113, miles: 3e114, vibes: 5e95, fees: 5e95, marks: 3e93, rolls: 5e89 },
    mult: 20,
    unlockTiers: { kitchen: 2 },
    offlineEff: 0.12,
    offlineCapSec: 10 * 3600,
    unlockGames: ['stickers'],
    unlockText: "Grape Leaves: The Mahshi Table · Tal's Sticker Factory",
  },
  {
    id: 'irondome',
    name: 'Install the Iron Dome',
    icon: '🛡️',
    desc: 'Tal insisted. The Iron Dome radar doubles as a sticker antenna.',
    cost: { villa: 5e131, sakura: 1e96, chips: 1e94, bits: 3e101, followers: 5e110, inspiration: 3e113, cabbage: 4e116, puffs: 3e117, miles: 1e119, vibes: 5e99, fees: 1.5e100, marks: 3e99, rolls: 1e98, sent: 2e97 },
    mult: 20,
    unlockTiers: { stickers: 2 },
    offlineEff: 0.13,
    offlineCapSec: 11 * 3600,
    unlockGames: ['evileye'],
    unlockText: "Sticker Factory: Seven Life Sentences · Yanna's Evil Eye Removal",
  },
  {
    id: 'hamsa',
    name: 'Hang the Hamsa Gate',
    icon: '🪬',
    desc: 'A blue gate with a hamsa and a hundred nazars. Yanna salted the threshold herself.',
    cost: { villa: 6.5e136, sakura: 5e99, chips: 2e99, bits: 5e105, followers: 2e116, inspiration: 3e118, cabbage: 2e120, puffs: 2.5e121, miles: 2e123, vibes: 3.5e106, fees: 2.5e106, marks: 1e106, rolls: 4e104, sent: 1.5e106, blessings: 2e97 },
    mult: 20,
    unlockTiers: { evileye: 2 },
    offlineEff: 0.14,
    offlineCapSec: 12 * 3600,
    unlockGames: ['chaos'],
    unlockText: "Evil Eye Removal: Spirits & Dybbuks · Idan's Chaos Factory",
  },
  {
    id: 'fridge',
    name: 'Install the Protein Fridge',
    icon: '🧊',
    desc: 'Idan insisted. A walk-in fridge, protein bottles on every shelf.',
    cost: { villa: 1.5e142, sakura: 2e104, chips: 3e103, bits: 1e110, followers: 3e120, inspiration: 5e122, cabbage: 3e125, puffs: 5e125, miles: 3e127, vibes: 6e110, fees: 1e111, marks: 3e110, rolls: 1.5e110, sent: 2.5e113, blessings: 4e105, chaos: 1e102 },
    mult: 20,
    unlockTiers: { chaos: 2 },
    offlineEff: 0.15,
    offlineCapSec: 13 * 3600,
    unlockText: 'Chaos Factory: World-Level Chaos',
  },
];

/** Planned length of Act I, for the progress display. */
export const ACT1_STAGE_COUNT = HUB_STAGES.length;
