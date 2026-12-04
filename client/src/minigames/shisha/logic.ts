import { boostLive, boostMult, fireBoost, tickBoost } from '../../engine/boost';
import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  BASE_STAY,
  BASE_TIP,
  COAL,
  COLORS,
  DEMAND,
  FLAVORS,
  MATCH_MULT,
  MENU_SIZE,
  ORDER_PATIENCE,
  PIPES,
  PUFF_UNIT,
  QUEUE_MAX,
  QUEUE_PATIENCE,
  SCHNEIDER_SHARE,
  SEAT_COSTS,
  SHISHA_UPGRADES,
  START_SEATS,
  VIP_CHANCE,
  VIP_COLOR,
  VIP_COSTS,
  VIP_MULT,
  WAITER_COSTS,
  WAITER_SEC,
  flavorDef,
  type Flavor,
  type ShishaUpgId,
} from './config';
import type { Customer, ShishaState } from './state';

const bar = (s: GameState): ShishaState => s.games.shisha;
const upgDef = (id: ShishaUpgId) => SHISHA_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.shisha ?? 0;
export const units = (n: number): Decimal => D(PUFF_UNIT).mul(n);
const lifetimeUnits = (s: GameState): Decimal => s.lifetime.puffs.div(PUFF_UNIT);

// ---------- couches ----------

/** VIP couch ids start here, so adding regular couches never moves them. */
export const VIP_BASE = 100;
export const isVipSeat = (seat: number): boolean => seat >= VIP_BASE;

export function seatIds(s: GameState): number[] {
  const b = bar(s);
  return [...Array.from({ length: b.seats }, (_, i) => i), ...Array.from({ length: b.vipSeats }, (_, i) => VIP_BASE + i)];
}

/** Colour index of a regular couch (-1 = VIP). */
export const seatColor = (seat: number): number => (isVipSeat(seat) ? -1 : seat % COLORS.length);
export const colorHex = (c: number): string => (c < 0 ? VIP_COLOR : COLORS[c].hex);

export const occupant = (s: GameState, seat: number): Customer | undefined => bar(s).customers.find((c) => c.seat === seat);
export const freeSeats = (s: GameState): number[] => seatIds(s).filter((id) => !occupant(s, id));
export const queue = (s: GameState): Customer[] => bar(s).customers.filter((c) => c.phase === 'queue');

// ---------- menu and money ----------

/** What customers order: your newest flavours (the menu board only fits a few). */
export function menu(s: GameState): Flavor[] {
  return bar(s)
    .learned.map(flavorDef)
    .sort((a, b) => b.value - a.value)
    .slice(0, MENU_SIZE[Math.max(1, tierOf(s))] ?? 3);
}

/** The counter: the menu, plus any older flavour someone in the bar still wants. */
export function counter(s: GameState): Flavor[] {
  const ids = new Set([...menu(s).map((f) => f.id), ...bar(s).customers.map((c) => c.flavor)]);
  return FLAVORS.filter((f) => ids.has(f.id)).sort((a, b) => b.value - a.value);
}

export const stayTime = (s: GameState): number => BASE_STAY * (1 + 0.2 * bar(s).upg.stay);
export const tipRate = (s: GameState): number => BASE_TIP + 0.1 * bar(s).upg.tip;
export const coalMult = (level: number): number => (1 + COAL.per * level) * milestoneMult(level);
export const pipeOf = (s: GameState) => PIPES[bar(s).pipe];

/** Everything inside the bar that multiplies every customer. */
export const barMult = (s: GameState): number => pipeOf(s).mult * coalMult(bar(s).coal) * 2 ** bar(s).upg.lounge;

/** The best taste you stock: Schneider smokes it, and it sets what every pipe in the bar is worth. */
export const bestTaste = (s: GameState): Flavor => menu(s)[0] ?? FLAVORS[0];

/**
 * Units per second a smoking customer brings in, before outside boosts. Every taste on the menu is
 * worth the same (your best one), so it never matters which one they ordered.
 */
export function customerUnits(s: GameState, c: Customer): number {
  return bestTaste(s).value * barMult(s) * (c.match ? MATCH_MULT : 1) * (c.color < 0 ? VIP_MULT : 1);
}

/** Schneider's own pipe, on his big couch: always lit, even with an empty bar. */
export const schneiderUnits = (s: GameState): number => bestTaste(s).value * barMult(s);

const smokingUnits = (s: GameState): number => bar(s).customers.reduce((a, c) => a + (c.phase === 'smoke' ? customerUnits(s, c) : 0), 0);

/** What a customer pays themselves; Schneider takes the rest (he smokes along with every guest). */
export const customerRate = (s: GameState, c: Customer): Decimal => D(customerUnits(s, c) * (1 - SCHNEIDER_SHARE)).mul(incomeMult(s, 'shisha') * passMult(s));

