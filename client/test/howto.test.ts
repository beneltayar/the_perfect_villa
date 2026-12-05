import { describe, expect, it } from 'vitest';
import { games } from '../src/minigames/games';
import { newGame } from '../src/engine/state';

describe('How To Play', () => {
  // Tal's Sticker Factory has its own tour (stickers/ui/help.ts).
  const tours = games().filter((g) => g.id !== 'stickers');

  it('every game has a tour whose last card points at the tabs', () => {
    for (const g of tours) {
      const cards = g.howTo ?? [];
      expect(cards.length, g.id).toBeGreaterThanOrEqual(3);
      expect(cards[cards.length - 1].at, g.id).toBe('.tabs');
      for (const c of cards) expect(c.text.length, g.id).toBeGreaterThan(20);
    }
  });

  it('cards that wait for a later tier stay hidden in a new game, and every tour still has cards', () => {
    const s = newGame();
    for (const g of tours) expect((g.howTo ?? []).filter((c) => !c.when || c.when(s)).length, g.id).toBeGreaterThanOrEqual(3);
  });
});
