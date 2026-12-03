import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { BASE_SPEED, BURN_SEC, COAST_SEC, COUNTDOWN_SEC, DESCENT_SEC, IDLE_THROTTLE, SAT_BOOST } from '../src/minigames/space/config';
import {
  autoRate,
  buyAutoLaunch,
  buyAutopilot,
  buyBooster,
  buyEngine,
  buyFins,
  buySlot,
  canDeploy,
  deploy,
  flightKm,
  launch,
  milesPerKm,
  satLife,
  satMult,
  tap,
  throttleFloor,
  topSpeed,
} from '../src/minigames/space/logic';

function game(tier = 2): GameState {
  const s = newGame(0);
  s.unlocked.push('space');
  s.tiers.space = tier;
  return s;
}

const rich = (s: GameState) => {
  s.lifetime.miles = D('1e300');
  s.currencies.miles = D('1e300');
};

/** Step through a whole flight in small ticks, tapping `taps` times a second during the burn. */
function fly(s: GameState, taps = 0): void {
  const r = s.games.space;
  if (r.phase === 'pad') tap(s);
  let acc = 0;
  for (let i = 0; i < 400 && r.phase !== 'pad'; i++) {
    if (r.phase === 'countdown' || r.phase === 'burn') {
      acc += taps * 0.05;
      while (acc >= 1) {
        tap(s);
        acc--;
      }
    }
    advance(s, 0.05);
  }
}

describe('space agency', () => {
  it('starts on the pad; a tap launches and the countdown lifts off', () => {
    const s = game();
    const r = s.games.space;
    expect(r.phase).toBe('pad');
    expect(topSpeed(s)).toBeCloseTo(BASE_SPEED);
    expect(tap(s)).toBe('launch');
    expect(r.phase).toBe('countdown');
    advance(s, COUNTDOWN_SEC + 0.01);
    expect(r.phase).toBe('burn');
    expect(r.flights).toBe(1);
  });

  it('a whole flight: burn, coast, parachute home; every km pays and the record sticks', () => {
    const s = game();
    const r = s.games.space;
    fly(s);
    expect(r.phase).toBe('pad');
    // Untouched, it burns at the idle throttle the whole way.
    expect(r.best).toBeCloseTo(flightKm(s, IDLE_THROTTLE), 0);
    expect(s.lifetime.miles.toNumber()).toBeCloseTo(milesPerKm(s).mul(r.best).toNumber(), 0);
  });

  it('tapping fast flies much higher than not tapping', () => {
    const lazy = game();
    fly(lazy, 0);
    const fast = game();
    fly(fast, 8);
    expect(fast.games.space.best).toBeGreaterThan(lazy.games.space.best * 5);
    expect(fast.games.space.best).toBeLessThanOrEqual(flightKm(fast, 1) + 1e-6);
    // Just short of space on the very first flat-out flight.
    expect(fast.games.space.best).toBeGreaterThan(60);
    expect(fast.games.space.best).toBeLessThan(100);
  });

  it('without the crew the pad waits; with it, flights keep going, offline too', () => {
    const s = game();
    fly(s);
    advance(s, 60);
    expect(s.games.space.flights).toBe(1);
    rich(s);
    expect(buyAutoLaunch(s)).toBe(true);
    s.lifetime.miles = D(0);
    for (let i = 0; i < 360; i++) advance(s, 10);
    expect(s.games.space.flights).toBeGreaterThan(150);
    expect(s.lifetime.miles.div(autoRate(s).mul(3600)).toNumber()).toBeCloseTo(1, 1);
    const before = s.games.space.flights;
    advance(s, 600, true);
    expect(s.games.space.flights).toBeGreaterThan(before);
  });

  it('satellites: one per flight, a capped temporary boost', () => {
    const s = game();
    rich(s);
    expect(buySlot(s)).toBe(true);
    launch(s);
    expect(canDeploy(s)).toBe(false); // still on the countdown
    advance(s, COUNTDOWN_SEC + 0.1);
    expect(deploy(s)).toBe(true);
    expect(deploy(s)).toBe(false); // only one aboard
    expect(satMult(s)).toBeCloseTo(1 + SAT_BOOST);
    advance(s, BURN_SEC + COAST_SEC + DESCENT_SEC);
    launch(s);
    advance(s, COUNTDOWN_SEC + 0.1);
    expect(canDeploy(s)).toBe(false); // the only slot is taken
    advance(s, satLife(s));
    expect(satMult(s)).toBe(1);
  });

  it('the autopilot holds the throttle and deploys satellites by itself', () => {
    const s = game(1);
    rich(s);
    buySlot(s);
    buySlot(s);
    buyAutoLaunch(s);
    expect(buyAutopilot(s)).toBe(true);
    expect(throttleFloor(s)).toBeCloseTo(0.3);
    for (let i = 0; i < 100; i++) advance(s, 1);
    expect(s.games.space.sats.length).toBe(2);
    expect(s.games.space.best).toBeCloseTo(flightKm(s, 0.3), -1);
  });

  it('parts make it faster; engines wait for lifetime Moon Miles; Deep Space waits for tier 2', () => {
    const s = game(1);
    s.currencies.miles = D('1e300');
    expect(buyEngine(s)).toBe(false); // not invented yet
    s.lifetime.miles = D('1e300');
    const base = topSpeed(s);
    expect(buyEngine(s)).toBe(true);
    expect(topSpeed(s) / base).toBeCloseTo(100);
    expect(buyFins(s)).toBe(true);
    expect(buyBooster(s)).toBe(true);
    expect(topSpeed(s) / base).toBeCloseTo(100 * 4 * 2);
    for (let i = 0; i < 20; i++) buyEngine(s);
    expect(s.games.space.engine).toBe(5);
    s.tiers.space = 2;
    expect(buyEngine(s)).toBe(true);
  });

  it('villa stage 7 opens the agency and stage 8 Deep Space, even for old saves', () => {
    const s = newGame(0);
    for (let i = 0; i < 8; i++) {
      for (const k of Object.keys(HUB_STAGES[i].cost)) (s.currencies as Record<string, ReturnType<typeof D>>)[k] = D('1e300');
      buyStage(s);
    }
    expect(s.unlocked).toContain('space');
    expect(s.tiers.space).toBe(2);
    const old = JSON.parse(serialize(newGame(0)));
    old.hubLevel = 7;
    delete old.games.space;
    delete old.currencies.miles;
    delete old.lifetime.miles;
    const back = deserialize(JSON.stringify(old));
    expect(back.unlocked).toContain('space');
    expect(back.tiers.space).toBe(1);
    expect(back.games.space.phase).toBe('pad');
    expect(back.currencies.miles.toNumber()).toBe(0);
  });

  it('survives a save round trip mid-flight', () => {
    const s = game();
    launch(s);
    advance(s, COUNTDOWN_SEC + 2);
    const back = deserialize(serialize(s));
    expect(back.games.space).toEqual(s.games.space);
  });
});