/** Schneider's couch: his own pipe plus his share of everyone smoking. */
export const schneiderRate = (s: GameState): Decimal => D(schneiderUnits(s) + SCHNEIDER_SHARE * smokingUnits(s)).mul(incomeMult(s, 'shisha') * passMult(s));

/** Puffs per second right now, from everyone smoking (Schneider included). */
export const puffRate = (s: GameState): Decimal => D(schneiderUnits(s) + smokingUnits(s)).mul(incomeMult(s, 'shisha') * passMult(s));

/** What a full bar of matched customers on the top flavour would pay per second, with tips. */
export function fullBarRate(s: GameState): Decimal {
  const b = bar(s);
  const u = schneiderUnits(s) + bestTaste(s).value * barMult(s) * MATCH_MULT * (b.seats + b.vipSeats * VIP_MULT) * (1 + tipRate(s));
  return D(u).mul(incomeMult(s, 'shisha') * passMult(s));
}

// ---------- customers ----------

/** Customers per second at the door: a bit more than the couches can take, and never slower than one every 6s. */
export const arrivalRate = (s: GameState): number => Math.max(1 / 6, (DEMAND * seatIds(s).length) / (stayTime(s) + 10));

function spawn(s: GameState, rnd = Math.random): Customer | null {
  const b = bar(s);
  const items = menu(s);
  if (!items.length || queue(s).length >= QUEUE_MAX) return null;
  const vip = b.vipSeats > 0 && rnd() < VIP_CHANCE;
  const color = vip ? -1 : seatColor(Math.floor(rnd() * b.seats));
  const c: Customer = {
    id: b.nextId++,
    color,
    flavor: items[Math.floor(rnd() * items.length)].id,
    phase: 'queue',
    t: QUEUE_PATIENCE * (vip ? 0.5 : 1),
    seat: -1,
    match: false,
    paid: 0,
  };
  b.customers.push(c);
  return c;
}

/** Can this customer sit on this couch? VIP couches are for VIPs only, and VIPs sit nowhere else. */
export const canSit = (c: Customer, seat: number): boolean => isVipSeat(seat) === c.color < 0;

export function seat(s: GameState, id: number, seatId: number): boolean {
  const c = bar(s).customers.find((x) => x.id === id);
  if (!c || c.phase !== 'queue' || !seatIds(s).includes(seatId) || occupant(s, seatId) || !canSit(c, seatId)) return false;
  c.phase = 'order';
  c.seat = seatId;
  c.match = c.color === seatColor(seatId);
  c.t = ORDER_PATIENCE * (c.color < 0 ? 0.5 : 1);
  return true;
}

export type ServeResult = 'served' | 'wrong' | null;

/** Bring a shisha to a couch. Only the flavour they asked for will do. */
export function serve(s: GameState, seatId: number, flavor: string): ServeResult {
  const c = occupant(s, seatId);
  if (!c || c.phase !== 'order') return null;
  if (c.flavor !== flavor) return 'wrong';
  c.phase = 'smoke';
  c.t = stayTime(s);
  return 'served';
}

export interface BarEvent {
  kind: 'tip' | 'walkout';
  seat: number;
  customer: Customer;
  amount?: Decimal;
}
type Listener = (e: BarEvent) => void;
const listeners = new Set<Listener>();
/** The view listens to pop tips and walk-outs. */
export function onBar(fn: Listener): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** One waiter action: serve whoever has waited longest, else seat someone (their colour if possible). */
export function waiterAct(s: GameState): boolean {
  const b = bar(s);
  const waiting = b.customers.filter((c) => c.phase === 'order').sort((x, y) => x.t - y.t)[0];
  if (waiting) return serve(s, waiting.seat, waiting.flavor) === 'served';
  const free = freeSeats(s);
  for (const c of queue(s).sort((x, y) => x.t - y.t)) {
    const spot = free.find((id) => canSit(c, id) && seatColor(id) === c.color) ?? free.find((id) => canSit(c, id));
    if (spot !== undefined) return seat(s, c.id, spot);
  }
  return false;
}

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const b = bar(s);
  b.arrive += arrivalRate(s) * dt;
  while (b.arrive >= 1) {
    b.arrive -= 1;
    spawn(s);
  }
  b.work += (b.waiters * dt) / WAITER_SEC;
  while (b.work >= 1 && waiterAct(s)) b.work -= 1;
  b.work = Math.min(b.work, Math.max(1, b.waiters));

  const mult = incomeMult(s, 'shisha') * passMult(s);
  const passing = passLive(s);
  ctx.earn('puffs', D(schneiderUnits(s) * dt).mul(mult));
  const gone: Customer[] = [];
  for (const c of b.customers) {
    if (c.phase !== 'smoke') {
      if (!passing) c.t -= dt;
      if (c.t <= 0) {
        gone.push(c);
        b.lost++;
        if (!ctx.offline) listeners.forEach((l) => l({ kind: 'walkout', seat: c.seat, customer: c }));
      }
      continue;
    }
    const sec = Math.min(dt, c.t);
    const u = customerUnits(s, c) * sec;
    c.paid += u;
    ctx.earn('puffs', D(u).mul(mult));
    c.t -= dt;
    if (c.t <= 0) {
      const tip = D(c.paid * tipRate(s)).mul(mult);
      ctx.earn('puffs', tip);
      gone.push(c);
      b.served++;
      if (!ctx.offline) listeners.forEach((l) => l({ kind: 'tip', seat: c.seat, customer: c, amount: tip }));
    }
  }
  if (gone.length) b.customers = b.customers.filter((c) => !gone.includes(c));
  tickBoost(b.pass, dt);
}

