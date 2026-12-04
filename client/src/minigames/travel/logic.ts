import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { boostLive, fireBoost, tickBoost } from '../../engine/boost';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  ANIMALS,
  BACK_SEC,
  BOOKING_SEC,
  BUS_GROWTH,
  CAMERA_CATCH,
  DESTS,
  GUIDE_BONUS,
  HOOPOE_CHANCE,
  LEOPARD_CHANCE,
  MARKS_UNIT,
  PHOTO_BONUS,
  SCOUT_EVERY,
  SCOUT_NEED,
  SCOUT_SEC,
  SEATS,
  SPOT_EVERY,
  SPOT_SEC,
  STAFF,
  TRAVEL_UPGRADES,
  TRIP_SEC,
  VEHICLES,
  animalDef,
  destDef,
  type DestDef,
  type StaffId,
  type TravelUpgId,
} from './config';
import { newJeep, type Jeep, type TravelState } from './state';

const tv = (s: GameState): TravelState => s.games.travel;
const upgDef = (id: TravelUpgId) => TRAVEL_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.travel ?? 0;
export const units = (n: number): Decimal => D(MARKS_UNIT).mul(n);
const lifetimeUnits = (s: GameState): Decimal => s.lifetime.marks.div(MARKS_UNIT);

/** Dice for the animals (tests swap it for something predictable). */
let rng: () => number = () => Math.random();
export const setRng = (fn: () => number): void => {
  rng = fn;
};

// ---------- events (for sounds and banners) ----------

export type TravelEvent =
  | { kind: 'snap'; animal: string; first: boolean }
  | { kind: 'trip'; dest: string; pay: Decimal }
  | { kind: 'scouted'; dest: string }
  | { kind: 'scoutFailed'; dest: string };
