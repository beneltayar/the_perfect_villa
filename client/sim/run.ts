/**
 * Headless balance simulator. Bots play the real engine and report pacing.
 *   npm run sim            (default 90 minutes)
 *   npm run sim -- 180     (minutes)
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { buyStage, canBuyStage, nextStage } from '../src/engine/hub';
import { HUB_STAGES } from '../src/content/hubStages';
import { buyGlobal, globalCostOf, globalLevel, globalsFor, isMaxed } from '../src/engine/globals';
import { globalIncomeMult, importMult, incomeMult } from '../src/engine/multipliers';
import { fmt, fmtDuration } from '../src/engine/format';
import type { Decimal } from '../src/engine/decimal';
import type { CurrencyId } from '../src/content/roster';
import { CATS, UPGRADES } from '../src/minigames/otaku/config';
import * as otaku from '../src/minigames/otaku/logic';
import { CASINO_UPGRADES, GENS } from '../src/minigames/casino/config';
import * as casino from '../src/minigames/casino/logic';
import { BS_UPGRADES, PARTS, partDef } from '../src/minigames/battlestation/config';
import * as bs from '../src/minigames/battlestation/logic';
import { DX, DY, opposite } from '../src/minigames/battlestation/shapes';
import { CELEBS, IRIT_UPGRADES } from '../src/minigames/influencer/config';
import * as infl from '../src/minigames/influencer/logic';
import { AMIT_UPGRADES, ARTS } from '../src/minigames/gallery/config';
import * as gal from '../src/minigames/gallery/logic';
import { FARM_UPGRADES, VARIETIES } from '../src/minigames/farm/config';
import * as farm from '../src/minigames/farm/logic';
import { FLAVORS, PIPES, SHISHA_UPGRADES } from '../src/minigames/shisha/config';
import * as shisha from '../src/minigames/shisha/logic';
import { ENGINES, FINS, SPACE_UPGRADES } from '../src/minigames/space/config';
import * as space from '../src/minigames/space/logic';
import { BAR_MENU, CREW, HALLS, PARTY_UPGRADES } from '../src/minigames/party/config';
import * as party from '../src/minigames/party/logic';
import { LAWYERS, LAW_UPGRADES, OFFICES, STAFF } from '../src/minigames/law/config';
import * as law from '../src/minigames/law/logic';

interface Bot {
  name: string;
  /** Seconds between check-ins (buying, restocking). */
  checkEvery: number;
  /** Plays blackjack, preorders, lights cigars. */
  active: boolean;
  /** Seconds between blackjack hands when active. */
  handEvery: number;
}

interface Option {
  label: string;
  cur: CurrencyId;
  cost: Decimal;
  buy: () => boolean;
}

