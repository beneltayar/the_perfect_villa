import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { CLEAN_SEC, DJ_COOLDOWN, PARTY_SEC, PREP_SEC, PROMO_SEC } from '../src/minigames/party/config';
import {
  autoCycleSec,
  autoRate,
  book,
  buyBar,
  buyHall,
  djSet,
  expand,
  guestsOf,
  hireCrew,
  nextStep,
  partyPayout,
  sellTickets,
  setUp,
  stockBar,
} from '../src/minigames/party/logic';

function game(tier = 2): GameState {
  const s = newGame(0);
  s.unlocked.push('party');
  s.tiers.party = tier;
  return s;
}
const rich = (s: GameState) => {
  s.lifetime.vibes = D('1e300');
  s.currencies.vibes = D('1e300');
};

describe('party empire', () => {
  it('a party by hand: book, then tickets, bar and setup in any order; it starts by itself and pays while it runs', () => {
    const s = game();
    const h = s.games.party.halls.living;
    expect(sellTickets(s, 'living')).toBe(false); // not booked yet
    expect(book(s, 'living')).toBe(true);
    expect(stockBar(s, 'living')).toBe(true);
    for (let i = 0; i < 3; i++) setUp(s, 'living');
    for (let i = 0; i < 3; i++) sellTickets(s, 'living');
    expect(h.phase).toBe('booked');
    sellTickets(s, 'living');
    expect(h.phase).toBe('party');
    const pay = partyPayout(s, 'living');
    advance(s, PARTY_SEC);
    expect(h.phase).toBe('cleanup');
    expect(s.lifetime.vibes.div(pay).toNumber()).toBeCloseTo(1, 3);
    advance(s, CLEAN_SEC);
    expect(h.phase).toBe('free');
    expect(s.games.party.parties).toBe(1);
  });

  it('without the crew a hall waits; nextStep walks it through one tap at a time', () => {
    const s = game();
    advance(s, 100);
    expect(s.games.party.halls.living.phase).toBe('free');
    let taps = 0;
    while (nextStep(s, 'living')) taps++;
    expect(taps).toBe(1 + 4 + 1 + 3);
    expect(s.games.party.halls.living.phase).toBe('party');
  });

  it('the full crew runs every hall on its own, offline too, at the advertised rate', () => {
    const s = game();
    rich(s);
    for (const c of ['book', 'promo', 'bar', 'setup'] as const) expect(hireCrew(s, c)).toBe(true);
    expect(buyHall(s)).toBe(true);
    expect(autoCycleSec(s)).toBeCloseTo(Math.max(PROMO_SEC, PREP_SEC) + PARTY_SEC + CLEAN_SEC);
    s.lifetime.vibes = D(0);
    for (let i = 0; i < 3600; i++) advance(s, 1);
    expect(s.lifetime.vibes.div(autoRate(s).mul(3600)).toNumber()).toBeCloseTo(1, 1);
    const before = s.games.party.parties;
    advance(s, 600, true);
    expect(s.games.party.parties).toBeGreaterThan(before);
  });

  it("Ido's DJ set doubles parties for a while, then needs a break", () => {
    const s = game();
    while (nextStep(s, 'living'));
    expect(djSet(s)).toBe(true);
    expect(djSet(s)).toBe(false);
    advance(s, PARTY_SEC);
    expect(s.lifetime.vibes.div(partyPayout(s, 'living')).toNumber()).toBeCloseTo(2, 3);
    advance(s, DJ_COOLDOWN + 30);
    expect(djSet(s)).toBe(true);
  });

  it('halls, expansions and the bar make parties bigger; new halls wait for lifetime Vibes and tier 2', () => {
    const s = game(1);
    s.currencies.vibes = D('1e300');
    expect(buyHall(s)).toBe(false); // the rooftop isn't known yet
    s.lifetime.vibes = D('1e300');
    const base = partyPayout(s, 'living');
    expect(expand(s, 'living', 24)).toBe(true);
    expect(guestsOf(s, 'living')).toBe(10 * 25 * 2);
    expect(buyBar(s)).toBe(true);
    expect(partyPayout(s, 'living').div(base).toNumber()).toBeCloseTo(25 * 2 * 1.5);
    for (let i = 0; i < 20; i++) buyHall(s);
    expect(Object.keys(s.games.party.halls)).toHaveLength(5);
    s.tiers.party = 2;
    expect(buyHall(s)).toBe(true);
  });

  it('villa stage 8 opens the empire and stage 9 the nightlife, even for old saves; it survives a save mid-party', () => {
    const s = newGame(0);
    for (let i = 0; i < 9; i++) {
      for (const k of Object.keys(HUB_STAGES[i].cost)) (s.currencies as Record<string, ReturnType<typeof D>>)[k] = D('1e300');
      buyStage(s);
    }
    expect(s.unlocked).toContain('party');
    expect(s.tiers.party).toBe(2);
    const old = JSON.parse(serialize(newGame(0)));
    old.hubLevel = 8;
    delete old.games.party;
    delete old.currencies.vibes;
    delete old.lifetime.vibes;
    const back = deserialize(JSON.stringify(old));
    expect(back.unlocked).toContain('party');
    expect(back.games.party.halls.living.phase).toBe('free');
    while (nextStep(back, 'living'));
    advance(back, 5);
    expect(deserialize(serialize(back)).games.party).toEqual(back.games.party);
  });
});