const listeners = new Set<(e: TravelEvent) => void>();
export function onTravel(fn: (e: TravelEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit(e: TravelEvent): void {
  for (const fn of listeners) {
    try {
      fn(e);
    } catch {
      /* a sound must never stop the tour */
    }
  }
}

// ---------- the numbers ----------

/** Destinations bought (scouted or not), in catalogue order. */
export const bought = (s: GameState): DestDef[] => DESTS.filter((d) => tv(s).dests[d.id]);
/** Destinations open for tours. */
export const open = (s: GameState): DestDef[] => bought(s).filter((d) => tv(s).dests[d.id].scouted);
export const vehicleOf = (s: GameState) => VEHICLES[tv(s).vehicle];

/** Field Guide: every species photographed by hand at least once. */
export const speciesSeen = (s: GameState): number => ANIMALS.filter((a) => (tv(s).guide[a.id] ?? 0) > 0).length;
export const guideMult = (s: GameState): number => 1 + GUIDE_BONUS * speciesSeen(s);

const upgMult = (s: GameState): number => {
  const u = tv(s).upg;
  return 1.25 ** u.hummus * 1.25 ** u.stories * 1.5 ** u.lodge;
};

/** A trip's fare at this destination with no photos and no Golden Hour. */
export function destFare(s: GameState, id: string): Decimal {
  const lv = tv(s).dests[id]?.level ?? 0;
  return D(destDef(id).fee * lv * milestoneMult(lv) * vehicleOf(s).mult * upgMult(s) * guideMult(s)).mul(incomeMult(s, 'travel'));
}

export const tripSec = (s: GameState): number => TRIP_SEC * 0.9 ** tv(s).upg.boots;
export const spotSec = (s: GameState): number => SPOT_SEC + 0.3 * tv(s).upg.lens;
/** Animals that peek out on an ordinary trip. */
export const animalsPerTrip = (s: GameState): number => Math.floor(tripSec(s) / SPOT_EVERY);
export const cameraCatch = (s: GameState): number => (tv(s).staff.cameras ? CAMERA_CATCH + 0.1 * tv(s).upg.nightvision : 0);
export const photoMult = (pts: number): number => 1 + PHOTO_BONUS * pts;

export const goldenLive = (s: GameState): boolean => boostLive(tv(s).golden);
export const goldenMult = (s: GameState): number => 2 + 0.5 * tv(s).upg.procam;
export const goldenSec = (s: GameState): number => 30 + 5 * tv(s).upg.sunset;

/** Photo points on a finished trip: the ones taken by hand, plus the trail cameras' share of the rest. */
export const tripPoints = (s: GameState, j: Jeep): number => j.pts + cameraCatch(s) * Math.max(0, animalsPerTrip(s) - j.snapped);

export const fullStaff = (s: GameState): boolean => STAFF.every((x) => tv(s).staff[x.id]);
export const autoCycleSec = (s: GameState): number => BOOKING_SEC + tripSec(s) + BACK_SEC;

/** Trail Marks/s from every jeep run by the full staff (0 until then), on average. */
export function autoRate(s: GameState): Decimal {
  if (!fullStaff(s)) return D(0);
  const f = photoMult(cameraCatch(s) * animalsPerTrip(s));
  return open(s)
    .reduce((a, d) => a.add(destFare(s, d.id)), D(0))
    .mul(f)
    .div(autoCycleSec(s));
}

/** Trail Marks/s working every jeep by hand and photographing everything on the couple's trip. */
export function fullRate(s: GameState): Decimal {
  const cam = photoMult(cameraCatch(s) * animalsPerTrip(s));
  const all = photoMult(animalsPerTrip(s));
  return open(s)
    .reduce((a, d) => a.add(destFare(s, d.id).mul(d.id === tv(s).ride ? all : cam)), D(0))
    .div(2 + tripSec(s) + BACK_SEC);
}

// ---------- the steps (by hand) ----------

const jeepOf = (s: GameState, id: string): Jeep | undefined => {
  const j = tv(s).dests[id];
  return j?.scouted ? j : undefined;
};

/** One tourist hops in. */
export function board(s: GameState, id: string): boolean {
  const j = jeepOf(s, id);
  if (!j || j.phase !== 'boarding' || j.seats >= SEATS) return false;
  j.seats = Math.min(SEATS, Math.floor(j.seats + 1e-9) + 1);
  return true;
}

/** Send a full jeep on its trip. */
export function depart(s: GameState, id: string): boolean {
  const j = jeepOf(s, id);
  if (!j || j.phase !== 'boarding' || j.seats < SEATS - 1e-9) return false;
  Object.assign(j, { phase: 'trip', t: 0, pts: 0, snapped: 0, seats: SEATS });
  if (id === tv(s).ride && !tv(s).scout) {
    tv(s).sight = null;
    tv(s).spotIn = 0.8;
  }
  return true;
}

/** Do whatever this jeep needs next, by hand (one tap). */
export function nextStep(s: GameState, id: string): boolean {
  return board(s, id) || depart(s, id);
}

/** Artyum and Nastya hop into this jeep: its trip is the one in the viewfinder. */
export function rideAlong(s: GameState, id: string): boolean {
  const p = tv(s);
  if (!jeepOf(s, id) || p.ride === id) return false;
  p.ride = id;
  if (!p.scout) {
    p.sight = null;
    p.spotIn = 0.8;
  }
  return true;
}

/** Set off to scout a destination you bought: photograph its signature animal SCOUT_NEED times. */
export function startScout(s: GameState, id: string): boolean {
  const p = tv(s);
  const j = p.dests[id];
  if (!j || j.scouted || p.scout) return false;
  p.scout = { id, t: 0, found: 0 };
  p.sight = null;
  p.spotIn = 0.6;
  return true;
}

/** Tap the animal in the viewfinder. */
export function snap(s: GameState): boolean {
  const p = tv(s);
  const sg = p.sight;
  if (!sg || sg.snapped || sg.t >= sg.dur) return false;
  sg.snapped = true;
  sg.dur = Math.min(sg.dur, sg.t + 0.5); // it bolts after the flash
  const first = !(p.guide[sg.animal] > 0);
  p.guide[sg.animal] = (p.guide[sg.animal] ?? 0) + 1;
  p.photos++;
  emit({ kind: 'snap', animal: sg.animal, first });
  if (p.scout) {
    if (sg.animal === destDef(p.scout.id).animals[0] && ++p.scout.found >= SCOUT_NEED) {
      const id = p.scout.id;
      p.dests[id].scouted = true;
      p.scout = null;
      p.ride = id;
      p.sight = null;
      p.spotIn = 0.8;
      emit({ kind: 'scouted', dest: id });
    }
    return true;
  }
  const j = jeepOf(s, p.ride);
  if (j && j.phase === 'trip') {
    j.pts += animalDef(sg.animal).pts;
    j.snapped++;
  }
  return true;
}

export function goldenHour(s: GameState): boolean {
  return fireBoost(tv(s).golden, goldenSec(s));
}

// ---------- tick ----------

/** Is anything showing in the viewfinder right now? */
export const viewActive = (s: GameState): boolean => {
  const p = tv(s);
  return !!p.scout || jeepOf(s, p.ride)?.phase === 'trip';
};

function spawn(s: GameState): void {
  const p = tv(s);
  let animal: string;
  if (p.scout) animal = destDef(p.scout.id).animals[0];
  else {
    const d = destDef(p.ride);
    const r = rng();
    if (d.leopard && r < LEOPARD_CHANCE) animal = 'leopard';
    else if (r < LEOPARD_CHANCE + HOOPOE_CHANCE) animal = 'hoopoe';
    else animal = d.animals[Math.floor(rng() * d.animals.length) % d.animals.length];
  }
  const last = p.sight?.spot ?? -1;
  let spot = Math.floor(rng() * 6) % 6;
  if (spot === last) spot = (spot + 1) % 6;
  p.sight = { animal, spot, t: 0, dur: spotSec(s), snapped: false };
  p.sightings++;
}

function tickView(s: GameState, dt: number): void {
  const p = tv(s);
  if (p.scout) {
    p.scout.t += dt;
    if (p.scout.t >= SCOUT_SEC) {
      const id = p.scout.id;
      p.scout = null;
      p.sight = null;
      emit({ kind: 'scoutFailed', dest: id });
      return;
    }
  }
  if (!viewActive(s)) {
    p.sight = null;
    return;
  }
  if (p.sight) {
    p.sight.t += dt;
    if (p.sight.t >= p.sight.dur) p.sight = null;
  }
  // Golden Hour brings the animals out more often.
  p.spotIn -= dt * (goldenLive(s) && !p.scout ? 1.5 : 1);
  if (p.spotIn <= 0 && !p.sight) {
    spawn(s);
    p.spotIn = Math.max(0, p.spotIn) + (p.scout ? SCOUT_EVERY : SPOT_EVERY);
  }
}

function payTrip(s: GameState, ctx: TickCtx, id: string, j: Jeep): void {
  const p = tv(s);
  const pts = tripPoints(s, j);
  const pay = destFare(s, id)
    .mul(photoMult(pts))
    .mul(goldenLive(s) ? goldenMult(s) : 1);
  ctx.earn('marks', pay);
  j.lastPay = pay.toString();
  j.lastPhotos = Math.round(j.snapped + cameraCatch(s) * Math.max(0, animalsPerTrip(s) - j.snapped));
  p.trips++;
  j.phase = 'back';
  j.t = 0;
  emit({ kind: 'trip', dest: id, pay });
}

function tickJeep(s: GameState, ctx: TickCtx, id: string, dt: number): void {
  const p = tv(s);
  const j = p.dests[id];
  for (let guard = 0; guard < 20 && dt > 1e-9; guard++) {
    if (j.phase === 'boarding') {
      if (j.seats < SEATS - 1e-9) {
        if (!p.staff.desk) return;
        const need = ((SEATS - j.seats) * BOOKING_SEC) / SEATS;
        const step = Math.min(dt, need);
        j.seats = Math.min(SEATS, j.seats + (step * SEATS) / BOOKING_SEC);
        dt -= step;
        if (j.seats < SEATS - 1e-9) return;
        j.seats = SEATS;
      }
      if (!p.staff.guides) return;
      depart(s, id);
      continue;
    }
    if (j.phase === 'trip') {
      const len = tripSec(s);
      const step = Math.min(dt, len - j.t);
      j.t += step;
      dt -= step;
      if (j.t >= len - 1e-9) payTrip(s, ctx, id, j);
      continue;
    }
    const step = Math.min(dt, BACK_SEC - j.t);
    j.t += step;
    dt -= step;
    if (j.t >= BACK_SEC - 1e-9) Object.assign(j, { phase: 'boarding', t: 0, seats: 0 });
  }
}

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const p = tv(s);
  for (const d of DESTS) if (p.dests[d.id]?.scouted) tickJeep(s, ctx, d.id, dt);
  tickView(s, dt);
  tickBoost(p.golden, dt);
}

// ---------- shop ----------

export function isAvailable(s: GameState, d: DestDef): boolean {
  return tierOf(s) >= d.tier && lifetimeUnits(s).gte(d.unlock);
}

export function nextDest(s: GameState): { d: DestDef; cost: Decimal } | null {
  const d = DESTS.find((x) => !tv(s).dests[x.id]);
  return d ? { d, cost: units(d.cost) } : null;
}

/** Buy the next destination. It opens once Artyum and Nastya scout it. */
export function buyDest(s: GameState): boolean {
  const next = nextDest(s);
  if (!next || !isAvailable(s, next.d) || !spend(s, 'marks', next.cost)) return false;
  tv(s).dests[next.d.id] = newJeep(false);
  return true;
}

export function busCost(s: GameState, id: string, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(destDef(id).bus), BUS_GROWTH, tv(s).dests[id].level - 1);
}