function options(s: GameState): Option[] {
  const out: Option[] = [];
  const o = s.games.otaku;
  for (const c of CATS) {
    if (otaku.isCatAvailable(s, c.id))
      out.push({ label: `otaku:${c.id}`, cur: 'sakura', cost: otaku.shelfCost(s, c.id, 1), buy: () => otaku.buyShelf(s, c.id, 1) });
  }
  for (const u of UPGRADES) {
    if (u.tier <= otaku.tierOf(s) && o.upg[u.id] < u.max)
      out.push({ label: `otaku:upg:${u.id}`, cur: 'sakura', cost: otaku.upgradeCost(u.id, o.upg[u.id]), buy: () => otaku.buyUpgrade(s, u.id) });
  }
  if (s.unlocked.includes('casino')) {
    const c = s.games.casino;
    for (const g of GENS) {
      if (casino.isGenAvailable(s, g.id))
        out.push({ label: `casino:${g.id}`, cur: 'chips', cost: casino.genCost(s, g.id, 1), buy: () => casino.buyGen(s, g.id, 1) });
    }
    for (const u of CASINO_UPGRADES) {
      if (u.tier <= casino.tierOf(s) && c.upg[u.id] < u.max)
        out.push({ label: `casino:upg:${u.id}`, cur: 'chips', cost: casino.upgradeCost(u.id, c.upg[u.id]), buy: () => casino.buyUpgrade(s, u.id) });
    }
  }
  if (s.unlocked.includes('battlestation')) {
    const b = s.games.battlestation;
    if (!bs.benchMaxed(s)) out.push({ label: 'bs:bench', cur: 'bits', cost: bs.benchCost(s), buy: () => bs.buyBench(s) });
    for (const u of BS_UPGRADES) {
      if (u.tier <= bs.tierOf(s) && b.upg[u.id] < u.max)
        out.push({ label: `bs:upg:${u.id}`, cur: 'bits', cost: bs.upgradeCost(s, u.id), buy: () => bs.buyUpgrade(s, u.id) });
    }
  }
  if (s.unlocked.includes('influencer')) {
    const f = s.games.influencer;
    for (const c of CELEBS) {
      if (infl.isSigned(s, c.id)) out.push({ label: `infl:lvl:${c.id}`, cur: 'followers', cost: infl.levelCost(s, c.id, 1), buy: () => infl.levelUp(s, c.id, 1) });
      else if (infl.isAvailable(s, c)) out.push({ label: `infl:sign:${c.id}`, cur: 'followers', cost: infl.signCost(c), buy: () => infl.sign(s, c.id) });
    }
    const seat = infl.nextSeat(s);
    if (seat && seat.tier <= infl.tierOf(s)) out.push({ label: 'infl:seat', cur: 'followers', cost: seat.cost, buy: () => infl.buySeat(s) });
    for (const u of IRIT_UPGRADES) {
      if (u.tier <= infl.tierOf(s) && f.upg[u.id] < u.max)
        out.push({ label: `infl:upg:${u.id}`, cur: 'followers', cost: infl.upgradeCost(u.id, f.upg[u.id]), buy: () => infl.buyUpgrade(s, u.id) });
    }
  }
  if (s.unlocked.includes('gallery')) {
    const g = s.games.gallery;
    for (const a of ARTS) {
      if (!gal.isLearned(s, a.id) && gal.isAvailable(s, a)) out.push({ label: `gal:learn:${a.id}`, cur: 'inspiration', cost: gal.learnCost(a), buy: () => gal.learn(s, a.id) });
    }
    g.frames.forEach((f, i) => {
      if (f.art) out.push({ label: `gal:gild:${i}`, cur: 'inspiration', cost: gal.gildCost(s, i, 1), buy: () => gal.gild(s, i, 1) });
    });
    const fr = gal.nextFrame(s);
    if (fr && fr.tier <= gal.tierOf(s)) out.push({ label: 'gal:frame', cur: 'inspiration', cost: fr.cost, buy: () => gal.buyFrame(s) });
    for (const u of AMIT_UPGRADES) {
      if (u.tier <= gal.tierOf(s) && g.upg[u.id] < u.max)
        out.push({ label: `gal:upg:${u.id}`, cur: 'inspiration', cost: gal.upgradeCost(u.id, g.upg[u.id]), buy: () => gal.buyUpgrade(s, u.id) });
    }
  }
  if (s.unlocked.includes('farm')) {
    const f = s.games.farm;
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
  }
  if (s.unlocked.includes('shisha')) {
    const b = s.games.shisha;
    for (const f of FLAVORS) {
      if (!shisha.isLearned(s, f.id) && shisha.isAvailable(s, f)) out.push({ label: `bar:learn:${f.id}`, cur: 'puffs', cost: shisha.learnCost(f), buy: () => shisha.learn(s, f.id) });
    }
    const tier = shisha.tierOf(s);
    const pipe = shisha.nextPipe(s);
    if (pipe && pipe.tier <= tier) out.push({ label: 'bar:pipe', cur: 'puffs', cost: pipe.cost, buy: () => shisha.buyPipe(s) });
    const seat = shisha.nextSeat(s);
    if (seat && seat.tier <= tier) out.push({ label: 'bar:seat', cur: 'puffs', cost: seat.cost, buy: () => shisha.buySeat(s) });
    const vip = shisha.nextVip(s);
    if (vip && tier >= 2) out.push({ label: 'bar:vip', cur: 'puffs', cost: vip, buy: () => shisha.buyVip(s) });
    const waiter = shisha.nextWaiter(s);
    if (waiter && waiter.tier <= tier) out.push({ label: 'bar:waiter', cur: 'puffs', cost: waiter.cost, buy: () => shisha.hireWaiter(s) });
    for (const u of SHISHA_UPGRADES) {
      if (shisha.upgradeShown(s, u.id) && b.upg[u.id] < u.max)
        out.push({ label: `bar:upg:${u.id}`, cur: 'puffs', cost: shisha.upgradeCost(u.id, b.upg[u.id]), buy: () => shisha.buyUpgrade(s, u.id) });
    }
    out.push({ label: 'bar:coal', cur: 'puffs', cost: shisha.coalCost(s, 1), buy: () => shisha.buyCoal(s, 1) });
  }
  if (s.unlocked.includes('space')) {
    const r = s.games.space;
    const tier = space.tierOf(s);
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
  }
  if (s.unlocked.includes('party')) {
    const p = s.games.party;
    const tier = party.tierOf(s);
    const hall = party.nextHall(s);
    if (hall && party.isAvailable(s, hall.h)) out.push({ label: `party:hall:${hall.h.id}`, cur: 'vibes', cost: hall.cost, buy: () => party.buyHall(s) });
    for (const h of party.owned(s)) out.push({ label: `party:expand:${h.id}`, cur: 'vibes', cost: party.expandCost(s, h.id, 1), buy: () => party.expand(s, h.id, 1) });
    const bar = party.nextBar(s);
    if (bar && bar.tier <= tier) out.push({ label: 'party:bar', cur: 'vibes', cost: bar.cost, buy: () => party.buyBar(s) });
    for (const c of CREW) if (!p.crew[c.id]) out.push({ label: `party:crew:${c.id}`, cur: 'vibes', cost: party.crewCost(c.id), buy: () => party.hireCrew(s, c.id) });
    for (const u of PARTY_UPGRADES)
      if (party.upgradeShown(s, u.id) && p.upg[u.id] < u.max)
        out.push({ label: `party:upg:${u.id}`, cur: 'vibes', cost: party.upgradeCost(u.id, p.upg[u.id]), buy: () => party.buyUpgrade(s, u.id) });
  }
  if (s.unlocked.includes('law')) {
    const f = s.games.law;
    const tier = law.tierOf(s);
    const next = law.nextLawyer(s);
    if (next && law.isAvailable(s, next.l)) out.push({ label: `law:hire:${next.l.id}`, cur: 'fees', cost: next.cost, buy: () => law.hireLawyer(s) });
    for (const l of law.hired(s)) out.push({ label: `law:train:${l.id}`, cur: 'fees', cost: law.trainCost(s, l.id, 1), buy: () => law.train(s, l.id, 1) });
    const off = law.nextOffice(s);
    if (off && off.tier <= tier) out.push({ label: 'law:office', cur: 'fees', cost: off.cost, buy: () => law.moveOffice(s) });
    for (const x of STAFF) if (!f.staff[x.id]) out.push({ label: `law:staff:${x.id}`, cur: 'fees', cost: law.staffCost(x.id), buy: () => law.hireStaff(s, x.id) });
    for (const u of LAW_UPGRADES)
      if (law.upgradeShown(s, u.id) && f.upg[u.id] < u.max)
        out.push({ label: `law:upg:${u.id}`, cur: 'fees', cost: law.upgradeCost(u.id, f.upg[u.id]), buy: () => law.buyUpgrade(s, u.id) });
  }
  for (const game of ['otaku', 'casino', 'battlestation', 'influencer', 'gallery', 'farm', 'shisha', 'space', 'party', 'law'] as const) {
    if (!s.unlocked.includes(game)) continue;
    for (const g of globalsFor(s, game)) {
      if (!isMaxed(s, g))
        out.push({ label: `global:${g.id}`, cur: g.currency, cost: globalCostOf(g, globalLevel(s, g.id)), buy: () => buyGlobal(s, g.id) });
    }
  }
  return out;
}

