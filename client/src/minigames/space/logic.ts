import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  AUTOPILOT,
  AUTO_LAUNCH_COST,
  BASE_SPEED,
  BOOSTER_COSTS,
  BURN_SEC,
  COAST_SEC,
  COAST_TAU,
  COUNTDOWN_SEC,
  DESCENT_SEC,
  ENGINES,
  FINS,
  FUEL,
  IDLE_THROTTLE,
  LANDMARKS,
  MILES_UNIT,
  SAT_BOOST,
  SAT_LIFE,
  SLOT_COSTS,
  SPACE_UPGRADES,
  TAP_GAIN,
  THROTTLE_DECAY,
  type Engine,
  type SpaceUpgId,
} from './config';
import type { SpaceState } from './state';

const sp = (s: GameState): SpaceState => s.games.space;
const upgDef = (id: SpaceUpgId) => SPACE_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.space ?? 0;
export const units = (n: number): Decimal => D(MILES_UNIT).mul(n);
const lifetimeUnits = (s: GameState): Decimal => s.lifetime.miles.div(MILES_UNIT);

// ---------- the rocket ----------

export const engineOf = (s: GameState): Engine => ENGINES[sp(s).engine];
export const finsOf = (s: GameState) => FINS[sp(s).fins];
export const fuelMult = (level: number): number => (1 + FUEL.per * level) * milestoneMult(level);
export const noseMult = (s: GameState): number => 1 + 0.2 * sp(s).upg.nose;

/** km/s at full throttle. */
export function topSpeed(s: GameState): number {
  const r = sp(s);
  return BASE_SPEED * engineOf(s).value * finsOf(s).mult * (1 + r.boosters) * noseMult(s) * fuelMult(r.fuel);
}

export const burnTime = (s: GameState): number => BURN_SEC * (1 + 0.1 * sp(s).upg.tank);
export const satLife = (s: GameState): number => SAT_LIFE * (1 + 0.5 * sp(s).upg.orbit);
/** The lowest the throttle goes by itself: idle, or whatever the autopilot holds. */
export const throttleFloor = (s: GameState): number => (sp(s).autopilot > 0 ? AUTOPILOT[sp(s).autopilot - 1].floor : IDLE_THROTTLE);

/** Moon Miles boost from satellites in orbit. */
export const satMult = (s: GameState): number => 1 + SAT_BOOST * sp(s).sats.length;
export const maxSatMult = (s: GameState): number => 1 + SAT_BOOST * sp(s).slots;

/** Moon Miles per km flown, with every boost. */
export const milesPerKm = (s: GameState): Decimal => D(incomeMult(s, 'space')).mul(satMult(s) * 2 ** sp(s).upg.sponsor);

/** km a whole flight covers at a steady throttle. */
const coastFactor = COAST_TAU * (1 - Math.exp(-COAST_SEC / COAST_TAU));
export const flightKm = (s: GameState, thr: number): number => topSpeed(s) * thr * (burnTime(s) + coastFactor);
/** Seconds from one liftoff to the next, if you relaunch straight away. */
export const cycleSec = (s: GameState): number => COUNTDOWN_SEC + burnTime(s) + COAST_SEC + DESCENT_SEC;

/** Moon Miles/s flying flat out (tapping the whole burn). */
export const fullRate = (s: GameState): Decimal => milesPerKm(s).mul(flightKm(s, 1) / cycleSec(s));
/** Moon Miles/s with the launch crew and autopilot flying (0 before the crew). */
export const autoRate = (s: GameState): Decimal => (sp(s).autoLaunch ? milesPerKm(s).mul(flightKm(s, throttleFloor(s)) / cycleSec(s)) : D(0));

export const inFlight = (s: GameState): boolean => sp(s).phase === 'burn' || sp(s).phase === 'coast';

// ---------- actions ----------

export function launch(s: GameState): boolean {
  const r = sp(s);
  if (r.phase !== 'pad') return false;
  r.phase = 'countdown';
  r.t = 0;
  r.thr = throttleFloor(s);
  r.alt = 0;
  r.v = 0;
  r.vEnd = 0;
  r.payload = r.slots > 0 ? 1 : 0;
  return true;
}

export type TapResult = 'launch' | 'thrust' | null;

/** A tap on the rocket: launch from the pad, or open the throttle during the countdown and burn. */
export function tap(s: GameState): TapResult {
  const r = sp(s);
  if (r.phase === 'pad') return launch(s) ? 'launch' : null;
  if (r.phase !== 'countdown' && r.phase !== 'burn') return null;
  r.thr = Math.min(1, r.thr + TAP_GAIN);
  r.taps++;
  return 'thrust';
}

