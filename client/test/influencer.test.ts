import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { newGame, type GameState } from '../src/engine/state';
import { CELEBS, FOLLOWER_UNIT, TREND, celebDef } from '../src/minigames/influencer/config';
import {
  bestLineup,
  buySeat,
  collabMult,
  followersRate,
  goLive,
  isSeated,
  levelCost,
  levelUp,
  seat,
  seatBest,
  seatCount,
  sign,
  signCost,
  unseat,
} from '../src/minigames/influencer/logic';

function game(): GameState {
  const s = newGame(0);
  s.unlocked.push('casino', 'battlestation', 'influencer');
  s.tiers.influencer = 2;
  s.lifetime.followers = D('1e300');
  s.currencies.followers = D('1e300');
  return s;
}

describe('influencer hub', () => {
  it('starts with your cousin in a seat and one free seat', () => {
    const s = newGame(0);
    s.unlocked.push('influencer');
    s.tiers.influencer = 1;
    expect(s.games.influencer.seats).toEqual(['avi']);
    expect(seatCount(s)).toBe(2);
    expect(followersRate(s).gt(0)).toBe(true);
  });

  it('has unique celebs, each a bigger deal than the last', () => {
    expect(new Set(CELEBS.map((c) => c.id)).size).toBe(CELEBS.length);
    for (let i = 1; i < CELEBS.length; i++) {
      expect(CELEBS[i].output).toBeGreaterThan(CELEBS[i - 1].output);
      expect(CELEBS[i].fee).toBeGreaterThan(CELEBS[i - 1].fee);
    }
  });

  it('signs into a free seat, then into the roster once seats are full', () => {
    const s = game();
    expect(sign(s, 'gal')).toBe(true);
    expect(isSeated(s, 'gal')).toBe(true);
    expect(sign(s, 'whiskers')).toBe(true);
    expect(isSeated(s, 'whiskers')).toBe(false);
    expect(sign(s, 'gal')).toBe(false); // already signed
    // Swap whiskers in for avi; avi keeps her level on the bench.
    levelUp(s, 'avi', 10);
    expect(seat(s, 'whiskers', 'avi')).toBe(true);
    expect(s.games.influencer.seats).toEqual(['whiskers', 'gal']);
    expect(s.games.influencer.signed.avi).toBe(11);
  });

  it('charges the signing fee and level costs in fixed units', () => {
    const s = game();
    s.currencies.followers = signCost(celebDef('gal'));
    expect(sign(s, 'gal')).toBe(true);
    expect(s.currencies.followers.eq(0)).toBe(true);
    expect(levelCost(s, 'gal', 1).div(FOLLOWER_UNIT).toNumber()).toBeCloseTo(celebDef('gal').levelCost);
  });

  it('pays same-niche collabs and the trend', () => {
    const s = game();
    sign(s, 'gal'); // fitness
    buySeat(s);
    sign(s, 'yael'); // fitness
    expect(collabMult(s, 'gal')).toBeCloseTo(1.25);
    s.games.influencer.trend.niche = 'gaming';
    const before = followersRate(s);
    s.games.influencer.trend.niche = 'fitness';
    expect(followersRate(s).gt(before.mul(2))).toBe(true);
  });

  it('going live multiplies everything for a while, then cools down', () => {
    const s = game();
    const before = followersRate(s);
    expect(goLive(s)).toBe(true);
    expect(followersRate(s).div(before).toNumber()).toBeCloseTo(3);
    expect(goLive(s)).toBe(false);
  });

  it('the best lineup chases the trend', () => {
    const s = game();
    for (const id of ['gal', 'whiskers', 'noobslayer', 'dj', 'noa', 'chef']) sign(s, id);
    // Two seats: the top celebs, unless the trend makes a same-niche pair worth more.
    s.games.influencer.trend = { niche: 'food', t: TREND.duration };
    for (const id of ['avi', 'chef']) levelUp(s, id, 200);
    seatBest(s);
    expect([...s.games.influencer.seats].sort()).toEqual(['avi', 'chef']);
    unseat(s, 'avi');
    expect(bestLineup(s).sort()).toEqual(['avi', 'chef']);
  });
});
