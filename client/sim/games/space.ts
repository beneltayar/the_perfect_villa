import { ENGINES, FINS, SPACE_UPGRADES } from '../../src/minigames/space/config';
import * as space from '../../src/minigames/space/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame } from '../bot';

export const spaceSim: SimGame = {
  id: 'space',
  options(s) {
    const r = s.games.space;
    const tier = space.tierOf(s);
    const out: Option[] = [];
    const eng = space.nextEngine(s);
    if (eng && space.isAvailable(s, eng.e)) out.push({ label: `space:engine:${eng.e.id}`, cur: 'miles', cost: eng.cost, buy: () => space.buyEngine(s) });
    const fins = space.nextFins(s);
    if (fins && fins.tier <= tier) out.push({ label: 'space:fins', cur: 'miles', cost: fins.cost, buy: () => space.buyFins(s) });
    const boost = space.nextBooster(s);
    if (boost && boost.tier <= tier) out.push({ label: 'space:booster', cur: 'miles', cost: boost.cost, buy: () => space.buyBooster(s) });
    const slot = space.nextSlot(s);
    if (slot && slot.tier <= tier) out.push({ label: 'space:slot', cur: 'miles', cost: slot.cost, buy: () => space.buySlot(s) });
    if (!r.autoLaunch) out.push({ label: 'space:autolaunch', cur: 'miles', cost: space.autoLaunchCost(), buy: () => space.buyAutoLaunch(s) });
    const pilot = space.nextAutopilot(s);
    if (pilot && pilot.tier <= tier) out.push({ label: 'space:autopilot', cur: 'miles', cost: pilot.cost, buy: () => space.buyAutopilot(s) });
    for (const u of SPACE_UPGRADES)
      if (space.upgradeShown(s, u.id) && r.upg[u.id] < u.max)
        out.push({ label: `space:upg:${u.id}`, cur: 'miles', cost: space.upgradeCost(u.id, r.upg[u.id]), buy: () => space.buyUpgrade(s, u.id) });
    out.push({ label: 'space:fuel', cur: 'miles', cost: space.fuelCost(s, 1), buy: () => space.buyFuel(s, 1) });
    return out;
  },
  tally(s, add) {
    const r = s.games.space;
    const tier = space.tierOf(s);
    const eng = space.nextEngine(s);
    ENGINES.slice(1).forEach((e, i) => add(r.engine > i, 'miles', eng?.i === i + 1 ? eng.cost : null, space.isAvailable(s, e)));
    const fins = space.nextFins(s);
    FINS.slice(1).forEach((f, i) => add(r.fins > i, 'miles', fins?.i === i + 1 ? fins.cost : null, f.tier <= tier));
    const boost = space.nextBooster(s);
    add(r.boosters > 0, 'miles', boost?.cost ?? null, !!boost && boost.tier <= tier);
    const slot = space.nextSlot(s);
    add(r.slots > 0, 'miles', slot?.cost ?? null, !!slot && slot.tier <= tier);
    add(r.autoLaunch, 'miles', space.autoLaunchCost());
    const pilot = space.nextAutopilot(s);
    add(r.autopilot > 0, 'miles', pilot?.cost ?? null, !!pilot && pilot.tier <= tier);
    add(r.fuel > 0, 'miles', space.fuelCost(s, 1));
    for (const u of SPACE_UPGRADES) add(r.upg[u.id] > 0, 'miles', space.upgradeCost(u.id, 0), space.upgradeShown(s, u.id));
  },
  // Fly the rocket: the active player relaunches at once and taps hard; the semi-idle one launches at each check-in.
  tick(s, ctx) {
    const r = s.games.space;
    if (ctx.bot.active) {
      if (r.phase === 'pad') space.launch(s);
      if (r.phase === 'countdown' || r.phase === 'burn') r.thr = Math.max(r.thr, 0.85);
      if (ctx.focus) space.deploy(s);
    } else {
      if (ctx.sinceCheck >= 0 && ctx.sinceCheck < ctx.dt) space.launch(s);
      if (ctx.focus && ctx.sinceCheck < 3) space.deploy(s);
    }
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('space:engine') || label === 'space:fins' || label === 'space:slot' || label === 'space:autolaunch' || label === 'space:autopilot')
      ctx.stamp(`${label} (${fmt(space.fullRate(s))} 🌙/s flat out, auto ${fmt(space.autoRate(s))}, ${s.games.space.boosters} boosters, best ${fmt(s.games.space.best)} km, space boost ×${fmt(incomeMult(s, 'space'))})`);
  },
  summary: (s) => {
    const r = s.games.space;
    return `miles=${fmt(s.lifetime.miles)} engine=${r.engine} fins=${r.fins} boosters=${r.boosters} slots=${r.slots} pilot=${r.autopilot} fuel=${r.fuel} spaceUpg=${JSON.stringify(r.upg)} flights=${r.flights} best=${fmt(r.best)}`;
  },
};