export const canDeploy = (s: GameState): boolean => inFlight(s) && sp(s).payload > 0 && sp(s).sats.length < sp(s).slots;

/** Drop the satellite off in orbit. */
export function deploy(s: GameState): boolean {
  if (!canDeploy(s)) return false;
  const r = sp(s);
  r.payload--;
  r.sats.push(satLife(s));
  return true;
}

// ---------- flight ----------

export type FlightEvent =
  | { kind: 'liftoff' }
  | { kind: 'cutoff' }
  | { kind: 'landmark'; name: string; icon: string }
  | { kind: 'apogee'; km: number; record: boolean; earned: Decimal }
  | { kind: 'landed' }
  | { kind: 'deploy' };
type Listener = (e: FlightEvent) => void;
const listeners = new Set<Listener>();
/** The view listens for sounds, banners and pops. */
export function onFlight(fn: Listener): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Throttle after `dt` seconds with no taps, and the throttle-seconds spent on the way. */
function settle(thr: number, floor: number, dt: number): { thr: number; area: number } {
  const e = Math.exp(-THROTTLE_DECAY * dt);
  return { thr: floor + (thr - floor) * e, area: floor * dt + ((thr - floor) * (1 - e)) / THROTTLE_DECAY };
}

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const r = sp(s);
  const say = (e: FlightEvent) => {
    if (ctx.offline) return;
    listeners.forEach((l) => {
      try {
        l(e);
      } catch {
        /* a sound or banner failing must never stop the flight */
      }
    });
  };
  if (r.sats.length) r.sats = r.sats.map((t) => t - dt).filter((t) => t > 0);

  const floor = throttleFloor(s);
  const speed = topSpeed(s);
  const burn = burnTime(s);
  let left = dt;
  let km = 0;
  // A few phases per tick at most, even for long offline steps.
  for (let guard = 0; guard < 50 && left > 1e-9; guard++) {
    if (r.phase === 'pad') {
      if (!r.autoLaunch) break;
      launch(s);
      continue;
    }
    if (r.phase === 'countdown') {
      const step = Math.min(left, COUNTDOWN_SEC - r.t);
      r.thr = settle(r.thr, floor, step).thr;
      r.t += step;
      left -= step;
      if (r.t >= COUNTDOWN_SEC - 1e-9) {
        r.phase = 'burn';
        r.t = 0;
        r.flights++;
        say({ kind: 'liftoff' });
      }
      continue;
    }
    if (r.phase === 'burn' || r.phase === 'coast') {
      if (r.autopilot > 0 && canDeploy(s) && deploy(s)) say({ kind: 'deploy' });
    }
    if (r.phase === 'burn') {
      const step = Math.min(left, burn - r.t);
      const { thr, area } = settle(r.thr, floor, step);
      const d = speed * area;
      const before = r.alt;
      r.alt += d;
      km += d;
      r.thr = thr;
      r.v = speed * thr;
      r.t += step;
      left -= step;
      for (const m of LANDMARKS) if (before < m.km && r.alt >= m.km) say({ kind: 'landmark', name: m.name, icon: m.icon });
      if (r.t >= burn - 1e-9) {
        r.phase = 'coast';
        r.t = 0;
        r.vEnd = r.v;
        say({ kind: 'cutoff' });
      }
      continue;
    }
    if (r.phase === 'coast') {
      const step = Math.min(left, COAST_SEC - r.t);
      const d = r.vEnd * COAST_TAU * (Math.exp(-r.t / COAST_TAU) - Math.exp(-(r.t + step) / COAST_TAU));
      const before = r.alt;
      r.alt += d;
      km += d;
      r.t += step;
      r.v = r.vEnd * Math.exp(-r.t / COAST_TAU);
      left -= step;
      for (const m of LANDMARKS) if (before < m.km && r.alt >= m.km) say({ kind: 'landmark', name: m.name, icon: m.icon });
      if (r.t >= COAST_SEC - 1e-9) {
        const record = r.alt > r.best;
        if (record) r.best = r.alt;
        say({ kind: 'apogee', km: r.alt, record, earned: milesPerKm(s).mul(r.alt) });
        r.phase = 'descent';
        r.t = 0;
        r.v = 0;
        r.thr = 0;
      }
      continue;
    }
    // descent
    const step = Math.min(left, DESCENT_SEC - r.t);
    r.t += step;
    left -= step;
    if (r.t >= DESCENT_SEC - 1e-9) {
      r.phase = 'pad';
      r.t = 0;
      r.payload = 0;
      say({ kind: 'landed' });
    }
  }
  if (km > 0) ctx.earn('miles', milesPerKm(s).mul(km));
}