type Tally = Record<string, { own: number; can: number }>;

/**
 * Distinct things you have at least one of (`own`), or don't have yet but could buy right now (`can`):
 * each shelf, machine, part model, celeb, design, variety, villa stage, and level 1 of every local or
 * global upgrade (frames, seats, land, bench and sprinklers count as upgrades).
 */
function tally(s: GameState): Tally {
  const out: Tally = {};
  const add = (game: string, owned: boolean, cur: CurrencyId, cost: Decimal | null, shown = true) => {
    const t = (out[game] ??= { own: 0, can: 0 });
    if (owned) t.own++;
    else if (shown && cost && s.currencies[cur].gte(cost)) t.can++;
  };
  const o = s.games.otaku;
  for (const c of CATS) add('otaku', o.shelves[c.id].owned > 0, 'sakura', otaku.shelfCost(s, c.id, 1), otaku.isCatAvailable(s, c.id));
  for (const u of UPGRADES) add('otaku', o.upg[u.id] > 0, 'sakura', otaku.upgradeCost(u.id, 0), u.tier <= otaku.tierOf(s));
  if (s.unlocked.includes('casino')) {
    const c = s.games.casino;
    for (const g of GENS) add('casino', c.gens[g.id] > 0, 'chips', casino.genCost(s, g.id, 1), casino.isGenAvailable(s, g.id));
    for (const u of CASINO_UPGRADES) add('casino', c.upg[u.id] > 0, 'chips', casino.upgradeCost(u.id, 0), u.tier <= casino.tierOf(s));
  }
  if (s.unlocked.includes('battlestation')) {
    const b = s.games.battlestation;
    for (const p of PARTS) add('battlestation', b.items.some((i) => i.id === p.id), 'bits', bs.priceOf(s, p), bs.canBuy(s, p));
    add('battlestation', b.bench > 0, 'bits', bs.benchCost(s, 0));
    for (const u of BS_UPGRADES) add('battlestation', b.upg[u.id] > 0, 'bits', bs.upgradeCost(s, u.id, 0), u.tier <= bs.tierOf(s));
  }
  if (s.unlocked.includes('influencer')) {
    const f = s.games.influencer;
    for (const c of CELEBS) add('influencer', infl.isSigned(s, c.id), 'followers', infl.signCost(c), infl.isAvailable(s, c));
    const seat = infl.nextSeat(s);
    add('influencer', f.seatsBought > 0, 'followers', seat?.cost ?? null, !!seat && seat.tier <= infl.tierOf(s));
    for (const u of IRIT_UPGRADES) add('influencer', f.upg[u.id] > 0, 'followers', infl.upgradeCost(u.id, 0), u.tier <= infl.tierOf(s));
  }
  if (s.unlocked.includes('gallery')) {
    const g = s.games.gallery;
    for (const a of ARTS) add('gallery', gal.isLearned(s, a.id), 'inspiration', gal.learnCost(a), gal.isAvailable(s, a));
    const fr = gal.nextFrame(s);
    add('gallery', g.frames.length > 1, 'inspiration', fr?.cost ?? null, !!fr && fr.tier <= gal.tierOf(s));
    for (const u of AMIT_UPGRADES) add('gallery', g.upg[u.id] > 0, 'inspiration', gal.upgradeCost(u.id, 0), u.tier <= gal.tierOf(s));
  }
  if (s.unlocked.includes('farm')) {
    const f = s.games.farm;
    for (const v of VARIETIES) add('farm', farm.isLearned(s, v.id), 'cabbage', farm.learnCost(v), farm.isAvailable(s, v));
    const land = farm.nextLand(s);
    add('farm', f.land > 0, 'cabbage', land?.cost ?? null, !!land && land.tier <= farm.tierOf(s));
    const spr = farm.nextSprinkler(s);
    add('farm', f.sprinklers > 0, 'cabbage', spr?.cost ?? null, farm.sprinklersUnlocked(s));
    add('farm', f.eli > 0, 'cabbage', farm.eatCost(s, 1));
    for (const u of FARM_UPGRADES) add('farm', f.upg[u.id] > 0, 'cabbage', farm.upgradeCost(u.id, 0), farm.upgradeShown(s, u.id));
  }
  if (s.unlocked.includes('shisha')) {
    const b = s.games.shisha;
    const tier = shisha.tierOf(s);
    for (const f of FLAVORS) add('shisha', shisha.isLearned(s, f.id), 'puffs', shisha.learnCost(f), shisha.isAvailable(s, f));
    PIPES.slice(1).forEach((p, i) => add('shisha', b.pipe > i, 'puffs', shisha.nextPipe(s)?.i === i + 1 ? shisha.nextPipe(s)!.cost : null, p.tier <= tier));
    const seat = shisha.nextSeat(s);
    add('shisha', b.seats > 2, 'puffs', seat?.cost ?? null, !!seat && seat.tier <= tier);
    add('shisha', b.vipSeats > 0, 'puffs', shisha.nextVip(s), tier >= 2);
    const waiter = shisha.nextWaiter(s);
    add('shisha', b.waiters > 0, 'puffs', waiter?.cost ?? null, !!waiter && waiter.tier <= tier);
    add('shisha', b.coal > 0, 'puffs', shisha.coalCost(s, 1));
    for (const u of SHISHA_UPGRADES) add('shisha', b.upg[u.id] > 0, 'puffs', shisha.upgradeCost(u.id, 0), shisha.upgradeShown(s, u.id));
  }
  if (s.unlocked.includes('space')) {
    const r = s.games.space;
    const tier = space.tierOf(s);
    const eng = space.nextEngine(s);
    ENGINES.slice(1).forEach((e, i) => add('space', r.engine > i, 'miles', eng?.i === i + 1 ? eng.cost : null, space.isAvailable(s, e)));
    const fins = space.nextFins(s);
    FINS.slice(1).forEach((f, i) => add('space', r.fins > i, 'miles', fins?.i === i + 1 ? fins.cost : null, f.tier <= tier));
    const boost = space.nextBooster(s);
    add('space', r.boosters > 0, 'miles', boost?.cost ?? null, !!boost && boost.tier <= tier);
    const slot = space.nextSlot(s);
    add('space', r.slots > 0, 'miles', slot?.cost ?? null, !!slot && slot.tier <= tier);
    add('space', r.autoLaunch, 'miles', space.autoLaunchCost());
    const pilot = space.nextAutopilot(s);
    add('space', r.autopilot > 0, 'miles', pilot?.cost ?? null, !!pilot && pilot.tier <= tier);
    add('space', r.fuel > 0, 'miles', space.fuelCost(s, 1));
    for (const u of SPACE_UPGRADES) add('space', r.upg[u.id] > 0, 'miles', space.upgradeCost(u.id, 0), space.upgradeShown(s, u.id));
  }
  if (s.unlocked.includes('party')) {
    const p = s.games.party;
    const tier = party.tierOf(s);
    const hall = party.nextHall(s);
    HALLS.slice(1).forEach((h) => add('party', !!p.halls[h.id], 'vibes', hall?.h.id === h.id ? hall.cost : null, party.isAvailable(s, h)));
    const bar = party.nextBar(s);
    BAR_MENU.slice(1).forEach((b, i) => add('party', p.bar > i, 'vibes', bar?.i === i + 1 ? bar.cost : null, b.tier <= tier));
    for (const c of CREW) add('party', p.crew[c.id], 'vibes', party.crewCost(c.id));
    for (const u of PARTY_UPGRADES) add('party', p.upg[u.id] > 0, 'vibes', party.upgradeCost(u.id, 0), party.upgradeShown(s, u.id));
  }
  if (s.unlocked.includes('law')) {
    const f = s.games.law;
    const tier = law.tierOf(s);
    const next = law.nextLawyer(s);
    LAWYERS.slice(1).forEach((l) => add('law', !!f.desks[l.id], 'fees', next?.l.id === l.id ? next.cost : null, law.isAvailable(s, l)));
    const off = law.nextOffice(s);
    OFFICES.slice(1).forEach((o, i) => add('law', f.office > i, 'fees', off?.i === i + 1 ? off.cost : null, o.tier <= tier));
    for (const x of STAFF) add('law', f.staff[x.id], 'fees', law.staffCost(x.id));
    for (const u of LAW_UPGRADES) add('law', f.upg[u.id] > 0, 'fees', law.upgradeCost(u.id, 0), law.upgradeShown(s, u.id));
  }
  for (const game of ['otaku', 'casino', 'battlestation', 'influencer', 'gallery', 'farm', 'shisha', 'space', 'party', 'law'] as const) {
    if (!s.unlocked.includes(game)) continue;
    for (const g of globalsFor(s, game)) add('global', globalLevel(s, g.id) > 0, g.currency, globalCostOf(g, 0));
  }
  HUB_STAGES.forEach((_, i) => add('villa', i < s.hubLevel, 'villa', null));
  if (canBuyStage(s)) out.villa.can++;
  return out;
}

