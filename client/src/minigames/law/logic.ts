import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  AVG_CASE,
  BASE_WIN,
  CASES,
  COURT_SEC,
  FEES_UNIT,
  LAWYERS,
  LAW_UPGRADES,
  OBJ_COOLDOWN,
  OBJ_MULT,
  OBJ_SEC,
  OFFICES,
  PAGES,
  PARALEGAL_SEC,
  RECESS_SEC,
  SETTLE,
  STAFF,
  TRAIN_GROWTH,
  caseDef,
  lawyerDef,
  type LawUpgId,
  type LawyerDef,
  type StaffId,
} from './config';
import { newDesk, type Desk, type LawState } from './state';

const lw = (s: GameState): LawState => s.games.law;
const upgDef = (id: LawUpgId) => LAW_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.law ?? 0;
export const units = (n: number): Decimal => D(FEES_UNIT).mul(n);
const lifetimeUnits = (s: GameState): Decimal => s.lifetime.fees.div(FEES_UNIT);

/** Dice for cases and verdicts (tests swap it for something predictable). */
let rng: () => number = () => Math.random();
export const setRng = (fn: () => number): void => {
  rng = fn;
};

// ---------- events (for sounds and banners) ----------

export type LawEvent = { kind: 'verdict'; desk: string; won: boolean; earned: Decimal };
const listeners = new Set<(e: LawEvent) => void>();
export function onLaw(fn: (e: LawEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit(e: LawEvent): void {
  for (const fn of listeners) {
    try {
      fn(e);
    } catch {
      /* a sound must never stop the court */
    }
  }
}

// ---------- the numbers ----------

export const hired = (s: GameState): LawyerDef[] => LAWYERS.filter((l) => lw(s).desks[l.id]);
export const officeOf = (s: GameState) => OFFICES[lw(s).office];

const upgMult = (s: GameState): number => {
  const u = lw(s).upg;
  return 1.25 ** u.coffee * 1.25 ** u.suits * 1.5 ** u.corner;
};

/** Fee for an average case at this desk (won, before "Objection!"). */
export function deskFee(s: GameState, id: string): Decimal {
  const lv = lw(s).desks[id]?.level ?? 0;
  return D(lawyerDef(id).fee * lv * milestoneMult(lv) * officeOf(s).mult * upgMult(s)).mul(incomeMult(s, 'law'));
}

export const winChance = (s: GameState): number => Math.min(1, BASE_WIN + 0.05 * lw(s).upg.witnesses);
export const objectionLive = (s: GameState): boolean => lw(s).objection.t > 0;
export const objMult = (s: GameState): number => OBJ_MULT + 0.5 * lw(s).upg.evidence;
export const objSec = (s: GameState): number => OBJ_SEC + 5 * lw(s).upg.pointing;
export const paralegalSec = (s: GameState): number => PARALEGAL_SEC / 1.25 ** lw(s).upg.library;

/** What a case pays on average, counting the odds of a settlement. */
const expectedShare = (s: GameState): number => winChance(s) + (1 - winChance(s)) * SETTLE;

export const fullStaff = (s: GameState): boolean => STAFF.every((x) => lw(s).staff[x.id]);
/** Seconds per case with the whole staff. */
export const autoCycleSec = (s: GameState): number => paralegalSec(s) + COURT_SEC + RECESS_SEC;

/** Fees/s from every desk run by the full staff (0 until then), on average. */
export function autoRate(s: GameState): Decimal {
  if (!fullStaff(s)) return D(0);
  return hired(s)
    .reduce((a, l) => a.add(deskFee(s, l.id)), D(0))
    .mul(AVG_CASE * expectedShare(s))
    .div(autoCycleSec(s));
}

/** Fees/s if you worked every desk by hand as fast as the court allows (about two seconds of tapping a case). */
export function fullRate(s: GameState): Decimal {
  return hired(s)
    .reduce((a, l) => a.add(deskFee(s, l.id)), D(0))
    .mul(AVG_CASE * expectedShare(s))
    .div(2 + COURT_SEC + RECESS_SEC);
}

// ---------- the steps (by hand) ----------

function startCourt(d: Desk): void {
  d.phase = 'court';
  d.t = 0;
}

export function meet(s: GameState, id: string): boolean {
  const d = lw(s).desks[id];
  if (!d || d.phase !== 'door') return false;
  Object.assign(d, { phase: 'papers', t: 0, case: CASES[Math.floor(rng() * CASES.length) % CASES.length].id, signed: 0, filed: false });
  return true;
}

export function signPage(s: GameState, id: string): boolean {
  const d = lw(s).desks[id];
  if (!d || d.phase !== 'papers' || d.signed >= PAGES) return false;
  d.signed = Math.min(PAGES, Math.floor(d.signed + 1e-9) + 1);
  return true;
}

export function fileCase(s: GameState, id: string): boolean {
  const d = lw(s).desks[id];
  if (!d || d.phase !== 'papers' || d.signed < PAGES) return false;
  d.filed = true;
  startCourt(d);
  return true;
}

/** Do whatever this desk needs next, by hand (one tap). */
export function nextStep(s: GameState, id: string): boolean {
  return meet(s, id) || signPage(s, id) || fileCase(s, id);
}

export function object(s: GameState): boolean {
  const o = lw(s).objection;
  if (o.cd > 0) return false;
  o.t = objSec(s);
  o.cd = OBJ_COOLDOWN + o.t;
  lw(s).objections++;
  return true;
}

// ---------- tick ----------

function verdict(s: GameState, ctx: TickCtx, id: string): void {
  const p = lw(s);
  const d = p.desks[id];
  const obj = objectionLive(s);
  d.won = obj || rng() < winChance(s);
  const earned = deskFee(s, id)
    .mul(caseDef(d.case).mult * (d.won ? 1 : SETTLE))
    .mul(obj ? objMult(s) : 1);
  ctx.earn('fees', earned);
  p.cases++;
  if (d.won) p.won++;
  d.phase = 'recess';
  d.t = 0;
  emit({ kind: 'verdict', desk: id, won: d.won, earned });
}

function tickDesk(s: GameState, ctx: TickCtx, id: string, dt: number): void {
  const p = lw(s);
  const d = p.desks[id];
  for (let guard = 0; guard < 20 && dt > 1e-9; guard++) {
    if (d.phase === 'door') {
      if (!p.staff.reception) return;
      meet(s, id);
      continue;
    }
    if (d.phase === 'papers') {
      if (d.signed < PAGES) {
        if (!p.staff.paralegal) return;
        const need = ((PAGES - d.signed) * paralegalSec(s)) / PAGES;
        const step = Math.min(dt, need);
        d.signed = Math.min(PAGES, d.signed + (step * PAGES) / paralegalSec(s));
        dt -= step;
        if (d.signed < PAGES - 1e-9) return;
        d.signed = PAGES;
      }
      if (!p.staff.runner) return;
      fileCase(s, id);
      continue;
    }
    if (d.phase === 'court') {
      const step = Math.min(dt, COURT_SEC - d.t);
      d.t += step;
      dt -= step;
      if (d.t >= COURT_SEC - 1e-9) verdict(s, ctx, id);
      continue;
    }
    const step = Math.min(dt, RECESS_SEC - d.t);
    d.t += step;
    dt -= step;
    if (d.t >= RECESS_SEC - 1e-9) {
      d.phase = 'door';
      d.t = 0;
    }
  }
}

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const p = lw(s);
  for (const id of Object.keys(p.desks)) if (LAWYERS.some((l) => l.id === id)) tickDesk(s, ctx, id, dt);
  p.objection.t = Math.max(0, p.objection.t - dt);
  p.objection.cd = Math.max(0, p.objection.cd - dt);
}

// ---------- shop ----------

export function isAvailable(s: GameState, l: LawyerDef): boolean {
  return tierOf(s) >= l.tier && lifetimeUnits(s).gte(l.unlock);
}

export function nextLawyer(s: GameState): { l: LawyerDef; cost: Decimal } | null {
  const l = LAWYERS.find((x) => !lw(s).desks[x.id]);
  return l ? { l, cost: units(l.cost) } : null;
}

export function hireLawyer(s: GameState): boolean {
  const next = nextLawyer(s);
  if (!next || !isAvailable(s, next.l) || !spend(s, 'fees', next.cost)) return false;
  lw(s).desks[next.l.id] = newDesk();
  return true;
}

export function trainCost(s: GameState, id: string, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(lawyerDef(id).train), TRAIN_GROWTH, lw(s).desks[id].level - 1);
}

