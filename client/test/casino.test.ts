import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { buyStage } from '../src/engine/hub';
import { importMult } from '../src/engine/multipliers';
import { D } from '../src/engine/decimal';
import { baseIncome, deal, handValue, hit, stand, streakMult } from '../src/minigames/casino/logic';

const card = (rank: number, suit = 0) => (rank - 1) * 4 + suit;

function withCasino() {
  const s = newGame(0);
  s.currencies.villa = D(1e6);
  s.currencies.sakura = D(1e6);
  buyStage(s);
  return s;
}

describe('casino', () => {
  it('unlocks with the first villa stage and earns chips passively', () => {
    const s = withCasino();
    expect(s.unlocked).toContain('casino');
    advance(s, 10);
    expect(s.currencies.chips.gt(0)).toBe(true);
  });

  it('scores hands with soft aces', () => {
    expect(handValue([card(1), card(13)]).total).toBe(21);
    expect(handValue([card(1), card(1), card(9)]).total).toBe(21);
    expect(handValue([card(10), card(9), card(5)]).total).toBe(24);
  });

  it('finishing a hand heats the streak, which cools over time', () => {
    const s = withCasino();
    s.currencies.chips = D(1e9);
    expect(deal(s)).toBe(true);
    const h = s.games.casino.hand;
    while (h.phase === 'player') stand(s);
    expect(h.phase).toBe('done');
    expect(s.games.casino.streak).toBeGreaterThan(0);
    const hot = streakMult(s);
    advance(s, 20);
    expect(streakMult(s)).toBeLessThan(hot);
  });

  it('a bust loses the bet', () => {
    const s = withCasino();
    s.currencies.chips = D(1e9);
    deal(s);
    const h = s.games.casino.hand;
    if (h.phase !== 'player') return; // natural blackjack, skip
    const before = s.currencies.chips;
    h.player = [card(10), card(9)];
    hit(s);
    if (handValue(h.player).total > 21) {
      expect(h.result).toBe('bust');
      expect(s.currencies.chips.eq(before)).toBe(true);
    }
  });

  it('otaku and casino boost each other as they grow', () => {
    const s = withCasino();
    expect(importMult(s, 'casino')).toBe(1); // nothing earned yet
    const before = baseIncome(s);
    s.lifetime.chips = D(1e12);
    expect(importMult(s, 'otaku')).toBeGreaterThan(1);
    s.lifetime.sakura = D(1e15);
    expect(baseIncome(s).gt(before)).toBe(true);
  });
});
