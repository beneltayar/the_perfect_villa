import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  BAR_MENU,
  CLEAN_SEC,
  CREW,
  DJ_COOLDOWN,
  DJ_MULT,
  DJ_SEC,
  EXPAND_GROWTH,
  HALLS,
  PARTY_SEC,
  PARTY_UPGRADES,
  PREP_SEC,
  PREP_TAPS,
  PROMO_SEC,
  TAP_TICKETS,
  VIBES_UNIT,
  hallDef,
  type CrewId,
  type HallDef,
  type PartyUpgId,
} from './config';
import { newHall, type HallRun, type PartyState } from './state';

const pt = (s: GameState): PartyState => s.games.party;
const upgDef = (id: PartyUpgId) => PARTY_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.party ?? 0;
export const units = (n: number): Decimal => D(VIBES_UNIT).mul(n);
const lifetimeUnits = (s: GameState): Decimal => s.lifetime.vibes.div(VIBES_UNIT);

// ---------- events (for sounds and banners) ----------

export type PartyEvent = { kind: 'start'; hall: string } | { kind: 'end'; hall: string; earned: Decimal };
const listeners = new Set<(e: PartyEvent) => void>();
export function onParty(fn: (e: PartyEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit(e: PartyEvent): void {
  for (const fn of listeners) {
    try {
      fn(e);
    } catch {
      /* a sound or banner must never stop the party */
    }
  }
}

// ---------- the numbers ----------

export const owned = (s: GameState): HallDef[] => HALLS.filter((h) => pt(s).halls[h.id]);
export const guestsOf = (s: GameState, id: string): number => {
  const lv = pt(s).halls[id]?.level ?? 0;
  return hallDef(id).cap * lv * milestoneMult(lv);
};

export const barOf = (s: GameState) => BAR_MENU[pt(s).bar];
const upgMult = (s: GameState): number => {
  const u = pt(s).upg;
  return 1.25 ** u.lights * 1.25 ** u.sound * 1.5 ** u.elite;
};

/** Ido on the decks. */
export const djLive = (s: GameState): boolean => pt(s).dj.t > 0;
export const djMult = (s: GameState): number => DJ_MULT + 0.5 * pt(s).upg.playlist;
export const djSec = (s: GameState): number => DJ_SEC + 10 * pt(s).upg.turntables;
export const djBoost = (s: GameState): number => (djLive(s) ? djMult(s) : 1);

/** Vibes one party in this hall pays, before the DJ. */
export function partyPayout(s: GameState, id: string): Decimal {
  return D(guestsOf(s, id) * hallDef(id).price * barOf(s).mult * upgMult(s)).mul(incomeMult(s, 'party'));
}

/** Vibes per second while a party runs here (with the DJ if he's playing). */
export const partyRate = (s: GameState, id: string): Decimal => partyPayout(s, id).div(PARTY_SEC).mul(djBoost(s));

export const promoSec = (s: GameState): number => PROMO_SEC / 1.25 ** pt(s).upg.blast;
export const prepSec = (s: GameState): number => PREP_SEC * 0.8 ** pt(s).upg.decor;

/** Seconds from booking to booking, with the whole crew. */
export const autoCycleSec = (s: GameState): number => Math.max(promoSec(s), prepSec(s)) + PARTY_SEC + CLEAN_SEC;
export const fullCrew = (s: GameState): boolean => CREW.every((c) => pt(s).crew[c.id]);

/** Vibes/s from every hall with the full crew running it (0 until then). */
export function autoRate(s: GameState): Decimal {
  if (!fullCrew(s)) return D(0);
  return owned(s).reduce((a, h) => a.add(partyPayout(s, h.id)), D(0)).div(autoCycleSec(s));
}

/** Vibes/s if every hall were partying right now. */
export const fullRate = (s: GameState): Decimal => owned(s).reduce((a, h) => a.add(partyRate(s, h.id)), D(0));

export const isReady = (h: HallRun): boolean => h.phase === 'booked' && h.sold >= 1 && h.prep >= 1 && h.stocked;

// ---------- the party steps (by hand) ----------

function startIfReady(s: GameState, id: string): void {
  const h = pt(s).halls[id];
  if (!isReady(h)) return;
  h.phase = 'party';
  h.t = 0;
  emit({ kind: 'start', hall: id });
}

export function book(s: GameState, id: string): boolean {
  const h = pt(s).halls[id];
  if (!h || h.phase !== 'free') return false;
  Object.assign(h, { phase: 'booked', t: 0, sold: 0, prep: 0, stocked: false });
  return true;
}

export function sellTickets(s: GameState, id: string): boolean {
  const h = pt(s).halls[id];
  if (!h || h.phase !== 'booked' || h.sold >= 1) return false;
  h.sold = Math.min(1, h.sold + TAP_TICKETS);
  startIfReady(s, id);
  return true;
}

export function stockBar(s: GameState, id: string): boolean {
  const h = pt(s).halls[id];
  if (!h || h.phase !== 'booked' || h.stocked) return false;
  h.stocked = true;
  startIfReady(s, id);
  return true;
}

export function setUp(s: GameState, id: string): boolean {
  const h = pt(s).halls[id];
  if (!h || h.phase !== 'booked' || h.prep >= 1) return false;
  h.prep = Math.min(1, h.prep + 1 / PREP_TAPS + 1e-9);
  startIfReady(s, id);
  return true;
}

/** Do whatever this hall needs next, by hand (one tap). Returns false if there's nothing to do. */
export function nextStep(s: GameState, id: string): boolean {
  const h = pt(s).halls[id];
  if (!h) return false;
  if (h.phase === 'free') return book(s, id);
  if (h.phase !== 'booked') return false;
  return sellTickets(s, id) || stockBar(s, id) || setUp(s, id);
}

export function djSet(s: GameState): boolean {
  const d = pt(s).dj;
  if (d.cd > 0) return false;
  d.t = djSec(s);
  d.cd = DJ_COOLDOWN + d.t;
  pt(s).djSets++;
  return true;
}

// ---------- tick ----------

function tickHall(s: GameState, ctx: TickCtx, id: string, dt: number): void {
  const p = pt(s);
  const h = p.halls[id];
  for (let guard = 0; guard < 20 && dt > 1e-9; guard++) {
    if (h.phase === 'free') {
      if (!p.crew.book) return;
      book(s, id);
      continue;
    }
    if (h.phase === 'booked') {
      if (p.crew.bar) h.stocked = true;
      // Time until the crew finish what they handle (Infinity if a step is still waiting for you).
      const tickets = h.sold >= 1 ? 0 : p.crew.promo ? (1 - h.sold) * promoSec(s) : Infinity;
      const prep = h.prep >= 1 ? 0 : p.crew.setup ? (1 - h.prep) * prepSec(s) : Infinity;
      const step = Math.min(dt, Math.max(tickets, prep, h.stocked ? 0 : Infinity));
      if (p.crew.promo) h.sold = Math.min(1, h.sold + step / promoSec(s));
      if (p.crew.setup) h.prep = Math.min(1, h.prep + step / prepSec(s));
      dt -= step;
      if (isReady(h)) startIfReady(s, id);
      else return;
      continue;
    }
    if (h.phase === 'party') {
      const step = Math.min(dt, PARTY_SEC - h.t);
      ctx.earn('vibes', partyRate(s, id).mul(step));
      h.t += step;
      dt -= step;
      if (h.t >= PARTY_SEC - 1e-9) {
        h.phase = 'cleanup';
        h.t = 0;
        p.parties++;
        p.guests += guestsOf(s, id);
        emit({ kind: 'end', hall: id, earned: partyPayout(s, id) });
      }
      continue;
    }
    // clean-up
    const step = Math.min(dt, CLEAN_SEC - h.t);
    h.t += step;
    dt -= step;
    if (h.t >= CLEAN_SEC - 1e-9) {
      h.phase = 'free';
      h.t = 0;
    }
  }
}

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const p = pt(s);
  for (const id of Object.keys(p.halls)) if (hallDef(id)) tickHall(s, ctx, id, dt);
  p.dj.t = Math.max(0, p.dj.t - dt);
  p.dj.cd = Math.max(0, p.dj.cd - dt);
}

// ---------- shop ----------

export function isAvailable(s: GameState, h: HallDef): boolean {
  return tierOf(s) >= h.tier && lifetimeUnits(s).gte(h.unlock);
}

/** The next hall for sale (it may not be available yet). */
export function nextHall(s: GameState): { h: HallDef; cost: Decimal } | null {
  const h = HALLS.find((x) => !pt(s).halls[x.id]);
  return h ? { h, cost: units(h.cost) } : null;
}

export function buyHall(s: GameState): boolean {
  const next = nextHall(s);
  if (!next || !isAvailable(s, next.h) || !spend(s, 'vibes', next.cost)) return false;
  pt(s).halls[next.h.id] = newHall();
  return true;
}

export function expandCost(s: GameState, id: string, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(hallDef(id).expand), EXPAND_GROWTH, pt(s).halls[id].level - 1);
}