export function affordableTrain(s: GameState, id: string): number {
  return Decimal.affordGeometricSeries(s.currencies.fees, units(lawyerDef(id).train), TRAIN_GROWTH, lw(s).desks[id].level - 1).toNumber();
}

export function trainCount(s: GameState, id: string): number {
  const a = lw(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableTrain(s, id)) : a;
}

export function train(s: GameState, id: string, n = trainCount(s, id)): boolean {
  const d = lw(s).desks[id];
  if (!d || n < 1 || !spend(s, 'fees', trainCost(s, id, n))) return false;
  d.level += n;
  return true;
}

export function nextOffice(s: GameState): { cost: Decimal; tier: number; i: number } | null {
  const i = lw(s).office + 1;
  return OFFICES[i] ? { cost: units(OFFICES[i].cost), tier: OFFICES[i].tier, i } : null;
}

export function moveOffice(s: GameState): boolean {
  const next = nextOffice(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'fees', next.cost)) return false;
  lw(s).office = next.i;
  return true;
}

export const staffCost = (id: StaffId): Decimal => units(STAFF.find((x) => x.id === id)!.cost);

export function hireStaff(s: GameState, id: StaffId): boolean {
  if (lw(s).staff[id] || !spend(s, 'fees', staffCost(id))) return false;
  lw(s).staff[id] = true;
  return true;
}

export const upgradeCost = (id: LawUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export const upgradeShown = (s: GameState, id: LawUpgId): boolean => {
  if (tierOf(s) < upgDef(id).tier) return false;
  if (id === 'library') return lw(s).staff.paralegal;
  return true;
};

export function buyUpgrade(s: GameState, id: LawUpgId): boolean {
  const u = upgDef(id);
  const level = lw(s).upg[id];
  if (level >= u.max || !upgradeShown(s, id)) return false;
  if (!spend(s, 'fees', upgradeCost(id, level))) return false;
  lw(s).upg[id] = level + 1;
  return true;
}

/** Export power: a good lawyer makes everyone's business safer. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const lawModule: MinigameModule = {
  id: 'law',
  tick,
  exports: (s) => exportToOthers('law', exportMult(s)),
};
