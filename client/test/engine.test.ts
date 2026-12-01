import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { deserialize, serialize } from '../src/engine/save';
import { simulateOffline } from '../src/engine/offline';
import { offlineCapSec, offlineEff } from '../src/engine/multipliers';
import { buyStage } from '../src/engine/hub';
import { D } from '../src/engine/decimal';
import { fmt } from '../src/engine/format';
import { buyShelf, restock, shelfCost } from '../src/minigames/otaku/logic';
import { OFFLINE } from '../src/content/balance';

describe('otaku', () => {
  it('sells only while stocked', () => {
    const s = newGame(0);
    advance(s, 5);
    expect(s.currencies.sakura.toNumber()).toBe(0);
    restock(s, 'manga');
    advance(s, 5);
    expect(s.currencies.sakura.toNumber()).toBeCloseTo(5);
    expect(s.currencies.villa.toNumber()).toBeGreaterThan(0);
  });

  it('buys shelves at geometric cost', () => {
    const s = newGame(0);
    s.currencies.sakura = D(1000);
    const c = shelfCost(s, 'manga', 1);
    expect(buyShelf(s, 'manga', 1)).toBe(true);
    expect(s.games.otaku.shelves.manga.owned).toBe(2);
    expect(s.currencies.sakura.toNumber()).toBeCloseTo(1000 - c.toNumber());
  });
});

describe('save', () => {
  it('round-trips Decimals', () => {
    const s = newGame(0);
    s.currencies.sakura = D('1.5e400');
    const back = deserialize(serialize(s));
    expect(back.currencies.sakura.eq(D('1.5e400'))).toBe(true);
    expect(back.games.otaku.shelves.manga.owned).toBe(1);
  });

  it('fills missing fields from defaults', () => {
    const s = newGame(0) as unknown as Record<string, unknown>;
    delete s.tutorial;
    const back = deserialize(JSON.stringify(s));
    expect(back.tutorial.step).toBe(0);
  });
});

describe('offline', () => {
  it('starts at 1% for 10 minutes', () => {
    const s = newGame(0);
    expect(offlineEff(s)).toBe(OFFLINE.baseEff);
    expect(offlineCapSec(s)).toBe(OFFLINE.baseCapSec);
  });

  it('caps simulated time and applies efficiency', () => {
    const s = newGame(0);
    s.games.otaku.upg.parttimer = 5;
    const rep = simulateOffline(s, 3600);
    expect(rep.simulatedSec).toBe(600);
    expect(rep.gains.sakura!.toNumber()).toBeGreaterThan(0);
    expect(rep.gains.sakura!.toNumber()).toBeLessThan(600 * 0.01 * 1.0001);
  });
});

describe('hub', () => {
  it('multiplies income and unlocks the casino', () => {
    const s = newGame(0);
    s.currencies.villa = D(1e6);
    s.currencies.sakura = D(1e6);
    expect(buyStage(s)).not.toBeNull();
    expect(s.unlocked).toContain('casino');
    expect(s.tiers.otaku).toBe(2);
    expect(buyStage(s)).toBeNull(); // stage 2 needs chips (casino not playable yet)
  });
});

describe('format', () => {
  it('formats', () => {
    expect(fmt(0)).toBe('0');
    expect(fmt(999)).toBe('999');
    expect(fmt(1234)).toBe('1.23K');
    expect(fmt(999_999)).toBe('1.00M');
    expect(fmt(D('1e40'))).toBe('1.00e40');
  });
});
