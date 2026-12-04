import { describe, expect, it } from 'vitest';
import { BOOST_COOLDOWN, BOOST_SEC, fireBoost, newBoost, tickBoost } from '../src/engine/boost';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import type { MinigameId } from '../src/content/roster';
import { bitsRate, wifiSurge } from '../src/minigames/battlestation/logic';
import { hang, inspirationRate, openingNight } from '../src/minigames/gallery/logic';
import { cabbageRain, isWet, owned, plant } from '../src/minigames/farm/logic';
import { passLive, puffPuffPass, puffRate } from '../src/minigames/shisha/logic';

function game(id: MinigameId): GameState {
  const s = newGame(0);
  if (!s.unlocked.includes(id)) s.unlocked.push(id);
  s.tiers[id] = Math.max(1, s.tiers[id] ?? 0);
  return s;
}

describe('temporary boosts', () => {
  it('last BOOST_SEC, then cool down before they can fire again', () => {
    const b = newBoost();
    expect(fireBoost(b)).toBe(true);
    expect(fireBoost(b)).toBe(false);
    tickBoost(b, BOOST_SEC);
    expect(b.t).toBe(0);
    expect(fireBoost(b)).toBe(false);
    tickBoost(b, BOOST_COOLDOWN);
    expect(fireBoost(b)).toBe(true);
    expect(b.n).toBe(2);
  });

  it('WiFi Surge doubles Bits for 30s', () => {
    const s = game('battlestation');
    const base = bitsRate(s).toNumber();
    expect(wifiSurge(s)).toBe(true);
    expect(bitsRate(s).toNumber()).toBeCloseTo(base * 2);
    advance(s, BOOST_SEC + 0.1);
    expect(bitsRate(s).toNumber()).toBeCloseTo(base);
  });

  it('Opening Night doubles every painting', () => {
    const s = game('gallery');
    hang(s, 0, 'mochi', 0.8);
    const base = inspirationRate(s).toNumber();
    expect(base).toBeGreaterThan(0);
    openingNight(s);
    expect(inspirationRate(s).toNumber()).toBeCloseTo(base * 2);
  });

  it('Cabbage Rain waters every tile and grows crops twice as fast', () => {
    const watered = game('farm');
    const rained = game('farm');
    for (const s of [watered, rained]) plant(s, owned(s)[0], 'green');
    const i = owned(watered)[0];
    watered.games.farm.tiles[i].wet = 999;
    expect(isWet(rained, i)).toBe(false);
    cabbageRain(rained);
    expect(isWet(rained, i)).toBe(true);
    advance(watered, 1);
    advance(rained, 1);
    expect(rained.games.farm.tiles[i].g).toBeCloseTo(watered.games.farm.tiles[i].g * 2);
  });

  it('Puff Puff Pass doubles puffs and nobody walks out', () => {
    const s = game('shisha');
    const base = puffRate(s).toNumber();
    s.games.shisha.customers.push({ id: 99, color: 0, flavor: 'apple', phase: 'queue', t: 2, seat: -1, match: false, paid: 0 });
    puffPuffPass(s);
    expect(passLive(s)).toBe(true);
    expect(puffRate(s).toNumber()).toBeCloseTo(base * 2);
    advance(s, 10);
    expect(s.games.shisha.lost).toBe(0);
    expect(s.games.shisha.customers.some((c) => c.id === 99)).toBe(true);
  });

  it('old saves get the new boosts, ready to fire', () => {
    const s = newGame(0);
    const raw = JSON.parse(serialize(s));
    delete raw.games.battlestation.surge;
    delete raw.games.gallery.opening;
    delete raw.games.farm.rain;
    delete raw.games.shisha.pass;
    const back = deserialize(JSON.stringify(raw));
    expect(back.games.battlestation.surge).toEqual(newBoost());
    expect(back.games.farm.rain).toEqual(newBoost());
    expect(back.games.shisha.pass).toEqual(newBoost());
    expect(back.games.gallery.opening).toEqual(newBoost());
  });
});
