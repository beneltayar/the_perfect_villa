import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyGlobal } from '../src/engine/globals';
import { buyStage } from '../src/engine/hub';
import { dealMult, importMult, incomeMult, offlineEff } from '../src/engine/multipliers';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { standardExport } from '../src/content/balance';
import { ARENAS, BULK, CHANNEL, CHAOS_GLOBALS, CHAOS_UNIT, CHAOS_UPGRADES, FILL_PRESSES, FIRE_LEFT, FIRE_MULT, FIRE_PAD, FIRE_PER_PRESS, FRIDGE_STEP, HUNT_PLACES, ITEMS, JUICE_DRAIN, PRESS_PER_SEC, SERVING, TIV, WORD } from '../src/minigames/chaos/config';
import { ARENA_TEXT, FIND, IDAN_LINES, ITEM_NAMES, SESSION_LINES, SPAM_ARENA, SPAM_LINES, STORES, arenaLines, itemName } from '../src/minigames/chaos/lines';
import { hasArt } from '../src/minigames/chaos/art/ItemArt';
import { PLACES, routeFor } from '../src/minigames/chaos/places';
import {
  allStocked,
  autoRate,
  biteBase,
  buyArena,
  buyBulk,
  buyChannel,
  buyServing,
  buyTiv,
  buyUpgrade,
  buyWord,
  exportMult,
  fillPresses,
  findItem,
  fireLive,
  fireMult,
  handRate,
  itemDef,
  left,
  nextItem,
  ownedIds,
  power,
  press,
  ranOut,
  rateNow,
  reorder,
  servingCost,
  servingMult,
  servingOpen,
  servingPct,
  shelfCap,
  shelfSec,
  speed,
  stockDraft,
  units,
  uptime,
} from '../src/minigames/chaos/logic';

function game(tier = 1): GameState {
  const s = newGame(0);
  s.unlocked.push('chaos');
  s.tiers.chaos = tier;
  return s;
}
const rich = (s: GameState) => {
  s.lifetime.chaos = D('1e300');
  s.currencies.chaos = D('1e300');
};
/** Find the next item and put it in the fridge. */
const stockNext = (s: GameState) => findItem(s) && stockDraft(s);
/** The first item (it's free). */
const first = (s: GameState) => {
  stockNext(s);
};
const ACHLA = ITEMS[0];
/** Press Send until it catches fire. */
const light = (s: GameState) => {
  for (let k = 0; k < 100 && !fireLive(s); k++) press(s);
};
/** Chaos earned over a stretch (counted from an empty wallet, so a rich one can't swallow it). */
function earned(s: GameState, run: () => void) {
  const had = s.currencies.chaos;
  s.currencies.chaos = D(0);
  run();
  const got = s.currencies.chaos;
  s.currencies.chaos = had.add(got);
  return got;
}
/** The same, in seconds of the first item at the first speed (what a worth of 1 pays for a second's food), at the rate the stretch started with. */
function fed(s: GameState, run: () => void): number {
  const value = biteBase(s);
  return earned(s, run).div(value).toNumber();
}
/** What a player earns in real play: a press on Send at the house pace, every empty shelf reordered, the game ticking in between. */
function play(s: GameState, sec: number) {
  const dt = 1 / PRESS_PER_SEC;
  return earned(s, () => {
    for (let k = 0; k < sec * PRESS_PER_SEC; k++) {
      press(s);
      for (const d of ITEMS) reorder(s, d.id);
      advance(s, dt);
    }
  });
}

