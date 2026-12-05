import { D } from '../../engine/decimal';
import { syncUnlocks } from '../../engine/hub';
import { newGame, type GameState } from '../../engine/state';
import { HUB_STAGES } from '../../content/hubStages';
import { tutorialSteps } from '../../content/tutorial';
import { BLESS_UNIT } from './config';
import { newService } from './state';

/**
 * Dev-only demo saves (#play-evileye, -fresh, -rich, -t2), so Yanna's kitchen can be tried without
 * playing 43 hours to reach it. main.tsx blocks every save write in this mode, so a real save is never touched.
 */
export function demoState(hash: string): GameState {
  const s = newGame(Date.now());
  s.tutorial.step = 999;
  const t2 = hash.includes('t2') || hash.includes('rich');
  // Built up to Install the Iron Dome (tier 1), or Hang the Hamsa Gate too (tier 2).
  s.hubLevel = HUB_STAGES.findIndex((h) => h.id === 'irondome') + 1 + (t2 ? 1 : 0);
  syncUnlocks(s);
  const p = s.games.evileye;
  if (hash.includes('fresh') || hash.includes('rich')) {
    // A brand-new kitchen, with its tutorial.
    s.tutorial.step = tutorialSteps().findIndex((x) => x.id === 'evileye-read');
    if (hash.includes('rich')) {
      s.currencies.blessings = D('1e200');
      s.lifetime.blessings = D('1e200');
    }
    return s;
  }
  // Mid-game: a few services (a spirit one in -t2), a reader, and money to spend.
  for (const id of t2 ? ['baby', 'bride', 'shop', 'car', 'curse', 'house', 'spirit', 'dybbuk'] : ['baby', 'bride']) p.services[id] = newService(true);
  p.services.eye.level = 25;
  p.service = t2 ? 'dybbuk' : 'bride';
  p.readers.ruti = true;
  p.salt = 1;
  p.upg.nazar = 2;
  p.shapes = { fish: 10, eye: 6 };
  s.currencies.blessings = D(BLESS_UNIT).mul(1e9);
  s.lifetime.blessings = D(BLESS_UNIT).mul(1e10);
  return s;
}
