import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { GRID, VARIETIES, WET_SEC, variety } from '../src/minigames/farm/config';
import {
  buyLand,
  buySprinkler,
  buyUpgrade,
  dig,
  eatCost,
  eliMult,
  evaluate,
  feedEli,
  fieldSize,
  harvest,
  isRipe,
  learn,
  owned,
  placeSprinkler,
  plant,
  tap,
} from '../src/minigames/farm/logic';

const at = (x: number, y: number) => y * GRID + x;

function game(tier = 2): GameState {
  const s = newGame(0);
  s.unlocked.push('casino', 'battlestation', 'influencer', 'gallery', 'farm');
  s.tiers.farm = tier;
  s.lifetime.cabbage = D('1e300');
  s.currencies.cabbage = D('1e300');
  return s;
}

/** A game with every variety known and the full 8×8 field. */
function bigFarm(): GameState {
  const s = game();
  for (const v of VARIETIES) learn(s, v.id);
  while (buyLand(s));
  return s;
}

/** Fill tiles with crops: rows of single-letter codes, '.' = bare. */
function sow(s: GameState, rows: string[]): void {
  const code: Record<string, string> = { g: 'green', r: 'red', n: 'napa', s: 'savoy', k: 'kohlrabi', b: 'brussels', K: 'kale', c: 'cauli', R: 'romanesco', G: 'golden' };
  rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== '.' && plant(s, at(x, y), code[ch])));
}

