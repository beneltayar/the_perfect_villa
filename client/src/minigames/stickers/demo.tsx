import { D } from '../../engine/decimal';
import { syncUnlocks } from '../../engine/hub';
import { newGame, type GameState } from '../../engine/state';
import { HUB_STAGES } from '../../content/hubStages';
import { tutorialSteps } from '../../content/tutorial';
import { CARTOONS, FASHION, OFFICE, SPAM_TAPS, STK_UNIT } from './config';
import { ALL_STICKERS } from './logic';

/**
 * Dev-only demo saves (#play-stickers, -fresh, -rich, -leak, -t2, -done: every sticker and suit), so the factory can be tried without
 * playing 27 hours to reach it. main.tsx blocks every save write in this mode, so a real save is never touched.
 */
export function demoState(hash: string): GameState {
  const s = newGame(Date.now());
  s.tutorial.step = 999;
  // Built up to Build the Vine Pergola (tier 1), or Install the Iron Dome too (-t2).
  s.hubLevel = HUB_STAGES.findIndex((h) => h.id === 'irondome') + (hash.includes('t2') ? 1 : 0);
  syncUnlocks(s);
  const p = s.games.stickers;
  if (hash.includes('fresh') || hash.includes('rich')) {
    // A brand-new factory, with its tutorial.
    s.tutorial.step = tutorialSteps().findIndex((x) => x.id === 'stickers-new');
    if (hash.includes('rich')) {
      // …and money for everything: both tiers, every pack open (the leaked one too), nothing bought yet.
      s.hubLevel = HUB_STAGES.length;
      syncUnlocks(s);
      p.leak = 2;
      s.currencies.sent = D('1e200');
      s.lifetime.sent = D('1e200');
    }
    return s;
  }
  CARTOONS.slice(0, hash.includes('t2') ? 14 : hash.includes('leak') ? 10 : 6).forEach((d) => (p.owned[d.id] = {}));
  p.owned['p1-skuchi'].fx = { w: 7, a: 4, o: 6, s: 3, seed: 42 };
  p.plan = hash.includes('t2') ? 4 : 2;
  p.fashion = hash.includes('t2') ? 4 : hash.includes('leak') ? 3 : 1;
  p.office = 1;
  p.upg.food = 3;
  p.upg.internet = 4;
  p.upg.flex = 1;
  p.upg.determ = hash.includes('t2') ? 2 : 0;
  p.upg.ai = hash.includes('t2') ? 3 : 0;
  p.taps = 120;
  p.meter = SPAM_TAPS - 12;
  if (hash.includes('leak')) p.leak = 1;
  if (hash.includes('done')) {
    // Finished: every sticker made (a few bent in the studio), every suit and office supply bought.
    s.hubLevel = HUB_STAGES.length;
    syncUnlocks(s);
    ALL_STICKERS.forEach((d, i) => (p.owned[d.id] = i % 4 === 1 ? { fx: { w: i % 11, a: 3, o: (i * 3) % 11, s: 2, seed: i } } : {}));
    p.leak = 2;
    p.fashion = FASHION.length - 1;
    p.office = OFFICE.length;
  }
  // Plenty to spend; the lifetime total opens the Spicy pack, and in -leak and -t2 it's past the leak.
  s.currencies.sent = D(1e92);
  s.lifetime.sent = D(STK_UNIT).mul(hash.includes('leak') || hash.includes('t2') ? 1e20 : 1e10);
  return s;
}
