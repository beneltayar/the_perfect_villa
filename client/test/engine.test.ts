import { describe, expect, it } from 'vitest';
import { anyReady, catalogueReady, globalsReady, upgradesReady } from '../src/ui/shopDots';
import { MILES_UNIT } from '../src/minigames/space/config';
import { UPGRADES } from '../src/minigames/otaku/config';
import { newGame, SAVE_VERSION } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { deserialize, serialize } from '../src/engine/save';
import { simulateOffline } from '../src/engine/offline';
import { buffMult, incomeMult, offlineCapSec, offlineEff, villaRateMult } from '../src/engine/multipliers';
import { buyStage } from '../src/engine/hub';
import { D } from '../src/engine/decimal';
import { fmt } from '../src/engine/format';
import { buyShelf, restock, shelfCost } from '../src/minigames/otaku/logic';
import { BOOST_CAP, OFFLINE, SIGNED_IN_PACE } from '../src/content/balance';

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

  it('gives a v1 save that maxed Waifu Motivation (20) its new 21st level, once', () => {
    const s = newGame(0);
    s.v = 1;
    s.globals['otaku.waifu'] = 20;
    const back = deserialize(serialize(s));
    expect(back.globals['otaku.waifu']).toBe(21);
    expect(back.v).toBe(SAVE_VERSION);
    // A current save at 20 has to buy the 21st level.
    back.globals['otaku.waifu'] = 20;
    expect(deserialize(serialize(back)).globals['otaku.waifu']).toBe(20);
    // Below the old cap, nothing is given.
    s.globals['otaku.waifu'] = 19;
    expect(deserialize(serialize(s)).globals['otaku.waifu']).toBe(19);
  });

  it("refunds Yanna's Salt Jar to a v2 save that bought it, and drops it", () => {
    const s = newGame(0);
    s.v = 2;
    (s.games.evileye.helpers as Record<string, boolean>).jar = true;
    s.games.evileye.helpers.kid = true;
    const back = deserialize(serialize(s));
    expect(back.currencies.blessings.eq(1500e88)).toBe(true);
    expect('jar' in back.games.evileye.helpers).toBe(false);
    expect(back.games.evileye.helpers.kid).toBe(true);
    // No jar bought, nothing given; and a v3 save is never refunded again.
    (s.games.evileye.helpers as Record<string, boolean>).jar = false;
    expect(deserialize(serialize(s)).currencies.blessings.eq(0)).toBe(true);
    expect(deserialize(serialize(back)).currencies.blessings.eq(1500e88)).toBe(true);
  });

  it("gives an old save what its built stages unlock now (Irit's hub after stage 3)", () => {
    const s = newGame(0);
    s.hubLevel = 3;
    s.unlocked.push('casino', 'battlestation');
    const back = deserialize(serialize(s));
    expect(back.unlocked).toContain('influencer');
    expect(back.tiers.influencer).toBe(1);
    expect(back.tiers.battlestation).toBe(2);
    expect(back.unlocked).not.toContain('gallery');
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
    expect(fmt(D('1e12'))).toBe('1.00T');
    expect(fmt(D('999.9e12'))).toBe('1.00e');
    expect(fmt(D('1e15'))).toBe('1.00e');
    expect(fmt(D('2.5e18'))).toBe('2.50f');
    expect(fmt(D('1e78'))).toBe('1.00z');
    expect(fmt(D('1e81'))).toBe('1.00A');
    expect(fmt(D('123e156'))).toBe('123Z');
    expect(fmt(D('1e159'))).toBe("1.00a'");
    expect(fmt(D('999.9e156'))).toBe("1.00a'");
    expect(fmt(D('2.5e237'))).toBe("2.50A'");
    expect(fmt(D('1e312'))).toBe("1.00Z'");
    expect(fmt(D('1e315'))).toBe('1.00a"');
    expect(fmt(D('45e468'))).toBe('45.0Z"');
    expect(fmt(D('1e471'))).toBe('1.00e471');
  });
});

describe('social boosts', () => {
  it('add up instead of multiplying, and stop at the cap', () => {
    const s = newGame(0);
    const buff = (id: string, kind: 'friend' | 'group', mult: number) => ({ id, kind, mult, expiresAt: 1e15, label: id });
    s.buffs = [buff('a', 'group', 1.25), buff('b', 'group', 1.25)];
    expect(buffMult(s)).toBeCloseTo(1.5);
    s.buffs.push(buff('hi5', 'friend', 2));
    expect(buffMult(s)).toBe(BOOST_CAP);
    s.buffs = [{ ...buff('old', 'group', 1.25), expiresAt: -1 }];
    expect(buffMult(s)).toBe(1);
  });

  it('multiply Villa Coins only; signing in triples every game', () => {
    const s = newGame(0);
    expect(incomeMult(s, 'otaku')).toBe(1);
    s.cloud.signedIn = true;
    const income = incomeMult(s, 'otaku');
    const villa = villaRateMult(s);
    expect(income).toBe(SIGNED_IN_PACE);
    s.buffs = [{ id: 'hi5', kind: 'friend', mult: 2, expiresAt: 1e15, label: 'hi5' }];
    expect(incomeMult(s, 'otaku')).toBe(income);
    expect(villaRateMult(s)).toBeCloseTo(villa * 2);
  });
});

describe('tab dots', () => {
  it('light up only when a finite upgrade or global is affordable', () => {
    const s = newGame(0);
    expect(upgradesReady(s, 'otaku')).toBe(false);
    expect(globalsReady(s, 'otaku')).toBe(false);
    s.currencies.sakura = D('1e300');
    expect(upgradesReady(s, 'otaku')).toBe(true);
    expect(globalsReady(s, 'otaku')).toBe(true);
    for (const u of UPGRADES) s.games.otaku.upg[u.id] = u.max;
    expect(upgradesReady(s, 'otaku')).toBe(false);
    expect(anyReady(s, 'otaku')).toBe(true);
    s.currencies.sakura = D(0);
    expect(anyReady(s, 'otaku')).toBe(false);
  });

  it('space: Hangar for rocket parts, Control for satellites and automation; fuel never counts', () => {
    const s = newGame(0);
    s.unlocked.push('space');
    s.tiers.space = 1;
    expect(anyReady(s, 'space')).toBe(false);
    s.currencies.miles = D(20 * MILES_UNIT);
    expect(catalogueReady(s, 'space')).toBe(true); // the first booster
    expect(upgradesReady(s, 'space')).toBe(false);
    s.currencies.miles = D(1e7 * MILES_UNIT);
    expect(upgradesReady(s, 'space')).toBe(true); // the payload bay
  });
});