describe('farm', () => {
  it('starts with a bare 3×3 field and Green Cabbage seeds', () => {
    const s = newGame(0);
    expect(fieldSize(s)).toEqual({ w: 3, h: 3 });
    expect(owned(s)).toHaveLength(9);
    expect(s.games.farm.learned).toEqual(['green']);
    expect(s.games.farm.tiles.every((t) => !t.crop && !t.spr)).toBe(true);
  });

  it('plants, waters and harvests by tapping, and a dry crop does not grow', () => {
    const s = game();
    s.currencies.cabbage = D(0);
    const tool = { kind: 'seed' as const, crop: 'green' };
    expect(tap(s, 0, tool)?.kind).toBe('plant');
    expect(tap(s, 1, tool)?.kind).toBe('plant');
    expect(tap(s, 0, tool)?.kind).toBe('water');
    advance(s, 3);
    expect(s.games.farm.tiles[1].g).toBe(0);
    expect(s.games.farm.tiles[0].g).toBeCloseTo(3 / variety('green').grow);
    advance(s, WET_SEC);
    expect(isRipe(s.games.farm.tiles[0])).toBe(true);
    expect(s.games.farm.tiles[0].wet).toBe(0);
    const before = s.currencies.cabbage;
    const r = tap(s, 0, tool);
    expect(r?.kind).toBe('harvest');
    expect(s.currencies.cabbage.gt(before)).toBe(true);
    expect(s.games.farm.tiles[0].crop).toBe(null);
    expect(s.games.farm.harvests).toBe(1);
  });

  it('a giant harvest is worth ×5', () => {
    const s = game();
    plant(s, 0, 'green');
    plant(s, 1, 'green');
    s.games.farm.tiles[0].g = 1;
    s.games.farm.tiles[1].g = 1;
    const a = harvest(s, 0, 0.99)!;
    const b = harvest(s, 1, 0)!;
    expect(a.giant).toBe(false);
    expect(b.giant).toBe(true);
    expect(b.amount.div(a.amount).toNumber()).toBeCloseTo(5);
  });

  it('a sprinkler takes a tile and keeps the 8 around it wet', () => {
    const s = bigFarm();
    expect(placeSprinkler(s, at(1, 1))).toBe(false);
    buySprinkler(s);
    expect(placeSprinkler(s, at(1, 1))).toBe(true);
    expect(plant(s, at(1, 1), 'green')).toBe(false);
    sow(s, ['ggg.', 'g.gg', 'ggg.']);
    const ev = evaluate(s);
    expect(ev.sprinkled[at(0, 0)] && ev.sprinkled[at(2, 2)]).toBe(true);
    expect(ev.sprinkled[at(3, 1)]).toBe(false);
    advance(s, 2);
    expect(s.games.farm.tiles[at(0, 0)].g).toBeGreaterThan(0);
    expect(s.games.farm.tiles[at(3, 1)].g).toBe(0);
    expect(dig(s, at(1, 1))).toBe(true);
    expect(s.games.farm.tiles[at(1, 1)].spr).toBe(false);
  });

  it('neighbours interact', () => {
    const s = bigFarm();
    // Red: +50% to each other kind touching it.
    sow(s, ['gr', 'rr']);
    let ev = evaluate(s);
    expect(ev.add[at(0, 0)]).toBeCloseTo(2.5);
    expect(ev.add[at(1, 0)]).toBeCloseTo(1);
    // Savoy cozy, Kohlrabi curious, Brussels mini-me, Napa tall.
    const t = bigFarm();
    sow(t, ['sss.gbg', 'sss.ngn', 'sss....', '.......', 'gkr....', 'ns.....']);
    ev = evaluate(t);
    expect(ev.add[at(1, 1)]).toBeCloseTo(1 + 0.5 * 8);
    expect(ev.add[at(5, 0)]).toBeCloseTo(1 + 1 * 3);
    expect(ev.speed[at(5, 0)]).toBeCloseTo(1 + 0.3 * 2);
    expect(ev.add[at(1, 4)]).toBeCloseTo(1 + 0.6 * 4 + 0.5);
  });

  it('tier-2 varieties: kale, cauliflower, romanesco and the golden cabbage', () => {
    const s = bigFarm();
    sow(s, ['KKg', 'ccc', 'cRG', '.ng']);
    const ev = evaluate(s);
    // Kale boosts other kinds only.
    expect(ev.add[at(2, 0)]).toBeCloseTo(1 + 0.6);
    expect(ev.add[at(0, 0)]).toBeCloseTo(1);
    // Cauliflower: +40% per crop touching it, plus the kale above.
    expect(ev.add[at(1, 1)]).toBeCloseTo(1 + 0.4 * 8 + 0.6 * 2);
    // Romanesco: ×1.5 per other kind (cauli, golden, napa, green) and ×2 from the golden one.
    expect(ev.mult[at(1, 2)]).toBeCloseTo(1.5 ** 4 * 2);
    // Golden doesn't boost itself.
    expect(ev.mult[at(2, 2)]).toBeCloseTo(1.5 ** 0);
  });

  it('the Basket harvests by itself; the Seed Drill replants, even offline', () => {
    const s = game();
    buyUpgrade(s, 'basket');
    plant(s, 0, 'green');
    s.games.farm.tiles[0].wet = WET_SEC;
    advance(s, 6);
    expect(s.games.farm.harvests).toBe(1);
    expect(s.games.farm.tiles[0].crop).toBe(null);
    buyUpgrade(s, 'drill');
    buySprinkler(s);
    placeSprinkler(s, at(1, 1));
    plant(s, 0, 'green');
    s.lifetime.cabbage = D(0);
    advance(s, 100, true);
    expect(s.games.farm.tiles[0].crop).toBe('green');
    expect(s.games.farm.harvests).toBe(1 + Math.floor(100 / variety('green').grow));
    expect(s.lifetime.cabbage.gt(0)).toBe(true);
  });

  it('feeding Eli costs more each time and boosts every crop', () => {
    const s = game();
    plant(s, 0, 'green');
    s.games.farm.tiles[0].g = 1;
    const plain = harvest(s, 0, 1)!.amount;
    const c1 = eatCost(s, 1);
    feedEli(s, 10);
    expect(eatCost(s, 1).gt(c1)).toBe(true);
    expect(eliMult(10)).toBeCloseTo(2);
    expect(eliMult(25)).toBeCloseTo(3.5 * 2);
    plant(s, 0, 'green');
    s.games.farm.tiles[0].g = 1;
    expect(harvest(s, 0, 1)!.amount.div(plain).toNumber()).toBeCloseTo(2);
  });

  it('land grows the field; the Empire needs the villa garden', () => {
    const s = game(1);
    for (let i = 0; i < 10; i++) buyLand(s);
    expect(fieldSize(s)).toEqual({ w: 6, h: 6 });
    s.tiers.farm = 2;
    while (buyLand(s));
    expect(fieldSize(s)).toEqual({ w: 8, h: 8 });
    expect(learn(game(1), 'kale')).toBe(false);
  });

  it('villa stage 5 opens the farm and stage 6 its second tier, even for old saves', () => {
    const s = newGame(0);
    for (let i = 0; i < 6; i++) {
      for (const k of Object.keys(HUB_STAGES[i].cost)) (s.currencies as Record<string, ReturnType<typeof D>>)[k] = D('1e300');
      buyStage(s);
    }
    expect(s.unlocked).toContain('farm');
    expect(s.tiers.farm).toBe(2);
    const old = JSON.parse(serialize(newGame(0)));
    old.hubLevel = 5;
    delete old.games.farm;
    const back = deserialize(JSON.stringify(old));
    expect(back.unlocked).toContain('farm');
    expect(back.tiers.farm).toBe(1);
    expect(back.games.farm.tiles).toHaveLength(GRID * GRID);
  });

  it('survives a save round trip', () => {
    const s = game();
    plant(s, 0, 'green');
    s.games.farm.tiles[0].g = 0.5;
    feedEli(s, 3);
    const back = deserialize(serialize(s));
    expect(back.games.farm.tiles[0]).toEqual({ crop: 'green', spr: false, g: 0.5, wet: 0 });
    expect(back.games.farm.eli).toBe(3);
  });
});
