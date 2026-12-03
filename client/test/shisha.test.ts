import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { BASE_STAY, MATCH_MULT, ORDER_PATIENCE, QUEUE_MAX, QUEUE_PATIENCE, SCHNEIDER_SHARE, VIP_MULT, flavorDef } from '../src/minigames/shisha/config';
import {
  VIP_BASE,
  buyPipe,
  buySeat,
  buyUpgrade,
  buyVip,
  counter,
  customerRate,
  customerUnits,
  puffRate,
  schneiderRate,
  hireWaiter,
  learn,
  menu,
  queue,
  seat,
  seatColor,
  seatIds,
  serve,
  stayTime,
  tipRate,
} from '../src/minigames/shisha/logic';
import type { Customer } from '../src/minigames/shisha/state';

function game(tier = 2): GameState {
  const s = newGame(0);
  s.unlocked.push('casino', 'battlestation', 'influencer', 'gallery', 'farm', 'shisha');
  s.tiers.shisha = tier;
  s.lifetime.puffs = D('1e300');
  s.currencies.puffs = D('1e300');
  return s;
}

/** Put a customer at the door by hand. */
function guest(s: GameState, color: number, flavor = 'apple'): Customer {
  const b = s.games.shisha;
  const c: Customer = { id: b.nextId++, color, flavor, phase: 'queue', t: QUEUE_PATIENCE, seat: -1, match: false, paid: 0 };
  b.customers.push(c);
  return c;
}