function playHand(s: GameState) {
  if (!casino.deal(s)) return;
  const h = s.games.casino.hand;
  while (h.phase === 'player') {
    if (casino.handValue(h.player).total < 17) casino.hit(s);
    else casino.stand(s);
  }
}

/** Board sockets a part would cover without plugging into (wasted). */
function blocked(s: GameState, id: string, x: number, y: number, rot: number): number {
  const L = bs.layout(s);
  const sh = bs.shapeOf(id, rot);
  const plugs = new Set(sh.ports.map((p) => `${p.x},${p.y},${p.d}`));
  let n = 0;
  for (const [cx, cy] of sh.cells) {
    for (let d = 0; d < 4; d++) {
      const bx = x + cx + DX[d];
      const by = y + cy + DY[d];
      if (L.sockets.has(`${bx},${by},${opposite(d as 0)}`) && !plugs.has(`${cx},${cy},${d}`)) n++;
    }
  }
  return n;
}

/**
 * Unplug the whole rig and rebuild it greedily. Parts can't be sold, so owned spares go in first
 * (free) and new parts are only bought when they cost at most half the Bits on hand.
 */
function rebuild(s: GameState): void {
  for (const it of bs.placed(s)) if (it.placed) bs.unplug(s, it.uid);
  const affordable = (p: (typeof PARTS)[number]) => !!bs.spareOf(s, p.id) || (bs.canBuy(s, p) && bs.priceOf(s, p).lte(s.currencies.bits.div(2)));
  const { w, h } = bs.benchSize(s);
  const boards = PARTS.filter((p) => p.kind === 'board' && affordable(p)).sort((a, c) => c.power - a.power);
  for (const bd of boards) {
    const spot = bs.findSpot(s, bd.id, 0, w / 2 - bs.shapeOf(bd.id, 0).w / 2, h / 2 - bs.shapeOf(bd.id, 0).h / 2);
    if (!spot) continue;
    const it = bs.spareOf(s, bd.id) ?? bs.buyPart(s, bd.id)!;
    bs.placeItem(s, it.uid, spot.x, spot.y, spot.rot);
    break;
  }
  if (!bs.boardItem(s)) return;
  const b = s.games.battlestation;
  for (let i = 0; i < 80; i++) {
    const base = bs.rigPower(s);
    let best: { id: string; x: number; y: number; rot: number; power: number; spare: boolean } | null = null;
    for (const p of PARTS) {
      if (p.kind === 'board' || !affordable(p)) continue;
      const spare = !!bs.spareOf(s, p.id);
      const spots = bs.validSpots(s, p.id);
      if (!spots.length) continue;
      const cands = p.kind === 'cooler' ? spots : [spots.sort((a, c) => blocked(s, p.id, a.x, a.y, a.rot) - blocked(s, p.id, c.x, c.y, c.rot))[0]];
      for (const sp of cands) {
        b.items.push({ uid: -1, id: p.id, paid: bs.priceOf(s, p), placed: true, ...sp });
        const power = bs.rigPower(s);
        b.items.pop();
        if (!best || power > best.power * 1.0001 || (power >= best.power * 0.9999 && spare && !best.spare)) best = { id: p.id, ...sp, power, spare };
      }
    }
    if (!best || best.power <= base * 1.001) break;
    const it = bs.spareOf(s, best.id) ?? bs.buyPart(s, best.id)!;
    bs.placeItem(s, it.uid, best.x, best.y, best.rot);
  }
}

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
let plan: (string | null)[] = [];
let planKey = '';
const farmKey = (s: GameState) => `${s.games.farm.land}|${s.games.farm.sprinklers}|${s.games.farm.learned.length}`;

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