export function affordableExpand(s: GameState, id: string): number {
  return Decimal.affordGeometricSeries(s.currencies.vibes, units(hallDef(id).expand), EXPAND_GROWTH, pt(s).halls[id].level - 1).toNumber();
}

export function expandCount(s: GameState, id: string): number {
  const a = pt(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableExpand(s, id)) : a;
}

export function expand(s: GameState, id: string, n = expandCount(s, id)): boolean {
  const h = pt(s).halls[id];
  if (!h || n < 1 || !spend(s, 'vibes', expandCost(s, id, n))) return false;
  h.level += n;
  return true;
}

export function nextBar(s: GameState): { cost: Decimal; tier: number; i: number } | null {
  const i = pt(s).bar + 1;
  return BAR_MENU[i] ? { cost: units(BAR_MENU[i].cost), tier: BAR_MENU[i].tier, i } : null;
}

export function buyBar(s: GameState): boolean {
  const next = nextBar(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'vibes', next.cost)) return false;
  pt(s).bar = next.i;
  return true;
}

export const crewCost = (id: CrewId): Decimal => units(CREW.find((c) => c.id === id)!.cost);

export function hireCrew(s: GameState, id: CrewId): boolean {
  if (pt(s).crew[id] || !spend(s, 'vibes', crewCost(id))) return false;
  pt(s).crew[id] = true;
  return true;
}

export const upgradeCost = (id: PartyUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export const upgradeShown = (s: GameState, id: PartyUpgId): boolean => {
  const u = upgDef(id);
  if (tierOf(s) < u.tier) return false;
  if (id === 'blast') return pt(s).crew.promo;
  if (id === 'decor') return pt(s).crew.setup;
  return true;
};

export function buyUpgrade(s: GameState, id: PartyUpgId): boolean {
  const u = upgDef(id);
  const level = pt(s).upg[id];
  if (level >= u.max || !upgradeShown(s, id)) return false;
  if (!spend(s, 'vibes', upgradeCost(id, level))) return false;
  pt(s).upg[id] = level + 1;
  return true;
}

/** Export power: everyone works harder after a good party. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const partyModule: MinigameModule = {
  id: 'party',
  tick,
  exports: (s) => exportToOthers('party', exportMult(s)),
};