/** Puff Puff Pass: Schneider passes the hookah round the room. Puffs ×2, and nobody waiting gives up. */
export const passLive = (s: GameState): boolean => boostLive(bar(s).pass);
export const passMult = (s: GameState): number => boostMult(bar(s).pass);
export const puffPuffPass = (s: GameState): boolean => fireBoost(bar(s).pass);

// ---------- flavours ----------

export const isLearned = (s: GameState, id: string): boolean => bar(s).learned.includes(id);
export const isAvailable = (s: GameState, f: Flavor): boolean => tierOf(s) >= f.tier && lifetimeUnits(s).gte(f.unlock);
export const nextFlavor = (s: GameState): Flavor | null => FLAVORS.find((f) => !isAvailable(s, f) && tierOf(s) >= f.tier) ?? null;
export const learnCost = (f: Flavor): Decimal => units(f.cost);

export function learn(s: GameState, id: string): boolean {
  const f = flavorDef(id);
  if (isLearned(s, id) || !isAvailable(s, f)) return false;
  if (!spend(s, 'puffs', learnCost(f))) return false;
  bar(s).learned.push(id);
  return true;
}

// ---------- shop ----------

export function nextPipe(s: GameState): { cost: Decimal; tier: number; i: number } | null {
  const i = bar(s).pipe + 1;
  return PIPES[i] ? { cost: units(PIPES[i].cost), tier: PIPES[i].tier, i } : null;
}

export function buyPipe(s: GameState): boolean {
  const next = nextPipe(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'puffs', next.cost)) return false;
  bar(s).pipe = next.i;
  return true;
}

export function nextSeat(s: GameState): { cost: Decimal; tier: number } | null {
  const next = SEAT_COSTS[bar(s).seats - START_SEATS];
  return next ? { cost: units(next.cost), tier: next.tier } : null;
}

export function buySeat(s: GameState): boolean {
  const next = nextSeat(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'puffs', next.cost)) return false;
  bar(s).seats++;
  return true;
}

export function nextVip(s: GameState): Decimal | null {
  const c = VIP_COSTS[bar(s).vipSeats];
  return c === undefined ? null : units(c);
}

export function buyVip(s: GameState): boolean {
  const cost = nextVip(s);
  if (!cost || tierOf(s) < 2 || !spend(s, 'puffs', cost)) return false;
  bar(s).vipSeats++;
  return true;
}

export function nextWaiter(s: GameState): { cost: Decimal; tier: number } | null {
  const next = WAITER_COSTS[bar(s).waiters];
  return next ? { cost: units(next.cost), tier: next.tier } : null;
}

export function hireWaiter(s: GameState): boolean {
  const next = nextWaiter(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'puffs', next.cost)) return false;
  bar(s).waiters++;
  return true;
}

export function coalCost(s: GameState, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(COAL.base), COAL.growth, bar(s).coal);
}

export function affordableCoal(s: GameState): number {
  return Decimal.affordGeometricSeries(s.currencies.puffs, units(COAL.base), COAL.growth, bar(s).coal).toNumber();
}

export function coalCount(s: GameState): number {
  const a = bar(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableCoal(s)) : a;
}

export function buyCoal(s: GameState, n = coalCount(s)): boolean {
  if (n < 1 || !spend(s, 'puffs', coalCost(s, n))) return false;
  bar(s).coal += n;
  return true;
}

export const upgradeCost = (id: ShishaUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export const upgradeShown = (s: GameState, id: ShishaUpgId): boolean => {
  const u = upgDef(id);
  return tierOf(s) >= u.tier && (bar(s).upg[id] > 0 || lifetimeUnits(s).gte(u.unlock));
};

export function buyUpgrade(s: GameState, id: ShishaUpgId): boolean {
  const u = upgDef(id);
  const level = bar(s).upg[id];
  if (level >= u.max || !upgradeShown(s, id)) return false;
  if (!spend(s, 'puffs', upgradeCost(id, level))) return false;
  bar(s).upg[id] = level + 1;
  return true;
}

/** Export power: everyone needs somewhere to unwind. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const shishaModule: MinigameModule = {
  id: 'shisha',
  tick,
  exports: (s) => exportToOthers('shisha', exportMult(s)),
};