// ---------------------------------------------------------------- checkpoints
//
// Each time a bot builds a villa stage, the whole run so far is saved to sim/.cache. The next run
// resumes from the latest checkpoint that's still valid, so tuning stage 10 doesn't replay 20 hours.
// A checkpoint is valid while nothing it depends on changed: the engine and content code, the games
// that were open before that stage (games it just opened start fresh anyway), and the costs of the
// stages built so far. Later stages and newer games can change freely. Bump SIM_VERSION when the
// bots' own behaviour changes for games that were already open; pass `fresh` to ignore the cache.

const SIM_VERSION = 1;
const SRC = fileURLToPath(new URL('../src/', import.meta.url));
const CACHE = fileURLToPath(new URL('./.cache/', import.meta.url));

function srcFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === 'ui' ? [] : srcFiles(p);
    return p.endsWith('.ts') ? [p] : [];
  });
}

function fingerprint(unlocked: string[], built: number): string {
  const h = createHash('sha1');
  h.update(`v${SIM_VERSION}`);
  for (const f of srcFiles(SRC).sort()) {
    const rel = relative(SRC, f).split(sep).join('/');
    const game = rel.match(/^minigames\/(\w+)\//)?.[1];
    if (game && !unlocked.includes(game)) continue;
    if (rel === 'content/hubStages.ts' || rel === 'content/tutorial.ts') continue;
    h.update(rel);
    h.update(readFileSync(f));
  }
  h.update(JSON.stringify(HUB_STAGES.slice(0, built)));
  return h.digest('hex');
}

interface Checkpoint {
  fp: string;
  unlocked: string[];
  save: string;
  vars: Record<string, number>;
  firsts: string[];
  log: string[];
  samples: { t: number; items: Tally }[];
  stages: { t: number; name: string }[];
}

const cacheFile = (bot: Bot, stage: number) => join(CACHE, `${bot.active ? 'active' : 'semi'}-stage${stage}.json`);
const useCache = !process.argv.includes('fresh');

function loadCheckpoint(bot: Bot): Checkpoint | null {
  if (!useCache) return null;
  for (let k = HUB_STAGES.length; k >= 1; k--) {
    const f = cacheFile(bot, k);
    if (!existsSync(f)) continue;
    const cp = JSON.parse(readFileSync(f, 'utf8')) as Checkpoint;
    if (cp.fp === fingerprint(cp.unlocked, k)) return cp;
  }
  return null;
}

function run(bot: Bot, maxSec: number) {
  planKey = '';
  let s = newGame(0);
  s.tutorial.skipped = true;
  s.games.casino.betIdx = 1;
  const dt = 0.25;
  let t = 0;
  let nextCheck = 0;
  let nextHand = 0;
  const log: string[] = [];
  const firsts = new Set<string>();
  const stamp = (msg: string) => log.push(`${fmtDuration(t).padStart(8)}  ${msg}`);
  const samples: { t: number; items: Tally }[] = [];
  const stages: { t: number; name: string }[] = [];
  otaku.restock(s, 'manga');
  let nextRebuild = 0;
  let rebuildBits = 0;
  let lastModels = -1;
  let paintFreeAt = 0;
  let nextTend = 0;
  let nextBar = 0;
  let partyTaps = 0;
  let lawTaps = 0;
  const cp = loadCheckpoint(bot);
  if (cp) {
    s = deserialize(cp.save);
    ({ t, nextCheck, nextHand, nextRebuild, rebuildBits, lastModels, paintFreeAt, nextTend, nextBar, partyTaps, lawTaps } = cp.vars);
    cp.firsts.forEach((f) => firsts.add(f));
    log.push(...cp.log, `${fmtDuration(t).padStart(8)}  (resumed from the cached stage ${s.hubLevel} checkpoint)`);
    samples.push(...cp.samples);
    stages.push(...cp.stages);
  }
  const checkpoint = (unlocked: string[]) => {
    mkdirSync(CACHE, { recursive: true });
    const vars = { t, nextCheck, nextHand, nextRebuild, rebuildBits, lastModels, paintFreeAt, nextTend, nextBar, partyTaps, lawTaps };
    const data: Checkpoint = { fp: fingerprint(unlocked, s.hubLevel), unlocked, save: serialize(s), vars, firsts: [...firsts], log, samples, stages };
    writeFileSync(cacheFile(bot, s.hubLevel), JSON.stringify(data));
  };

  while (t < maxSec) {
    if (bot.active && s.unlocked.includes('casino') && t >= nextHand) {
      nextHand = t + bot.handEvery;
      playHand(s);
    }
    if (t >= nextCheck) {
      nextCheck += bot.checkEvery;
      for (const c of CATS) if (s.games.otaku.shelves[c.id].owned > 0 && s.games.otaku.shelves[c.id].stock <= 0) otaku.restock(s, c.id);
      if (bot.active && otaku.canPreorder(s)) otaku.preorder(s);
      if (bot.active && casino.tierOf(s) >= 2 && s.games.casino.cigar.t <= 0) {
        if (!casino.lightCigar(s, 'cuban')) casino.lightCigar(s, 'cigarillo');
      }
      if (s.unlocked.includes('influencer')) {
        infl.seatBest(s);
        if (bot.active) infl.goLive(s);
      }
      // Paint the best design you know into the weakest frame (painting takes a while).
      if (s.unlocked.includes('gallery') && t >= paintFreeAt) {
        const best = gal.bestLearned(s);
        const q = bot.active ? 0.9 : 0.8;
        const g = s.games.gallery;
        const worth = (i: number) => (g.frames[i].art ? gal.paintingUnits(s, g.frames[i].art!, g.frames[i].q) : 0);
        const i = g.frames.map((_, j) => j).sort((a, b) => worth(a) - worth(b))[0];
        if (worth(i) < gal.paintingUnits(s, best.id, q)) {
          gal.hang(s, i, best.id, q);
          paintFreeAt = t + best.drawing.strokes.length * (bot.active ? 4 : 8);
        }
      }
      // Run the bar: the active player handles one customer every 1.5s, the semi-idle one a few per check.
      if (!bot.active && s.unlocked.includes('shisha')) for (let k = 0; k < 4; k++) shisha.waiterAct(s);
      if (s.unlocked.includes('farm') && t >= nextTend) {
        tendFarm(s);
        nextTend = t + (bot.active ? 5 : 0);
      }
      while (canBuyStage(s)) {
        const before = [...s.unlocked];
        const st = buyStage(s)!;
        stages.push({ t, name: st.name });
        stamp(`HUB ${s.hubLevel}: ${st.name}  [lv ${JSON.stringify(s.globals)}] (otaku boost ×${fmt(incomeMult(s, 'otaku'))}, casino ×${fmt(incomeMult(s, 'casino'))}, bs ×${fmt(incomeMult(s, 'battlestation'))}, infl ×${fmt(incomeMult(s, 'influencer'))}, gal ×${fmt(incomeMult(s, 'gallery'))}, farm ×${fmt(incomeMult(s, 'farm'))}, bar ×${fmt(incomeMult(s, 'shisha'))}, space ×${fmt(incomeMult(s, 'space'))}, party ×${fmt(incomeMult(s, 'party'))}, law ×${fmt(incomeMult(s, 'law'))} = glob ${fmt(globalIncomeMult(s))} imp ${fmt(importMult(s, 'battlestation'))})`);
        checkpoint(before);
      }
      // Once Villa Coins for the next stage are halfway there, protect the stage's other costs.
      const st = nextStage(s);
      const reserve: Partial<Record<CurrencyId, number>> = {};
      if (st && s.currencies.villa.gte((st.cost.villa ?? 0) / 2)) Object.assign(reserve, st.cost);
      for (let i = 0; i < 200; i++) {
        const pick = options(s)
          .filter((o) => s.currencies[o.cur].sub(o.cost).gte(reserve[o.cur] ?? 0))
          .sort((a, b) => a.cost.div(s.currencies[a.cur].add(1)).cmp(b.cost.div(s.currencies[b.cur].add(1))))[0];
        if (!pick) break;
        pick.buy();
        const key = pick.label.split(':').slice(0, 2).join(':');
        if (pick.label.startsWith('infl:')) infl.seatBest(s);
        if (pick.label.startsWith('farm:learn') || pick.label === 'farm:land' || pick.label.startsWith('farm:upg:basket') || pick.label.startsWith('farm:upg:drill'))
          stamp(`${pick.label} (${fmt(farm.fieldRate(s))} 🥬/s tended, eli ${s.games.farm.eli}, ${s.games.farm.sprinklers} spr, farm boost ×${fmt(incomeMult(s, 'farm'))})`);
        if (pick.label.startsWith('bar:learn') || pick.label === 'bar:pipe' || pick.label === 'bar:waiter' || pick.label === 'bar:vip')
          stamp(`${pick.label} (${fmt(shisha.fullBarRate(s))} 💨/s full, ${s.games.shisha.seats}+${s.games.shisha.vipSeats} seats, ${s.games.shisha.waiters} waiters, served ${s.games.shisha.served} lost ${s.games.shisha.lost}, bar boost ×${fmt(incomeMult(s, 'shisha'))})`);
        if (pick.label.startsWith('space:engine') || pick.label === 'space:fins' || pick.label === 'space:slot' || pick.label === 'space:autolaunch' || pick.label === 'space:autopilot')
          stamp(`${pick.label} (${fmt(space.fullRate(s))} 🌙/s flat out, auto ${fmt(space.autoRate(s))}, ${s.games.space.boosters} boosters, best ${fmt(s.games.space.best)} km, space boost ×${fmt(incomeMult(s, 'space'))})`);
        if (pick.label.startsWith('party:hall') || pick.label === 'party:bar' || pick.label.startsWith('party:crew'))
          stamp(`${pick.label} (${fmt(party.fullRate(s))} 🪩/s all partying, auto ${fmt(party.autoRate(s))}, ${s.games.party.parties} parties, party boost ×${fmt(incomeMult(s, 'party'))})`);
        if (pick.label.startsWith('law:hire') || pick.label === 'law:office' || pick.label.startsWith('law:staff'))
          stamp(`${pick.label} (${fmt(law.fullRate(s))} ⚖️/s by hand, auto ${fmt(law.autoRate(s))}, ${s.games.law.cases} cases, law boost ×${fmt(incomeMult(s, 'law'))})`);
        if (pick.label.startsWith('gal:learn') || pick.label === 'gal:frame')
          stamp(`${pick.label} (${fmt(gal.inspirationRate(s))} ✨/s, ${s.games.gallery.frames.length} frames, gallery boost ×${fmt(incomeMult(s, 'gallery'))})`);
        if (pick.label.startsWith('infl:sign') || pick.label === 'infl:seat')
          stamp(`${pick.label} (${fmt(infl.followersRate(s))} 👥/s, ${s.games.influencer.seats.length} seats)`);
        if (!firsts.has(key)) {
          firsts.add(key);
          if (!key.startsWith('global')) stamp(`first ${pick.label}`);
        }
      }
    }
    // Rebuild the rig when there's meaningfully more to spend (or a new part model arrived).
    if (s.unlocked.includes('battlestation') && t >= nextRebuild) {
      const worth = s.currencies.bits.toNumber();
      if (worth > rebuildBits * 1.5) {
        const models = PARTS.filter((p) => bs.isUnlocked(s, p)).length;
        rebuild(s);
        rebuildBits = worth;
        const top = bs.placed(s).map((i) => partDef(i.id).name);
        if (models !== lastModels) {
          lastModels = models;
          stamp(`rig: ${fmt(bs.bitsRate(s))} 💾/s · bench ${bs.benchSize(s).w}×${bs.benchSize(s).h} · ${top.join(', ')}`);
        }
      }
      nextRebuild = t + Math.max(bot.checkEvery, 20);
    }
    if (bot.active && s.unlocked.includes('shisha') && t >= nextBar) {
      shisha.waiterAct(s);
      nextBar = t + 1.5;
    }
    // Fly the rocket: the active player relaunches at once and taps hard; the semi-idle one launches at each check-in.
    if (s.unlocked.includes('space')) {
      const r = s.games.space;
      if (bot.active) {
        if (r.phase === 'pad') space.launch(s);
        if (r.phase === 'countdown' || r.phase === 'burn') r.thr = Math.max(r.thr, 0.85);
        space.deploy(s);
      } else {
        const since = t - (nextCheck - bot.checkEvery);
        if (since >= 0 && since < dt) space.launch(s);
        if (since < 3) space.deploy(s);
      }
    }
    // Throw parties: the active player taps about 4 times a second and DJs whenever Ido can; the
    // semi-idle one runs through every hall's steps at each check-in.
    if (s.unlocked.includes('party')) {
      const halls = party.owned(s).map((h) => h.id).reverse();
      if (bot.active) {
        partyTaps += 4 * dt;
        for (const id of halls) while (partyTaps >= 1 && party.nextStep(s, id)) partyTaps--;
        partyTaps = Math.min(partyTaps, 4);
        party.djSet(s);
      } else {
        const since = t - (nextCheck - bot.checkEvery);
        if (since >= 0 && since < dt) {
          for (const id of halls) for (let k = 0; k < 12 && party.nextStep(s, id); k++);
          party.djSet(s);
        }
      }
    }
    // Run the firm: same tapping budget as the parties (the active player taps about 3 times a
    // second here and objects whenever Daniella can); the semi-idle one works every desk at check-ins.
    if (s.unlocked.includes('law')) {
      const desks = law.hired(s).map((l) => l.id).reverse();
      if (bot.active) {
        lawTaps += 3 * dt;
        for (const id of desks) while (lawTaps >= 1 && law.nextStep(s, id)) lawTaps--;
        lawTaps = Math.min(lawTaps, 3);
        law.object(s);
      } else {
        const since = t - (nextCheck - bot.checkEvery);
        if (since >= 0 && since < dt) {
          for (const id of desks) for (let k = 0; k < 8 && law.nextStep(s, id); k++);
          law.object(s);
        }
      }
    }
    if (t % 60 === 0) samples.push({ t, items: tally(s) });
    advance(s, dt);
    t += dt;
    if (t % 900 === 0 && s.unlocked.includes('law'))
      stamp(`law: ${fmt(law.fullRate(s))} ⚖️/s by hand, auto ${fmt(law.autoRate(s))}, ${law.hired(s).length} lawyers (${law.hired(s).map((l) => s.games.law.desks[l.id].level).join('/')}), office ${s.games.law.office}, upg ${JSON.stringify(s.games.law.upg)}, boost ×${fmt(incomeMult(s, 'law'))}`);
    if (t % 900 === 0 && s.unlocked.includes('party'))
      stamp(`party: ${fmt(party.fullRate(s))} 🪩/s all partying, auto ${fmt(party.autoRate(s))}, ${party.owned(s).length} halls (${party.owned(s).map((h) => s.games.party.halls[h.id].level).join('/')}), bar ${s.games.party.bar}, upg ${JSON.stringify(s.games.party.upg)}, boost ×${fmt(incomeMult(s, 'party'))}`);
    if (t % 300 === 0) {
      const st = nextStage(s);
      const need = st
        ? (Object.entries(st.cost) as [CurrencyId, number][]).map(([c, v]) => `${c} ${fmt(s.currencies[c])}/${fmt(v)}`).join(' ')
        : 'done';
      stamp(`next stage: ${need} | imports otaku ×${importMult(s, 'otaku').toFixed(2)} casino ×${importMult(s, 'casino').toFixed(2)}` + (s.unlocked.includes('battlestation') ? ` bs ×${fmt(incomeMult(s, 'battlestation'))} (glob ${fmt(globalIncomeMult(s))} imp ${fmt(importMult(s, 'battlestation'))} bitsExp ${bs.exportMult(s).toFixed(1)}) rig ${fmt(bs.rigPower(s))}` : ''));
    }
  }
  return { s, log, samples, stages };
}

declare const process: { argv: string[] };
const minutes = Number(process.argv[2] ?? 90);
// `npm run sim -- 40 probe 1`: make stage N unreachable to see where income lands (for pricing it).
if (process.argv[3] === 'probe') {
  const i = Number(process.argv[4] ?? 1);
  for (const k of Object.keys(HUB_STAGES[i].cost)) (HUB_STAGES[i].cost as Record<string, number>)[k] = 1e300;
}
const bots: Bot[] = [
  { name: 'active (checks every 1s, hand every 5s)', checkEvery: 1, active: true, handEvery: 5 },
  { name: 'semi-idle (checks every 30s, no hands)', checkEvery: 30, active: false, handEvery: Infinity },
];
// `npm run sim -- 900 chart out.json`: also write an item-count timeline per bot.
const chartAt = process.argv.indexOf('chart');
const chart: unknown[] = [];
for (const bot of bots) {
  const { s, log, samples, stages } = run(bot, minutes * 60);
  chart.push({ bot: bot.name, samples, stages });
  console.log(`\n=== ${bot.name}, ${minutes} min ===`);
  for (const l of log) console.log(l);
  console.log(
    `end: hub=${s.hubLevel} life sakura=${fmt(s.lifetime.sakura)} chips=${fmt(s.lifetime.chips)} villa=${fmt(s.lifetime.villa)} hands=${s.games.casino.handsPlayed} bits=${fmt(s.lifetime.bits)} bench=${s.games.battlestation.bench} followers=${fmt(s.lifetime.followers)} seats=${s.games.influencer.seats.length} celebs=${Object.entries(s.games.influencer.signed).map(([k, v]) => `${k}:${v}`).join(',')} inspiration=${fmt(s.lifetime.inspiration)} frames=${s.games.gallery.frames.map((f) => `${f.art}:${f.level}`).join(',')} upg=${JSON.stringify(s.games.gallery.upg)} cabbage=${fmt(s.lifetime.cabbage)} land=${s.games.farm.land} eli=${s.games.farm.eli} spr=${s.games.farm.sprinklers} farmUpg=${JSON.stringify(s.games.farm.upg)} known=${s.games.farm.learned.join(',')} harvests=${s.games.farm.harvests} puffs=${fmt(s.lifetime.puffs)} seats=${s.games.shisha.seats}+${s.games.shisha.vipSeats} waiters=${s.games.shisha.waiters} pipe=${s.games.shisha.pipe} coal=${s.games.shisha.coal} barUpg=${JSON.stringify(s.games.shisha.upg)} menu=${s.games.shisha.learned.join(',')} served=${s.games.shisha.served} lost=${s.games.shisha.lost} miles=${fmt(s.lifetime.miles)} engine=${s.games.space.engine} fins=${s.games.space.fins} boosters=${s.games.space.boosters} slots=${s.games.space.slots} pilot=${s.games.space.autopilot} fuel=${s.games.space.fuel} spaceUpg=${JSON.stringify(s.games.space.upg)} flights=${s.games.space.flights} best=${fmt(s.games.space.best)} vibes=${fmt(s.lifetime.vibes)} halls=${party.owned(s).map((h) => `${h.id}:${s.games.party.halls[h.id].level}`).join(',')} bar=${s.games.party.bar} crew=${JSON.stringify(s.games.party.crew)} partyUpg=${JSON.stringify(s.games.party.upg)} parties=${s.games.party.parties} fees=${fmt(s.lifetime.fees)} lawyers=${law.hired(s).map((l) => `${l.id}:${s.games.law.desks[l.id].level}`).join(',')} office=${s.games.law.office} staff=${JSON.stringify(s.games.law.staff)} lawUpg=${JSON.stringify(s.games.law.upg)} cases=${s.games.law.cases} won=${s.games.law.won}`,
  );
}
if (chartAt > 0) writeFileSync(process.argv[chartAt + 1], JSON.stringify(chart));
