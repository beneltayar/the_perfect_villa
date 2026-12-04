import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Daniella's Law Firm: take cases from the door to the verdict.
 *
 * Each lawyer has a desk. A client walks in: meet them to take the case, sign the paperwork page
 * by page, file it at court, and the hearing runs by itself. Win and the firm earns the full fee;
 * lose and you still settle for part of it. Then the next client walks in. The staff take the
 * steps over one by one (a receptionist meets clients, a court runner files, a paralegal signs).
 * Daniella herself can shout "Objection!" in court for a temporary boost: every hearing is won
 * and pays double while it lasts.
 *
 * Prices are written in "units" of this many Fees: about one case at Daniella's desk, for a
 * typical player when the firm opens (villa stage 9).
 */
export const FEES_UNIT = 5e68;

/** Pages to sign per case, a hearing's length, and the pause before the next client walks in. */
export const PAGES = 5;
export const COURT_SEC = 12;
export const RECESS_SEC = 3;

/** Win chance before Expert Witnesses, and what a lost case still pays (a settlement). */
export const BASE_WIN = 0.6;
export const SETTLE = 0.3;

/** The paralegal signs a whole case's paperwork in this long. */
export const PARALEGAL_SEC = 10;

/** "Objection!": every hearing is won and pays × this, for this long; then Daniella needs a break. */
export const OBJ_MULT = 2;
export const OBJ_SEC = 20;
export const OBJ_COOLDOWN = 120;

export interface CaseDef {
  id: string;
  name: string;
  icon: string;
  /** Fee × this. */
  mult: number;
}

/** What walks in the door (equally likely). They average out to ×1. */
export const CASES: CaseDef[] = [
  { id: 'parking', name: 'Parking Ticket Appeal', icon: '🚗', mult: 0.5 },
  { id: 'cat', name: "The Neighbour's Cat", icon: '🐈', mult: 0.75 },
  { id: 'contract', name: 'Contract Dispute', icon: '📄', mult: 1 },
  { id: 'divorce', name: 'Influencer Divorce', icon: '💔', mult: 1.25 },
  { id: 'patent', name: 'Patent War', icon: '💡', mult: 1.5 },
];
export const caseDef = (id: string): CaseDef => CASES.find((c) => c.id === id) ?? CASES[2];
export const AVG_CASE = CASES.reduce((a, c) => a + c.mult, 0) / CASES.length;

export interface LawyerDef {
  id: string;
  name: string;
  icon: string;
  tier: number;
  /** Fee per case at training level 1, before boosts. */
  fee: number;
  /** Price in units (0 = Daniella herself), and lifetime Fees (units) before they apply. */
  cost: number;
  unlock: number;
  /** First training price in units (it grows by TRAIN_GROWTH each level). */
  train: number;
  flavor: string;
}

type Row = [id: string, name: string, icon: string, tier: number, fee: number, cost: number, unlock: number, train: number, flavor: string];

const ROWS: Row[] = [
  ['daniella', 'Daniella', '👩‍⚖️', 1, 10, 0, 0, 2, 'Founder, senior partner, and for now, the whole firm.'],
  ['intern', 'The Intern', '🧑‍🎓', 1, 40, 1000, 300, 50, 'Unpaid, over-caffeinated, surprisingly good.'],
  ['junior', 'Junior Associate', '👔', 1, 160, 1e8, 3e7, 5e6, 'Billable hours are a lifestyle.'],
  ['senior', 'Senior Associate', '💼', 1, 640, 3e11, 1e11, 1.5e10, 'Has a framed photo of a gavel.'],
  ['partner', 'Name Partner', '🤝', 1, 2560, 3e12, 1e12, 1.5e11, 'Now it says "Daniella & Partner" on the door.'],
  ['litigator', 'Star Litigator', '🌟', 2, 1.024e4, 1e14, 3e13, 5e12, 'Has never lost. Has never let anyone forget it.'],
  ['shark', 'The Shark', '🦈', 2, 4.1e4, 1e16, 3e15, 5e14, 'Smells a loophole from three courtrooms away.'],
  ['judge', 'Retired Judge', '🧓', 2, 1.64e5, 1e18, 3e17, 5e16, 'Knows how every judge in town thinks. Personally.'],
  ['tv', 'TV Lawyer', '📺', 2, 6.55e5, 1e20, 3e19, 5e18, '"Injured? Call Daniella!"'],
  ['space', 'Space Lawyer', '🚀', 2, 2.6e6, 1e22, 3e21, 5e20, "Handles Avramoon's launch permits. Busiest person here."],
];