describe("idan's chaos factory", () => {
  it('opens with an empty fridge: the first item is free, it arrives with a full shelf, and Idan starts on it by himself', () => {
    const s = game();
    const p = s.games.chaos;
    expect(press(s)).toBeNull(); // nobody argues on an empty stomach
    advance(s, 60);
    expect(s.currencies.chaos.eq(0)).toBe(true);
    expect(findItem(s)).toBe(true);
    expect(p.draft).toBe('achla');
    expect(power(s)).toBe(0);
    expect(findItem(s)).toBe(false); // one at a time
    advance(s, 60);
    expect(s.currencies.chaos.eq(0)).toBe(true); // a draft pays nothing
    expect(stockDraft(s)).toBe(true);
    expect(p.draft).toBeNull();
    expect(ownedIds(s)).toEqual(['achla']);
    expect(power(s)).toBe(1);
    expect(p.food.achla).toBe(ACHLA.dur);
    expect(left(s, 'achla')).toBe(1);
    // Nobody taps anything: he eats, and it pays.
    expect(fed(s, () => advance(s, 3))).toBeCloseTo(3, 6);
    expect(p.food.achla).toBeCloseTo(ACHLA.dur - 3, 6);
    expect(rateNow(s).eq(biteBase(s))).toBe(true);
  });

  it('every item pays while it lasts, each is worth four of the last, and Bigger Bites multiplies every bite', () => {
    const s = game();
    rich(s);
    first(s);
    stockNext(s);
    expect(power(s)).toBe(5);
    expect(ITEMS.map((d) => d.worth)).toEqual(ITEMS.map((_, i) => 4 ** i));
    expect(rateNow(s).div(incomeMult(s, 'chaos')).toNumber()).toBeCloseTo(5, 6);
    const before = biteBase(s);
    expect(buyUpgrade(s, 'bites')).toBe(true);
    expect(biteBase(s).div(before).toNumber()).toBeCloseTo(1.25, 6);
    expect(fed(s, () => advance(s, 2))).toBeCloseTo(10, 6);
  });

  it('an item costs exactly its price, adds nothing until it is in the fridge, and tier 2 items wait for the next villa stage', () => {
    const s = game();
    first(s);
    const next = nextItem(s)!;
    expect(next.def.id).toBe('pro25');
    expect(next.cost.eq(units(ITEMS[1].cost))).toBe(true);
    expect(findItem(s)).toBe(false); // can't afford it
    s.currencies.chaos = next.cost;
    expect(findItem(s)).toBe(true);
    expect(s.currencies.chaos.eq(0)).toBe(true);
    expect(power(s)).toBe(1);
    stockDraft(s);
    expect(power(s)).toBe(5);
    rich(s);
    while (nextItem(s)?.open) stockNext(s);
    expect(ownedIds(s)).toHaveLength(ITEMS.filter((d) => d.tier === 1).length);
    expect(nextItem(s)!.def.tier).toBe(2);
    expect(findItem(s)).toBe(false);
    s.tiers.chaos = 2;
    while (nextItem(s)) stockNext(s);
    expect(allStocked(s)).toBe(true);
    expect(ownedIds(s)).toEqual(ITEMS.map((d) => d.id));
  });

  it('every item runs out on its own clock, and an empty shelf pays nothing until it is reordered', () => {
    const s = game();
    rich(s);
    first(s);
    stockNext(s);
    const p = s.games.chaos;
    const [a, b] = [ITEMS[0], ITEMS[1]];
    expect(a.dur).toBeGreaterThan(b.dur); // the second runs out first
    expect(reorder(s, 'achla')).toBe(false); // not while there's food on the shelf
    expect(fed(s, () => advance(s, b.dur))).toBeCloseTo((a.worth + b.worth) * b.dur, 6);
    expect(ranOut(s, 'pro25')).toBe(true);
    expect(ranOut(s, 'achla')).toBe(false);
    expect(rateNow(s).eq(biteBase(s))).toBe(true);
    // From here only the hummus pays, until that is gone too. Then nothing, however long, online or off.
    expect(fed(s, () => advance(s, 3600))).toBeCloseTo(a.worth * (a.dur - b.dur), 6);
    expect(ranOut(s, 'achla')).toBe(true);
    expect(fed(s, () => advance(s, 3600))).toBe(0);
    expect(fed(s, () => advance(s, 3600, true))).toBe(0);
    expect(rateNow(s).eq(0)).toBe(true);
    // A tap on an empty shelf: full again at once.
    expect(reorder(s, 'pro25')).toBe(true);
    expect(p.food.pro25).toBe(b.dur);
    expect(p.orders).toBe(1);
    expect(reorder(s, 'pro25')).toBe(false);
    expect(reorder(s, 'halva')).toBe(false); // not in the fridge
    expect(fed(s, () => advance(s, 1))).toBeCloseTo(b.worth, 6);
  });

  it('Bulking Season: he eats faster, so everything pays faster and runs out sooner', () => {
    const s = game();
    rich(s);
    first(s);
    expect(speed(s)).toBe(1);
    expect(shelfSec(s, ACHLA)).toBe(ACHLA.dur);
    expect(buyBulk(s)).toBe(true);
    expect(speed(s)).toBe(BULK[1].speed);
    expect(fed(s, () => advance(s, 4))).toBeCloseTo(4 * BULK[1].speed, 6);
    expect(shelfSec(s, ACHLA)).toBeCloseTo(ACHLA.dur / BULK[1].speed, 9);
    // The whole shelf is worth the same as before: it just went sooner.
    expect(fed(s, () => advance(s, 3600))).toBeCloseTo(ACHLA.dur - 4 * BULK[1].speed, 6);
    expect(BULK.map((b) => b.speed)).toEqual([...BULK.map((b) => b.speed)].sort((x, y) => x - y));
  });

  it('with Tiv Taam an empty shelf refills by itself after the delivery: the same in one long step, in many short ones, and offline', () => {
    const make = () => {
      const s = game();
      rich(s);
      first(s);
      buyTiv(s);
      return s;
    };
    const del = TIV[1].sec;
    const cycle = ACHLA.dur + del;
    // Ten full shelves and ten deliveries.
    const a = make();
    expect(uptime(a, ACHLA)).toBeCloseTo(ACHLA.dur / cycle, 9);
    expect(autoRate(a).div(biteBase(a)).toNumber()).toBeCloseTo(ACHLA.dur / cycle, 6);
    expect(fed(a, () => advance(a, 10 * cycle))).toBeCloseTo(10 * ACHLA.dur, 6);
    expect(a.games.chaos.food.achla).toBeCloseTo(ACHLA.dur, 6);
    expect(a.games.chaos.orders).toBe(0); // only hands count as orders
    const b = make();
    expect(fed(b, () => { for (let k = 0; k < 100 * cycle; k++) advance(b, 0.1); })).toBeCloseTo(10 * ACHLA.dur, 3);
    const c = make();
    expect(fed(c, () => advance(c, 10 * cycle, true))).toBeCloseTo(10 * ACHLA.dur * offlineEff(c), 6);
    // A step that ends mid-delivery leaves the rest of the wait, and a tap doesn't wait for it.
    const d = make();
    advance(d, ACHLA.dur + 3);
    expect(ranOut(d, 'achla')).toBe(true);
    expect(d.games.chaos.wait.achla).toBeCloseTo(del - 3, 6);
    expect(reorder(d, 'achla')).toBe(true);
    expect(d.games.chaos.food.achla).toBe(ACHLA.dur);
    expect(d.games.chaos.wait.achla).toBe(0);
    // A faster order never waits longer than it now takes.
    const e = make();
    advance(e, ACHLA.dur + 1);
    expect(e.games.chaos.wait.achla).toBeCloseTo(del - 1, 6);
    buyTiv(e);
    buyTiv(e);
    advance(e, 0.5);
    expect(e.games.chaos.wait.achla).toBeCloseTo(TIV[3].sec - 0.5, 6);
    // Without Tiv Taam there is no rate to speak of with nobody there.
    const f = game();
    first(f);
    expect(autoRate(f).eq(0)).toBe(true);
  });

  it('Bigger Fridge adds room, not food', () => {
    const s = game();
    rich(s);
    first(s);
    advance(s, 5);
    const had = s.games.chaos.food.achla;
    expect(buyUpgrade(s, 'fridge')).toBe(true);
    expect(shelfCap(s, ACHLA)).toBeCloseTo(ACHLA.dur * (1 + FRIDGE_STEP), 9);
    expect(s.games.chaos.food.achla).toBe(had);
    advance(s, 3600);
    reorder(s, 'achla');
    expect(s.games.chaos.food.achla).toBeCloseTo(ACHLA.dur * (1 + FRIDGE_STEP), 9);
  });

  it('presses fill the Send button, it drains when you stop, and a full one catches fire', () => {
    const s = game();
    first(s);
    const p = s.games.chaos;
    const n = FILL_PRESSES[0];
    expect(fillPresses(s)).toBe(n);
    for (let k = 0; k < n - 1; k++) expect(press(s)).toEqual({ lit: false });
    expect(p.juice).toBeCloseTo((n - 1) / n, 9);
    expect(fireLive(s)).toBe(false);
    advance(s, 5);
    expect(p.juice).toBeCloseTo((n - 1) / n - 5 * JUICE_DRAIN, 9);
    advance(s, 3600);
    expect(p.juice).toBe(0);
    for (let k = 0; k < n - 1; k++) press(s);
    expect(press(s)).toEqual({ lit: true });
    expect(fireLive(s)).toBe(true);
    expect(p.juice).toBe(1);
    expect(p.fire).toBe(FIRE_PAD);
    expect(p.fires).toBe(1);
    expect(p.presses).toBe(2 * n - 1);
  });

  it('the fire pays double for as long as you keep pressing, and is out a couple of seconds after you stop', () => {
    const s = game(2);
    rich(s);
    first(s);
    const p = s.games.chaos;
    const calm = rateNow(s);
    light(s);
    expect(fireMult(s)).toBe(FIRE_MULT);
    expect(rateNow(s).div(calm).toNumber()).toBeCloseTo(FIRE_MULT, 6);
    // A press adds a little, never more than the padding.
    advance(s, 0.5);
    expect(p.fire).toBeCloseTo(FIRE_PAD - 0.5, 9);
    press(s);
    expect(p.fire).toBe(FIRE_PAD);
    for (let k = 0; k < 20; k++) press(s);
    expect(p.fire).toBe(FIRE_PAD);
    expect(FIRE_PER_PRESS).toBeLessThan(FIRE_PAD);
    expect(FIRE_PAD).toBeLessThan(3);
    // Three presses a second keep it going for a minute (the shelf restocked as it empties).
    const got = fed(s, () => {
      for (let k = 0; k < 60 * PRESS_PER_SEC; k++) {
        press(s);
        reorder(s, 'achla');
        advance(s, 1 / PRESS_PER_SEC);
        expect(fireLive(s)).toBe(true);
      }
    });
    expect(got).toBeGreaterThan(60 * FIRE_MULT * 0.95);
    expect(p.fires).toBe(1);
    // One press a second doesn't.
    for (let k = 0; k < 8; k++) {
      press(s);
      advance(s, 1);
    }
    expect(fireLive(s)).toBe(false);
    // Stop, and it's out when the padding is used up: half the juice is still in the button.
    light(s);
    advance(s, FIRE_PAD - 0.01);
    expect(fireLive(s)).toBe(true);
    advance(s, 0.02);
    expect(fireLive(s)).toBe(false);
    expect(p.juice).toBeCloseTo(FIRE_LEFT - 0.01 * JUICE_DRAIN, 6);
    expect(rateNow(s).eq(calm)).toBe(true);
    // Voice Notes: fewer presses. Forward to All Groups: a hotter fire.
    p.juice = 0;
    expect(buyUpgrade(s, 'voice')).toBe(true);
    expect(fillPresses(s)).toBe(FILL_PRESSES[1]);
    for (let k = 0; k < FILL_PRESSES[1] - 1; k++) press(s);
    expect(fireLive(s)).toBe(false);
    press(s);
    expect(fireLive(s)).toBe(true);
    expect(buyUpgrade(s, 'forward')).toBe(true);
    expect(fireMult(s)).toBe(FIRE_MULT + 0.5);
    expect(FILL_PRESSES).toHaveLength(CHAOS_UPGRADES.find((u) => u.id === 'voice')!.max + 1);
  });

  it('a long step is only paid double for what is left of the fire', () => {
    const s = game();
    rich(s);
    first(s);
    buyTiv(s);
    light(s);
    const cycle = ACHLA.dur + TIV[1].sec;
    // Ten shelves, FIRE_PAD seconds of them at double.
    expect(fed(s, () => advance(s, 10 * cycle))).toBeCloseTo(10 * ACHLA.dur + FIRE_PAD * (FIRE_MULT - 1), 6);
    expect(fireLive(s)).toBe(false);
    expect(s.games.chaos.juice).toBe(0);
  });

  it('tier 2 things wait for the next villa stage', () => {
    const s = game();
    rich(s);
    first(s);
    expect(buyArena(s)).toBe(true);
    expect(buyArena(s)).toBe(true);
    expect(buyArena(s)).toBe(false);
    expect(ARENAS[s.games.chaos.arena].mult).toBe(2.25);
    expect(buyChannel(s)).toBe(true);
    expect(buyChannel(s)).toBe(false);
    expect(buyWord(s)).toBe(false);
    expect(buyUpgrade(s, 'forward')).toBe(false);
    s.tiers.chaos = 2;
    expect(buyArena(s)).toBe(true);
    expect(buyArena(s)).toBe(true);
    expect(buyArena(s)).toBe(false);
    expect(ARENAS[s.games.chaos.arena].mult).toBe(5);
    expect(buyChannel(s)).toBe(true);
    expect(buyChannel(s)).toBe(true);
    expect(buyChannel(s)).toBe(false);
    expect(s.games.chaos.channel).toBe(CHANNEL.length);
    for (let k = 0; k < WORD.length; k++) expect(buyWord(s)).toBe(true);
    expect(buyWord(s)).toBe(false);
    expect(buyUpgrade(s, 'forward')).toBe(true);
  });

  it("the Channel 14 Subscription pays Eli's farm as much as it pays Idan, only while the factory is open", () => {
    const s = game(2);
    s.unlocked.push('farm');
    rich(s);
    first(s);
    const mine = biteBase(s);
    const farm = incomeMult(s, 'farm');
    const imports = importMult(s, 'farm');
    expect(dealMult(s, 'farm')).toBe(1);
    buyChannel(s);
    expect(biteBase(s).div(mine).toNumber()).toBeCloseTo(1.5, 6);
    expect(incomeMult(s, 'farm') / farm).toBeCloseTo(1.5, 6);
    expect(importMult(s, 'farm')).toBeCloseTo(imports, 6);
    buyChannel(s);
    buyChannel(s);
    expect(dealMult(s, 'farm')).toBeCloseTo(3.375, 6);
    s.unlocked = s.unlocked.filter((g) => g !== 'chaos');
    expect(dealMult(s, 'farm')).toBe(1);
  });

  it('Creatine, Protein, Very: each level multiplies every bite and renames everything in the fridge', () => {
    const s = game(2);
    rich(s);
    first(s);
    const base = biteBase(s);
    for (let k = 0; k < 3; k++) buyWord(s);
    expect(biteBase(s).div(base).toNumber()).toBeCloseTo(3.375, 6);
    expect(itemName('achla', 0)).toBe('Hummus Achla');
    expect(itemName('achla', 1)).toBe('Creatine Hummus Achla');
    expect(itemName('achla', 2)).toBe('Protein Creatine Hummus Achla');
    expect(itemName('goldhummus', 3)).toBe('Very Protein Creatine Hummus Pro 100g Protein');
  });

  it('Protein per Serving opens once everything else is bought, costs a little more each level, and passes 100%', () => {
    const s = game(2);
    rich(s);
    first(s);
    expect(servingOpen(s)).toBe(false);
    expect(buyServing(s, 1)).toBe(false);
    while (nextItem(s)) stockNext(s);
    // A full fridge isn't enough: every ladder and upgrade, and the factory's Global upgrades, come first.
    expect(servingOpen(s)).toBe(false);
    while (buyBulk(s));
    while (buyTiv(s));
    while (buyArena(s));
    while (buyChannel(s));
    while (buyWord(s));
    for (const u of CHAOS_UPGRADES) while (buyUpgrade(s, u.id));
    expect(servingOpen(s)).toBe(false);
    for (const g of CHAOS_GLOBALS.slice(1)) while (buyGlobal(s, g.id));
    expect(servingOpen(s)).toBe(false);
    while (buyGlobal(s, CHAOS_GLOBALS[0].id));
    expect(servingOpen(s)).toBe(true);
    expect(servingCost(s, 1).eq(units(SERVING.base))).toBe(true);
    const before = biteBase(s);
    expect(buyServing(s, 1)).toBe(true);
    expect(servingCost(s, 1).div(units(SERVING.base)).toNumber()).toBeCloseTo(SERVING.growth, 6);
    expect(biteBase(s).div(before).toNumber()).toBeCloseTo(1.1, 6);
    expect(servingMult(10)).toBeCloseTo(2, 9);
    expect(servingMult(25)).toBeCloseTo(7, 9); // 3.5 × the first doubling
    expect(servingPct(0)).toBe(25);
    expect(servingPct(25)).toBe(100);
    expect(servingPct(26)).toBe(103);
    expect(buyServing(s, 30)).toBe(true);
    expect(s.games.chaos.serving).toBe(31);
  });

  it('with everything bought, a player who is there still beats Tiv Taam alone, and the shown rate is what real play pays', () => {
    const s = game(2);
    rich(s);
    first(s);
    while (nextItem(s)) stockNext(s);
    while (buyBulk(s));
    while (buyTiv(s));
    while (buyArena(s));
    while (buyChannel(s));
    while (buyWord(s));
    for (const u of CHAOS_UPGRADES) while (buyUpgrade(s, u.id));
    expect(s.games.chaos.upg).toEqual(Object.fromEntries(CHAOS_UPGRADES.map((u) => [u.id, u.max])));
    expect(handRate(s).div(autoRate(s)).toNumber()).toBeGreaterThan(1.25);
    // Ten minutes of presses and reorders through the rules.
    const real = play(s, 600).div(600);
    expect(real.div(handRate(s)).toNumber()).toBeGreaterThan(0.93);
    expect(real.div(handRate(s)).toNumber()).toBeLessThanOrEqual(1.0001);
    // And ten minutes of nobody: what Tiv Taam alone keeps going.
    const idle = earned(s, () => advance(s, 6000)).div(6000);
    expect(idle.div(autoRate(s)).toNumber()).toBeGreaterThan(0.98);
    expect(idle.div(autoRate(s)).toNumber()).toBeLessThan(1.02);
  });

  it('no upgrade ever lowers what the fridge earns with nobody there', () => {
    const s = game(2);
    rich(s);
    first(s);
    while (nextItem(s)) stockNext(s);
    buyTiv(s);
    let last = autoRate(s);
    const step = (buy: () => boolean) => {
      while (buy()) {
        expect(autoRate(s).gte(last)).toBe(true);
        last = autoRate(s);
      }
    };
    step(() => buyBulk(s));
    step(() => buyUpgrade(s, 'fridge'));
    step(() => buyTiv(s));
    step(() => buyUpgrade(s, 'bites'));
  });

  it('the export is the standard one, and the three globals are the standard three', () => {
    const s = game();
    s.lifetime.chaos = D(CHAOS_UNIT).mul(1e9);
    expect(exportMult(s)).toBeCloseTo(standardExport(D(1e9)), 6);
    expect(CHAOS_GLOBALS.map((g) => [g.effect.kind, g.curve, g.maxLevel, g.tier])).toEqual([
      ['villaRate', 'steep', 10, 1],
      ['offlineEff', 'gentle', 5, 1],
      ['offlineCap', 'gentle', 5, 1],
    ]);
    expect(CHAOS_GLOBALS.map((g) => g.name)).toEqual(['Employee of the Month', 'Chevrolet Camaro', 'PassportCard Insurance']);
  });

  it('one villa stage opens the factory and the next one its tier 2, even for old saves; a find and a delivery survive a save', () => {
    const opens = HUB_STAGES.findIndex((h) => h.unlockGames?.includes('chaos'));
    expect(HUB_STAGES[opens + 1].unlockTiers).toEqual({ chaos: 2 });
    expect(Object.keys(HUB_STAGES[opens + 1].cost)).toHaveLength(16);
    const s = newGame(0);
    for (let k = 0; k < HUB_STAGES.length; k++) {
      for (const c of Object.keys(HUB_STAGES[k].cost)) (s.currencies as Record<string, ReturnType<typeof D>>)[c] = D('1e300');
      buyStage(s);
    }
    expect(s.unlocked).toContain('chaos');
    expect(s.tiers.chaos).toBe(2);
    const old = JSON.parse(serialize(newGame(0)));
    old.hubLevel = opens + 1;
    delete old.games.chaos;
    delete old.currencies.chaos;
    delete old.lifetime.chaos;
    delete old.tiers.chaos;
    const back = deserialize(JSON.stringify(old));
    expect(back.unlocked).toContain('chaos');
    expect(back.tiers.chaos).toBe(1);
    expect(back.games.chaos).toEqual(newGame(0).games.chaos);
    // An item being looked for, a half-eaten shelf, a delivery on its way and a hot button are still there after a save.
    expect(findItem(back)).toBe(true);
    expect(deserialize(serialize(back)).games.chaos.draft).toBe('achla');
    stockDraft(back);
    back.games.chaos.tiv = 1;
    advance(back, 5);
    for (let k = 0; k < 7; k++) press(back);
    const mid = deserialize(serialize(back));
    expect(mid.games.chaos.food.achla).toBeCloseTo(ACHLA.dur - 5, 9);
    expect(mid.games.chaos.juice).toBeCloseTo(7 / FILL_PRESSES[0], 9);
    advance(back, ACHLA.dur);
    const again = deserialize(serialize(back));
    expect(again.games.chaos.wait.achla).toBeCloseTo(TIV[1].sec - 5, 6);
    expect(again.games.chaos).toEqual(back.games.chaos);
  });

  it('Idan only ever says his one line, and the group chat only ever shows these', () => {
    expect(IDAN_LINES).toEqual(['Yoamashit...']);
    expect(SESSION_LINES).toEqual([
      'Idan is typing…',
      'Idan sent a 9-minute voice note',
      'Idan sent 14 messages',
      'Idan is recording…',
      'Idan forwarded a Channel 14 clip',
      'Idan replied to a message from 2019',
      'Idan pinned his own message',
      'This message was deleted',
      'Rinat asked Idan to wait outside',
      'Rinat is taking a deep breath',
      'The officer muted the course group',
      'The officer scheduled a talk with Idan',
      'Or muted the group for 8 hours',
      'Or left the group',
      'Idan added Or back',
      'Ido left the group',
      'Idan added Ido back',
      'Ido set his status to Busy',
      'The whole world is typing…',
      'The whole world muted Idan for 8 hours',
    ]);
    // What he types on the phone: how a fight sounds, never what it is about.
    expect(SPAM_LINES).toEqual([
      'Yoamashit...',
      '???',
      'SOURCE??',
      'no.',
      'NO.',
      'wrong',
      'read it again',
      'scroll up',
      'I already answered this',
      'that is not what I said',
      'answer the question',
      'and another thing',
      'I am calm',
      'YOU are shouting',
      'voice note coming',
      'ok so you admit it',
      'screenshot taken',
      'per my last 14 messages',
      'YOAMASHIT',
      'yoamashit??',
    ]);
    // And his own lines for each arena, word for word.
    expect(SPAM_ARENA).toEqual({
      class: [
        'i will never cut my hair',
        'i was not eating, look at it, its whole',
        'your sister is a t-rex',
        'You are racist for allowing iftach to eat and not me',
        'liav hit me first',
        'yoni hit my leg with his head',
      ],
      cyber: [
        'I did not cheat. FAKE NEWS.',
        'ciberseguridadtyum',
        '1 0 0 0 1 1 1\u00a0\u00a0\u00a0\u00a00 0 1',
        'Doc said i had a kile. I must receive sunglasses approval',
        'I will never shave',
        '*I did not burn that firewall, it combusted on its own*. It has fire in the name.',
      ],
      lahatz: ['*she aint preggers she just a cheesecake*', 'I died twice yesterday, so you dont bother me'],
      hightech: ['Everything good is me. Everything bad is claude', 'I stopped thinking. I started ClaudeMaxing', 'Codexmaxing is not cheating, Claude is ok with it', 'Work from home? Yeah I am available'],
      world: ['tuctuc instead of train.', 'Water? Yeah right put protein and stfu', 'annex that thanks', 'YOAMASHITTTTT'],
    });
    // An arena types its own lines; World Level types every arena's.
    expect(arenaLines('cyber')).toEqual(SPAM_ARENA.cyber);
    const all = arenaLines('world');
    expect(all).toHaveLength(6 + 6 + 2 + 4 + 4);
    for (const lines of Object.values(SPAM_ARENA)) for (const t of lines) expect(all, t).toContain(t);
  });

  it('every item has a name, a drawing, a store and a find chain with exactly one good answer at each step', () => {
    expect(ITEMS).toHaveLength(9);
    expect(HUNT_PLACES).toHaveLength(ITEMS.length);
    expect(ITEMS[ITEMS.length - 1].gold).toBe(true);
    for (const d of ITEMS) expect(d.dur, d.id).toBeGreaterThan(5);
    expect(itemDef('achla')).toBe(ITEMS[0]);
    for (const d of ITEMS) {
      expect(ITEM_NAMES[d.id], d.id).toBeTruthy();
      expect(STORES[d.store], d.id).toBeTruthy();
      expect(hasArt(d.id), d.id).toBe(true);
      const f = FIND[d.id];
      expect(f.gemini, d.id).toHaveLength(3);
      expect(f.gemini.filter((a) => a.ok), d.id).toHaveLength(1);
      expect(f.group, d.id).toHaveLength(3);
      expect(f.group.filter((a) => a.ok), d.id).toHaveLength(1);
      // Only the three friends who agreed to be named speak in the group.
      for (const g of f.group) expect(['Or', 'Ido', 'Eli'], d.id).toContain(g.who);
    }
  });

  it('every item is hunted through as many places as the config says, ending at its own store, and no place twice', () => {
    ITEMS.forEach((d, i) => {
      const route = routeFor(d.id);
      expect(route, d.id).toHaveLength(HUNT_PLACES[i]);
      expect(route[route.length - 1], d.id).toBe(d.store);
      expect(new Set(route).size, d.id).toBe(route.length);
      for (const place of route) expect(PLACES[place].slots.length, place).toBeGreaterThanOrEqual(8);
    });
    expect(routeFor('nothing')).toEqual([]);
  });

  it('every arena has a name, a target, a group chat and a look', () => {
    for (const a of ARENAS) {
      const t = ARENA_TEXT[a.id];
      expect(t.name && t.target && t.chat && t.look && t.icon, a.id).toBeTruthy();
    }
    expect(ARENA_TEXT.hightech.name).toBe('Hightech');
    expect(ARENA_TEXT.class.chat).toBe('Amal');
    expect(ARENA_TEXT.lahatz.target).toBe('Lahatz Dam');
    expect(ARENA_TEXT.lahatz.chat).toBe('Lahatz Dam');
  });
});