describe('shisha bar', () => {
  it('starts with two couches, apple on the menu and nobody hired', () => {
    const s = newGame(0);
    expect(seatIds(s)).toEqual([0, 1]);
    expect(s.games.shisha.learned).toEqual(['apple']);
    expect(s.games.shisha.waiters).toBe(0);
  });

  it('customers show up at the door, and the door only holds so many', () => {
    const s = game();
    advance(s, 2);
    expect(queue(s).length).toBeGreaterThan(0);
    advance(s, 25);
    expect(queue(s).length).toBeLessThanOrEqual(QUEUE_MAX);
  });

  it('seat, serve the right flavour, earn while smoking, then tip and leave', () => {
    const s = game();
    s.currencies.puffs = D(0);
    s.lifetime.puffs = D(0);
    const c = guest(s, seatColor(1));
    expect(seat(s, c.id, 1)).toBe(true);
    expect(c.match).toBe(true);
    expect(serve(s, 1, 'mint')).toBe('wrong');
    expect(serve(s, 1, 'apple')).toBe('served');
    s.games.shisha.arrive = -1e9; // nobody else comes in
    const perSec = customerUnits(s, c);
    expect(perSec).toBeCloseTo(MATCH_MULT);
    advance(s, BASE_STAY / 2);
    expect(c.paid).toBeCloseTo(perSec * (BASE_STAY / 2));
    advance(s, BASE_STAY);
    expect(s.games.shisha.customers).toHaveLength(0);
    expect(s.games.shisha.served).toBe(1);
    // Paid for the whole stay, plus a tip on top.
    expect(s.lifetime.puffs.gt(D(perSec * BASE_STAY))).toBe(true);
  });

  it('their own colour pays double', () => {
    const s = game();
    const a = guest(s, seatColor(0));
    const b = guest(s, seatColor(0));
    seat(s, a.id, 0);
    seat(s, b.id, 1);
    serve(s, 0, 'apple');
    serve(s, 1, 'apple');
    expect(customerUnits(s, a) / customerUnits(s, b)).toBeCloseTo(MATCH_MULT);
  });

  it('every taste on the menu pays like the best one, and Schneider keeps most of it', () => {
    const s = game(1);
    for (const f of ['mint', 'grape']) learn(s, f);
    const a = guest(s, seatColor(0), 'apple');
    const b = guest(s, seatColor(1), 'grape');
    seat(s, a.id, 0);
    seat(s, b.id, 1);
    serve(s, 0, 'apple');
    serve(s, 1, 'grape');
    expect(customerUnits(s, a)).toBeCloseTo(customerUnits(s, b));
    expect(customerUnits(s, a)).toBeCloseTo(flavorDef('grape').value * MATCH_MULT);
    const guestShare = customerRate(s, a).add(customerRate(s, b));
    expect(schneiderRate(s).div(guestShare).toNumber()).toBeGreaterThan(SCHNEIDER_SHARE / (1 - SCHNEIDER_SHARE));
    expect(puffRate(s).toNumber()).toBeCloseTo(schneiderRate(s).add(guestShare).toNumber());
  });

  it('Schneider smokes on his own couch even with an empty bar, offline too', () => {
    const s = game();
    s.games.shisha.arrive = -1e9;
    s.lifetime.puffs = D(0);
    advance(s, 10, true);
    expect(s.games.shisha.customers).toHaveLength(0);
    expect(s.lifetime.puffs.gt(0)).toBe(true);
  });

  it('impatient customers walk out, at the door and on the couch', () => {
    const s = game();
    s.games.shisha.arrive = -1e9;
    const a = guest(s, 0);
    const b = guest(s, 0);
    seat(s, b.id, 0);
    advance(s, ORDER_PATIENCE + 1);
    expect(s.games.shisha.customers.find((c) => c.id === b.id)).toBeUndefined();
    advance(s, QUEUE_PATIENCE);
    expect(s.games.shisha.customers.find((c) => c.id === a.id)).toBeUndefined();
    expect(s.games.shisha.lost).toBe(2);
  });

  it('waiters seat by colour and serve on their own, offline too', () => {
    const s = game();
    hireWaiter(s);
    hireWaiter(s);
    s.lifetime.puffs = D(0);
    for (let i = 0; i < 360; i++) advance(s, 10, true);
    expect(s.games.shisha.served).toBeGreaterThan(50);
    expect(s.lifetime.puffs.gt(0)).toBe(true);
  });

  it('VIPs sit only on VIP couches and pay the most', () => {
    const s = game();
    buyVip(s);
    const v = guest(s, -1);
    expect(seat(s, v.id, 0)).toBe(false);
    expect(seat(s, v.id, VIP_BASE)).toBe(true);
    serve(s, VIP_BASE, 'apple');
    const r = guest(s, seatColor(0));
    expect(seat(s, r.id, VIP_BASE)).toBe(false);
    expect(customerUnits(s, v)).toBeCloseTo(VIP_MULT * MATCH_MULT);
  });

  it('upgrades: stay, tips, pipes, couches, and the menu shows the newest flavours', () => {
    const s = game(1);
    buyUpgrade(s, 'stay');
    buyUpgrade(s, 'tip');
    expect(stayTime(s)).toBeCloseTo(BASE_STAY * 1.2);
    expect(tipRate(s)).toBeCloseTo(0.2);
    expect(buyPipe(s)).toBe(true);
    for (let i = 0; i < 20; i++) buySeat(s);
    expect(seatIds(s)).toHaveLength(12);
    expect(buyVip(s)).toBe(false);
    for (const f of ['mint', 'grape', 'melon']) learn(s, f);
    expect(menu(s).map((f) => f.id)).toEqual(['melon', 'grape', 'mint']);
    expect(learn(s, 'peach')).toBe(false);
  });

  it('the counter keeps a retired flavour while someone still wants it', () => {
    const s = game(1);
    guest(s, 0, 'apple');
    for (const f of ['mint', 'grape', 'melon']) learn(s, f);
    expect(menu(s).map((f) => f.id)).not.toContain('apple');
    expect(counter(s).map((f) => f.id)).toEqual(['melon', 'grape', 'mint', 'apple']);
    s.games.shisha.customers = [];
    expect(counter(s).map((f) => f.id)).toEqual(['melon', 'grape', 'mint']);
  });

  it('villa stage 6 opens the bar and stage 7 VIP Nights, even for old saves', () => {
    const s = newGame(0);
    for (let i = 0; i < 7; i++) {
      for (const k of Object.keys(HUB_STAGES[i].cost)) (s.currencies as Record<string, ReturnType<typeof D>>)[k] = D('1e300');
      buyStage(s);
    }
    expect(s.unlocked).toContain('shisha');
    expect(s.tiers.shisha).toBe(2);
    const old = JSON.parse(serialize(newGame(0)));
    old.hubLevel = 6;
    delete old.games.shisha;
    const back = deserialize(JSON.stringify(old));
    expect(back.unlocked).toContain('shisha');
    expect(back.tiers.shisha).toBe(1);
    expect(back.games.shisha.seats).toBe(2);
  });

  it('survives a save round trip with customers inside', () => {
    const s = game();
    const c = guest(s, seatColor(0));
    seat(s, c.id, 0);
    const back = deserialize(serialize(s));
    expect(back.games.shisha.customers[0]).toEqual(c);
  });
});