// ---------- hangar ----------

export const isAvailable = (s: GameState, e: Engine): boolean => tierOf(s) >= e.tier && lifetimeUnits(s).gte(e.unlock);

export function nextEngine(s: GameState): { e: Engine; i: number; cost: Decimal } | null {
  const i = sp(s).engine + 1;
  const e = ENGINES[i];
  return e ? { e, i, cost: units(e.cost) } : null;
}

export function buyEngine(s: GameState): boolean {
  const next = nextEngine(s);
  if (!next || !isAvailable(s, next.e) || !spend(s, 'miles', next.cost)) return false;
  sp(s).engine = next.i;
  return true;
}

export function nextFins(s: GameState): { cost: Decimal; tier: number; i: number } | null {
  const i = sp(s).fins + 1;
  return FINS[i] ? { cost: units(FINS[i].cost), tier: FINS[i].tier, i } : null;
}

export function buyFins(s: GameState): boolean {
  const next = nextFins(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'miles', next.cost)) return false;
  sp(s).fins = next.i;
  return true;
}

export function nextBooster(s: GameState): { cost: Decimal; tier: number } | null {
  const next = BOOSTER_COSTS[sp(s).boosters];
  return next ? { cost: units(next.cost), tier: next.tier } : null;
}

export function buyBooster(s: GameState): boolean {
  const next = nextBooster(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'miles', next.cost)) return false;
  sp(s).boosters++;
  return true;
}

export function fuelCost(s: GameState, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(FUEL.base), FUEL.growth, sp(s).fuel);
}

export function affordableFuel(s: GameState): number {
  return Decimal.affordGeometricSeries(s.currencies.miles, units(FUEL.base), FUEL.growth, sp(s).fuel).toNumber();
}

export function fuelCount(s: GameState): number {
  const a = sp(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableFuel(s)) : a;
}

export function buyFuel(s: GameState, n = fuelCount(s)): boolean {
  if (n < 1 || !spend(s, 'miles', fuelCost(s, n))) return false;
  sp(s).fuel += n;
  return true;
}

// ---------- mission control ----------

export function nextSlot(s: GameState): { cost: Decimal; tier: number } | null {
  const next = SLOT_COSTS[sp(s).slots];
  return next ? { cost: units(next.cost), tier: next.tier } : null;
}

export function buySlot(s: GameState): boolean {
  const next = nextSlot(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'miles', next.cost)) return false;
  sp(s).slots++;
  return true;
}

export const autoLaunchCost = (): Decimal => units(AUTO_LAUNCH_COST);

export function buyAutoLaunch(s: GameState): boolean {
  if (sp(s).autoLaunch || !spend(s, 'miles', autoLaunchCost())) return false;
  sp(s).autoLaunch = true;
  return true;
}

export function nextAutopilot(s: GameState): { cost: Decimal; tier: number; floor: number } | null {
  const next = AUTOPILOT[sp(s).autopilot];
  return next ? { cost: units(next.cost), tier: next.tier, floor: next.floor } : null;
}

export function buyAutopilot(s: GameState): boolean {
  const next = nextAutopilot(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'miles', next.cost)) return false;
  sp(s).autopilot++;
  return true;
}

export const upgradeCost = (id: SpaceUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export const upgradeShown = (s: GameState, id: SpaceUpgId): boolean => {
  const u = upgDef(id);
  if (tierOf(s) < u.tier) return false;
  if (id === 'orbit') return sp(s).slots > 0;
  return sp(s).upg[id] > 0 || lifetimeUnits(s).gte(u.unlock);
};

export function buyUpgrade(s: GameState, id: SpaceUpgId): boolean {
  const u = upgDef(id);
  const level = sp(s).upg[id];
  if (level >= u.max || !upgradeShown(s, id)) return false;
  if (!spend(s, 'miles', upgradeCost(id, level))) return false;
  sp(s).upg[id] = level + 1;
  return true;
}

/** Export power: everyone wants a launch party. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const spaceModule: MinigameModule = {
  id: 'space',
  tick,
  exports: (s) => exportToOthers('space', exportMult(s)),
};
