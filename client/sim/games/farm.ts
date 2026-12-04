import { FARM_UPGRADES, VARIETIES } from '../../src/minigames/farm/config';
import * as farm from '../../src/minigames/farm/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { GameState } from '../../src/engine/state';
import type { Option, SimGame } from '../bot';

let plan: (string | null)[] = [];
let planKey = '';
const farmKey = (s: GameState) => `${s.games.farm.land}|${s.games.farm.sprinklers}|${s.games.farm.learned.length}`;

/** Lay out the farm: sprinklers where they cover the most, then crops chosen greedily for the best field. */
function layoutFarm(s: GameState): void {
  const f = s.games.farm;
  const tiles = farm.owned(s);
  for (const i of tiles) farm.dig(s, i);
  const covered = new Set<number>();
  while (farm.sprinklersFree(s) > 0) {
    let best = -1;
    let gain = 0;
    for (const i of tiles) {
      if (f.tiles[i].spr) continue;
      const g = farm.around(s, i).filter((j) => !covered.has(j) && !f.tiles[j].spr).length;
      if (g > gain) {
        gain = g;
        best = i;
      }
    }
    if (best < 0 || gain < 2) break;
    farm.placeSprinkler(s, best);
    farm.around(s, best).forEach((j) => covered.add(j));
  }
  const known = f.learned;
  const top = farm.bestKnown(s).id;
  for (const i of tiles) if (!f.tiles[i].spr) f.tiles[i].crop = top;
  for (let pass = 0; pass < 2; pass++) {
    for (const i of tiles) {
      if (f.tiles[i].spr) continue;
      let bestC = f.tiles[i].crop!;
      let bestR = farm.fieldRate(s);
      for (const c of known) {
        f.tiles[i].crop = c;
        const r = farm.fieldRate(s);
        if (r.gt(bestR.mul(1.0001))) {
          bestR = r;
          bestC = c;
        }
      }
      f.tiles[i].crop = bestC;
    }
  }
  plan = tiles.map((i) => f.tiles[i].crop);
  planKey = farmKey(s);
}

/** Walk the field: harvest, replant to plan, water. */
function tendFarm(s: GameState): void {
  if (farmKey(s) !== planKey) layoutFarm(s);
  const tiles = farm.owned(s);
  tiles.forEach((i, k) => {
    const t = s.games.farm.tiles[i];
    if (t.spr) return;
    if (farm.isRipe(t)) farm.harvest(s, i);
    if (!t.crop && plan[k]) farm.plant(s, i, plan[k]!);
    if (t.crop && !farm.isWet(s, i)) farm.water(s, i);
  });
}

export const farmSim: SimGame = {
  id: 'farm',
  reset() {
    plan = [];
    planKey = '';
  },
  options(s) {
    const f = s.games.farm;
    const out: Option[] = [];
    for (const v of VARIETIES) {
      if (!farm.isLearned(s, v.id) && farm.isAvailable(s, v)) out.push({ label: `farm:learn:${v.id}`, cur: 'cabbage', cost: farm.learnCost(v), buy: () => farm.learn(s, v.id) });
    }
    const land = farm.nextLand(s);
    if (land && land.tier <= farm.tierOf(s)) out.push({ label: 'farm:land', cur: 'cabbage', cost: land.cost, buy: () => farm.buyLand(s) });
    const spr = farm.nextSprinkler(s);
    if (spr && spr.tier <= farm.tierOf(s) && farm.sprinklersUnlocked(s)) out.push({ label: 'farm:sprinkler', cur: 'cabbage', cost: spr.cost, buy: () => farm.buySprinkler(s) });
    for (const u of FARM_UPGRADES) {
      if (farm.upgradeShown(s, u.id) && f.upg[u.id] < u.max)
        out.push({ label: `farm:upg:${u.id}`, cur: 'cabbage', cost: farm.upgradeCost(u.id, f.upg[u.id]), buy: () => farm.buyUpgrade(s, u.id) });
    }
    out.push({ label: 'farm:eli', cur: 'cabbage', cost: farm.eatCost(s, 1), buy: () => farm.feedEli(s, 1) });
    return out;
  },
  tally(s, add) {
    const f = s.games.farm;
    for (const v of VARIETIES) add(farm.isLearned(s, v.id), 'cabbage', farm.learnCost(v), farm.isAvailable(s, v));
    const land = farm.nextLand(s);
    add(f.land > 0, 'cabbage', land?.cost ?? null, !!land && land.tier <= farm.tierOf(s));
    const spr = farm.nextSprinkler(s);
    add(f.sprinklers > 0, 'cabbage', spr?.cost ?? null, farm.sprinklersUnlocked(s));
    add(f.eli > 0, 'cabbage', farm.eatCost(s, 1));
    for (const u of FARM_UPGRADES) add(f.upg[u.id] > 0, 'cabbage', farm.upgradeCost(u.id, 0), farm.upgradeShown(s, u.id));
  },
  checkIn(s, ctx) {
    if (ctx.focus) farm.cabbageRain(s);
    if (ctx.t < (ctx.mem.nextTend ?? 0)) return;
    tendFarm(s);
    ctx.mem.nextTend = ctx.t + (ctx.bot.active ? 5 : 0);
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('farm:learn') || label === 'farm:land' || label.startsWith('farm:upg:basket') || label.startsWith('farm:upg:drill'))
      ctx.stamp(`${label} (${fmt(farm.fieldRate(s))} 🥬/s tended, eli ${s.games.farm.eli}, ${s.games.farm.sprinklers} spr, farm boost ×${fmt(incomeMult(s, 'farm'))})`);
  },
  summary: (s) =>
    `cabbage=${fmt(s.lifetime.cabbage)} land=${s.games.farm.land} eli=${s.games.farm.eli} spr=${s.games.farm.sprinklers} farmUpg=${JSON.stringify(s.games.farm.upg)} known=${s.games.farm.learned.join(',')} harvests=${s.games.farm.harvests}`,
};