export function affordableBus(s: GameState, id: string): number {
  return Decimal.affordGeometricSeries(s.currencies.marks, units(destDef(id).bus), BUS_GROWTH, tv(s).dests[id].level - 1).toNumber();
}

export function busCount(s: GameState, id: string): number {
  const a = tv(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableBus(s, id)) : a;
}

/** Bigger Bus: more tourists on every trip to this destination. */
export function biggerBus(s: GameState, id: string, n = busCount(s, id)): boolean {
  const j = jeepOf(s, id);
  if (!j || n < 1 || !spend(s, 'marks', busCost(s, id, n))) return false;
  j.level += n;
  return true;
}

export function nextVehicle(s: GameState): { cost: Decimal; tier: number; i: number } | null {
  const i = tv(s).vehicle + 1;
  return VEHICLES[i] ? { cost: units(VEHICLES[i].cost), tier: VEHICLES[i].tier, i } : null;
}

export function buyVehicle(s: GameState): boolean {
  const next = nextVehicle(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'marks', next.cost)) return false;
  tv(s).vehicle = next.i;
  return true;
}

export const staffCost = (id: StaffId): Decimal => units(STAFF.find((x) => x.id === id)!.cost);

export function hireStaff(s: GameState, id: StaffId): boolean {
  if (tv(s).staff[id] || !spend(s, 'marks', staffCost(id))) return false;
  tv(s).staff[id] = true;
  return true;
}

export const upgradeCost = (id: TravelUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export const upgradeShown = (s: GameState, id: TravelUpgId): boolean => {
  if (tierOf(s) < upgDef(id).tier) return false;
  if (id === 'nightvision') return tv(s).staff.cameras;
  return true;
};

export function buyUpgrade(s: GameState, id: TravelUpgId): boolean {
  const u = upgDef(id);
  const level = tv(s).upg[id];
  if (level >= u.max || !upgradeShown(s, id)) return false;
  if (!spend(s, 'marks', upgradeCost(id, level))) return false;
  tv(s).upg[id] = level + 1;
  return true;
}

/** Export power: everyone in the villa comes back from a trip refreshed. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const travelModule: MinigameModule = {
  id: 'travel',
  tick,
  exports: (s) => exportToOthers('travel', exportMult(s)),
};
