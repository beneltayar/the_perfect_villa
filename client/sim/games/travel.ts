import { DESTS, STAFF, TRAVEL_UPGRADES, VEHICLES } from '../../src/minigames/travel/config';
import * as tv from '../../src/minigames/travel/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame, SimCtx } from '../bot';
import type { GameState } from '../../src/engine/state';

/** The active player photographs this share of the animals on the couple's trip. */
const ACTIVE_SNAP = 0.85;
/** Seconds an animal is visible before the player reacts. */
const REACT = 0.4;

/** Snap the animal in the viewfinder once it's been visible long enough to react: one roll per sighting. */
function photograph(s: GameState, ctx: SimCtx, share: number): void {
  const p = s.games.travel;
  const sg = p.sight;
  if (!sg || sg.snapped || sg.t < REACT || ctx.mem.rolled === p.sightings) return;
  ctx.mem.rolled = p.sightings;
  if (Math.random() < share) tv.snap(s);
}

/** Wild Israel Tours: fill the jeeps, send them off, photograph the animals, scout new destinations. */
export const travelSim: SimGame = {
  id: 'travel',
  options(s) {
    const p = s.games.travel;
    const tier = tv.tierOf(s);
    const out: Option[] = [];
    const next = tv.nextDest(s);
    if (next && tv.isAvailable(s, next.d)) out.push({ label: `travel:dest:${next.d.id}`, cur: 'marks', cost: next.cost, buy: () => tv.buyDest(s) });
    for (const d of tv.open(s)) out.push({ label: `travel:bus:${d.id}`, cur: 'marks', cost: tv.busCost(s, d.id, 1), buy: () => tv.biggerBus(s, d.id, 1) });
    const v = tv.nextVehicle(s);
    if (v && v.tier <= tier) out.push({ label: 'travel:vehicle', cur: 'marks', cost: v.cost, buy: () => tv.buyVehicle(s) });
    for (const x of STAFF) if (!p.staff[x.id]) out.push({ label: `travel:staff:${x.id}`, cur: 'marks', cost: tv.staffCost(x.id), buy: () => tv.hireStaff(s, x.id) });
    for (const u of TRAVEL_UPGRADES)
      if (tv.upgradeShown(s, u.id) && p.upg[u.id] < u.max)
        out.push({ label: `travel:upg:${u.id}`, cur: 'marks', cost: tv.upgradeCost(u.id, p.upg[u.id]), buy: () => tv.buyUpgrade(s, u.id) });
    return out;
  },
  tally(s, add) {
    const p = s.games.travel;
    const tier = tv.tierOf(s);
    const next = tv.nextDest(s);
    DESTS.slice(1).forEach((d) => add(!!p.dests[d.id], 'marks', next?.d.id === d.id ? next.cost : null, tv.isAvailable(s, d)));
    const v = tv.nextVehicle(s);
    VEHICLES.slice(1).forEach((x, i) => add(p.vehicle > i, 'marks', v?.i === i + 1 ? v.cost : null, x.tier <= tier));
    for (const x of STAFF) add(p.staff[x.id], 'marks', tv.staffCost(x.id));
    for (const u of TRAVEL_UPGRADES) add(p.upg[u.id] > 0, 'marks', tv.upgradeCost(u.id, 0), tv.upgradeShown(s, u.id));
  },
  // The active player taps about 3 times a second, rides with the best jeep, photographs most of the
  // animals and fires Golden Hour while this is the newest game. The semi-idle one fills and sends off
  // every jeep at each check-in and leaves the photos to the trail cameras. Both scout a new
  // destination as soon as it's bought (it takes a few seconds of attention).
  tick(s, ctx) {
    const p = s.games.travel;
    const unscouted = tv.bought(s).find((d) => !p.dests[d.id].scouted);
    if (unscouted && !p.scout) tv.startScout(s, unscouted.id);
    if (p.scout) {
      photograph(s, ctx, ACTIVE_SNAP);
      return;
    }
    const jeeps = tv.open(s).map((d) => d.id).reverse();
    if (ctx.bot.active) {
      if (jeeps[0] && p.ride !== jeeps[0]) tv.rideAlong(s, jeeps[0]);
      let taps = (ctx.mem.taps ?? 0) + 3 * ctx.dt;
      for (const id of jeeps) while (taps >= 1 && tv.nextStep(s, id)) taps--;
      ctx.mem.taps = Math.min(taps, 3);
      photograph(s, ctx, ACTIVE_SNAP);
      if (ctx.focus) tv.goldenHour(s);
    } else if (ctx.sinceCheck >= 0 && ctx.sinceCheck < ctx.dt) {
      for (const id of jeeps) for (let k = 0; k < 8 && tv.nextStep(s, id); k++);
      if (ctx.focus) tv.goldenHour(s);
    }
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('travel:dest') || label === 'travel:vehicle' || label.startsWith('travel:staff'))
      ctx.stamp(`${label} (${fmt(tv.fullRate(s))} 🥾/s by hand, auto ${fmt(tv.autoRate(s))}, ${s.games.travel.trips} trips, travel boost ×${fmt(incomeMult(s, 'travel'))})`);
  },
  report: (s) =>
    `travel: ${fmt(tv.fullRate(s))} 🥾/s by hand, auto ${fmt(tv.autoRate(s))}, ${tv.open(s).length} destinations (${tv
      .open(s)
      .map((d) => s.games.travel.dests[d.id].level)
      .join('/')}), vehicle ${s.games.travel.vehicle}, species ${tv.speciesSeen(s)}, upg ${JSON.stringify(s.games.travel.upg)}`,
  summary: (s) => {
    const p = s.games.travel;
    return `marks=${fmt(s.lifetime.marks)} dests=${tv
      .open(s)
      .map((d) => `${d.id}:${p.dests[d.id].level}`)
      .join(',')} vehicle=${p.vehicle} staff=${JSON.stringify(p.staff)} travelUpg=${JSON.stringify(p.upg)} trips=${p.trips} photos=${p.photos} species=${tv.speciesSeen(s)}`;
  },
};
