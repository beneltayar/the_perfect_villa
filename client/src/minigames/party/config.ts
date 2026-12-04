import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Ido's Party Empire: run parties in a growing list of halls.
 *
 * Every party goes the same way: book the hall, then sell the tickets, stock the bar and set the
 * hall up (in any order), and the party starts by itself. It pays Vibes while it runs, then the
 * hall needs a quick clean-up before it can be booked again. Each step is a tap at first; the crew
 * (a booking agent, a promoter, a bar supplier and a setup crew) take them over one by one. Ido
 * himself can jump on the decks for a temporary boost.
 *
 * Prices are written in "units" of this many Vibes: about one party in the living room, for a
 * typical player when the empire opens (villa stage 8).
 */
export const VIBES_UNIT = 1e61;

/** A party lasts this long, then the hall needs this long to clean up. */
export const PARTY_SEC = 15;
export const CLEAN_SEC = 4;

/** By hand: one tap sells this share of the tickets; setting up takes this many taps. */
export const TAP_TICKETS = 0.25;
export const PREP_TAPS = 3;

/** The crew: the promoter sells a full house in this long, the setup crew sets up in this long. */
export const PROMO_SEC = 12;
export const PREP_SEC = 10;

/** Ido on the decks: income × this for this long, then he needs a break. */
export const DJ_MULT = 2;
export const DJ_SEC = 30;
export const DJ_COOLDOWN = 150;

export interface HallDef {
  id: string;
  name: string;
  icon: string;
  tier: number;
  /** Guests at expansion level 1. */
  cap: number;
  /** What each guest is worth, before boosts. */
  price: number;
  /** Price in units (0 = the one you start with), and lifetime Vibes (units) before it shows up. */
  cost: number;
  unlock: number;
  /** First expansion price in units (it grows by EXPAND_GROWTH each level). */
  expand: number;
  flavor: string;
}

type Row = [id: string, name: string, icon: string, tier: number, cap: number, price: number, cost: number, unlock: number, expand: number, flavor: string];

const ROWS: Row[] = [
  ['living', "Ido's Living Room", '🛋️', 1, 10, 1, 0, 0, 2, 'The neighbours have been warned. Mostly.'],
  ['rooftop', 'Rooftop', '🏙️', 1, 20, 2, 1000, 300, 50, 'City lights, cold drinks, one very nervous landlord.'],
  ['basement', 'Basement Club', '🕳️', 1, 40, 4, 1e6, 3e5, 5e4, 'No windows, no phone signal, no regrets.'],
  ['beach', 'Beach Bar', '🏖️', 1, 80, 8, 1e10, 3e9, 5e8, 'Sand in everything. Worth it.'],
  ['warehouse', 'Warehouse Rave', '🏭', 1, 160, 16, 1e13, 3e12, 5e11, 'The bass shakes the forklifts.'],
  ['yacht', 'Party Yacht', '🛥️', 2, 320, 32, 1e14, 3e13, 5e12, 'International waters, international guest list.'],
  ['castle', 'Castle Ball', '🏰', 2, 640, 64, 1e17, 3e16, 5e15, 'Ballgowns, a moat and a DJ in the tower.'],
  ['pool', 'The Villa Pool', '🏊', 2, 1280, 128, 1e20, 3e19, 5e18, 'Finally, a reason to have dug it.'],
  ['stadium', 'Stadium Festival', '🏟️', 2, 2560, 256, 1e23, 3e22, 5e21, 'Three stages, one headliner: Ido.'],
  ['moon', "Avramoon's Moon Base", '🌕', 2, 5120, 512, 1e26, 3e25, 5e24, 'Low gravity, high jumps.'],
];

export const HALLS: HallDef[] = ROWS.map(([id, name, icon, tier, cap, price, cost, unlock, expand, flavor]) => ({ id, name, icon, tier, cap, price, cost, unlock, expand, flavor }));
export const hallDef = (id: string): HallDef => HALLS.find((h) => h.id === id)!;
export const EXPAND_GROWTH = 1.15;