export const LAWYERS: LawyerDef[] = ROWS.map(([id, name, icon, tier, fee, cost, unlock, train, flavor]) => ({ id, name, icon, tier, fee, cost, unlock, train, flavor }));
export const lawyerDef = (id: string): LawyerDef => LAWYERS.find((l) => l.id === id)!;
export const TRAIN_GROWTH = 1.15;

/** Where the firm works from: each office replaces the last and multiplies every fee. */
export const OFFICES: { name: string; icon: string; mult: number; cost: number; tier: number }[] = [
  { name: 'Kitchen Table', icon: '🍽️', mult: 1, cost: 0, tier: 1 },
  { name: 'Shared Office', icon: '🏢', mult: 1.5, cost: 3000, tier: 1 },
  { name: 'Downtown Floor', icon: '🏙️', mult: 2.25, cost: 1e10, tier: 1 },
  { name: 'Glass Tower', icon: '🏬', mult: 3.4, cost: 1e12, tier: 1 },
  { name: 'Penthouse Suite', icon: '🌆', mult: 5, cost: 1e17, tier: 2 },
  { name: 'Supreme HQ', icon: '🏛️', mult: 7.5, cost: 1e21, tier: 2 },
];

export type StaffId = 'reception' | 'runner' | 'paralegal';

/** The staff take over one step each, at every desk. */
export const STAFF: { id: StaffId; name: string; icon: string; step: string; desc: string; cost: number }[] = [
  { id: 'reception', name: 'Receptionist', icon: '📞', step: 'Meet the client', desc: 'Greets every client and opens the case.', cost: 25 },
  { id: 'runner', name: 'Court Runner', icon: '🏃', step: 'File at court', desc: 'Runs the signed case files over to the courthouse.', cost: 2000 },
  { id: 'paralegal', name: 'Paralegal', icon: '📎', step: 'Sign the papers', desc: `Signs a whole case's paperwork in ${PARALEGAL_SEC}s, at every desk.`, cost: 1e10 },
];

export type LawUpgId = 'coffee' | 'suits' | 'witnesses' | 'pointing' | 'library' | 'corner' | 'evidence';

export interface LawUpgDef {
  id: LawUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const LAW_UPGRADES: LawUpgDef[] = [
  { id: 'coffee', name: 'Espresso Machine', icon: '☕', desc: 'Every fee +25% per level. Nobody sleeps anyway.', base: 100, growth: 30, max: 10, tier: 1 },
  { id: 'suits', name: 'Tailored Suits', icon: '👔', desc: 'Every fee +25% per level. Clients pay for confidence.', base: 1e4, growth: 30, max: 10, tier: 1 },
  { id: 'witnesses', name: 'Expert Witnesses', icon: '🔍', desc: 'Win 5% more cases per level.', base: 1000, growth: 100, max: 8, tier: 1 },
  { id: 'pointing', name: 'Dramatic Pointing', icon: '🫵', desc: '"Objection!" lasts 5s longer per level.', base: 1000, growth: 100, max: 5, tier: 1 },
  { id: 'library', name: 'Law Library', icon: '📚', desc: 'The paralegal signs 25% faster per level.', base: 1e10, growth: 100, max: 6, tier: 1 },
  { id: 'corner', name: 'Corner Offices', icon: '🪟', desc: 'Every fee ×1.5 per level.', base: 1e15, growth: 100, max: 10, tier: 2 },
  { id: 'evidence', name: 'Surprise Evidence', icon: '🧾', desc: '"Objection!" pays +50% more per level.', base: 1e17, growth: 1000, max: 4, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Small Practice',
  2: 'Big Law',
};

export const LAW_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'law.billable',
    game: 'law',
    name: 'Billable Hours',
    icon: '⏱️',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'fees',
    base: 250 * FEES_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'law.nightcourt',
    game: 'law',
    name: 'Night Court',
    icon: '🌙',
    desc: 'Offline efficiency +1%',
    currency: 'fees',
    base: 80 * FEES_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'law.retainer',
    game: 'law',
    name: 'Retainer Clients',
    icon: '📁',
    desc: 'Max offline time +10 min',
    currency: 'fees',
    base: 50 * FEES_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];

/** What Daniella shouts. */
export const OBJECTIONS = [
  'Objection! Hearsay!',
  'Objection! Leading the witness!',
  'Objection! Badgering the witness!',
  'Objection! Irrelevant, Your Honour!',
  'Objection! Pure speculation!',
  "Objection! He's lying and we all know it!",
];