/** What's behind the bar: each one replaces the last and multiplies every party. */
export const BAR_MENU: { name: string; icon: string; mult: number; cost: number; tier: number }[] = [
  { name: 'Cheap Beer', icon: '🍺', mult: 1, cost: 0, tier: 1 },
  { name: 'House Wine', icon: '🍷', mult: 1.5, cost: 3000, tier: 1 },
  { name: 'Cocktail Bar', icon: '🍸', mult: 2.25, cost: 3e6, tier: 1 },
  { name: 'Champagne Tower', icon: '🍾', mult: 3.4, cost: 3e10, tier: 1 },
  { name: 'Signature Shots', icon: '🥃', mult: 5, cost: 1e16, tier: 2 },
  { name: 'Liquid Gold', icon: '🥂', mult: 7.5, cost: 1e22, tier: 2 },
];

export type CrewId = 'book' | 'promo' | 'bar' | 'setup';

/** The crew take over one step each, in every hall. */
export const CREW: { id: CrewId; name: string; icon: string; step: string; desc: string; cost: number }[] = [
  { id: 'book', name: 'Booking Agent', icon: '📅', step: 'Book', desc: 'Books every free hall the moment it is clean.', cost: 25 },
  { id: 'bar', name: 'Bar Supplier', icon: '🚚', step: 'Stock the bar', desc: 'Delivers the drinks to every booked hall.', cost: 2000 },
  { id: 'promo', name: 'Promoter', icon: '📣', step: 'Sell tickets', desc: `Sells a full house in ${PROMO_SEC}s, in every hall.`, cost: 1e6 },
  { id: 'setup', name: 'Setup Crew', icon: '🧹', step: 'Set up', desc: `Sets a hall up in ${PREP_SEC}s, in every hall.`, cost: 1e9 },
];

export type PartyUpgId = 'lights' | 'sound' | 'turntables' | 'blast' | 'decor' | 'elite' | 'playlist';

export interface PartyUpgDef {
  id: PartyUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const PARTY_UPGRADES: PartyUpgDef[] = [
  { id: 'lights', name: 'Better Lighting', icon: '💡', desc: 'Lasers, fog, a disco ball. Every party pays +25% per level.', base: 100, growth: 30, max: 10, tier: 1 },
  { id: 'sound', name: 'Sound System', icon: '🔊', desc: 'Bigger speakers, deeper bass. Every party pays +25% per level.', base: 1e4, growth: 30, max: 10, tier: 1 },
  { id: 'turntables', name: 'Pro Turntables', icon: '🎧', desc: "Ido's DJ sets last 10s longer per level.", base: 1000, growth: 100, max: 5, tier: 1 },
  { id: 'blast', name: 'Social Media Blast', icon: '📱', desc: 'The promoter sells tickets 25% faster per level.', base: 1e5, growth: 100, max: 6, tier: 1 },
  { id: 'decor', name: 'Decor Kits', icon: '🎈', desc: 'The setup crew is 20% faster per level.', base: 1e7, growth: 100, max: 6, tier: 1 },
  { id: 'elite', name: 'Elite Society', icon: '🎩', desc: 'Only the most exclusive guests. Ticket prices ×1.5 per level.', base: 1e15, growth: 100, max: 10, tier: 2 },
  { id: 'playlist', name: 'Hit Playlist', icon: '🎶', desc: "Ido's DJ sets boost +50% more per level.", base: 1e18, growth: 1000, max: 4, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'House Parties',
  2: 'Nightlife Mogul',
};

export const PARTY_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'party.afterparty',
    game: 'party',
    name: 'Afterparty',
    icon: '🌅',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'vibes',
    base: 250 * VIBES_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'party.allnighter',
    game: 'party',
    name: 'All-Nighter',
    icon: '🌙',
    desc: 'Offline efficiency +1%',
    currency: 'vibes',
    base: 80 * VIBES_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'party.coatcheck',
    game: 'party',
    name: 'Coat Check',
    icon: '🧥',
    desc: 'Max offline time +10 min',
    currency: 'vibes',
    base: 50 * VIBES_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];

/** Ido's lines from the DJ booth. */
export const IDO_SAYS = [
  'Everyone on the list? Good. Now everyone else.',
  'Hands up if you love Vibes!',
  'This next one is a banger. They all are.',
  'I organize parties. Parties organize me.',
  'Who invited the neighbours? Oh, I did.',
  'Nobody leaves before the drop.',
];
