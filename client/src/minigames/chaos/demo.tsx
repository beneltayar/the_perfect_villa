import { D } from '../../engine/decimal';
import { syncUnlocks } from '../../engine/hub';
import { incomeMult } from '../../engine/multipliers';
import { newGame, type GameState } from '../../engine/state';
import { HUB_STAGES } from '../../content/hubStages';
import { tutorialSteps } from '../../content/tutorial';
import { ARENAS, BULK, CHANNEL, CHAOS_GLOBALS, CHAOS_UNIT, CHAOS_UPGRADES, ITEMS, TIV, WORD } from './config';

/**
 * A demo save skips the day and a half of other games, so their boosts to this one are missing and a bite
 * would pay next to nothing against real prices. Every other game gets the same lifetime earnings,
 * sized so the first item pays about one CHAOS_UNIT a second (a thousand in tier 2), as in a real game.
 */
function standInBoosts(s: GameState, target: number): void {
  const others = (Object.keys(s.lifetime) as (keyof GameState['lifetime'])[]).filter((c) => c !== 'villa' && c !== 'chaos');
  let lo = 0;
  let hi = 1000;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    for (const c of others) s.lifetime[c] = D(10).pow(mid);
    if (incomeMult(s, 'chaos') < target) lo = mid;
    else hi = mid;
  }
}

/**
 * Dev-only demo saves (#play-chaos, -fresh, -rich, -t2, -all: everything bought and Protein per Serving open), so Idan's fridge can be tried without
 * playing a day and a half to reach it. main.tsx blocks every save write in this mode, so a real save is never touched.
 */
export function demoState(hash: string): GameState {
  const s = newGame(Date.now());
  s.tutorial.step = 999;
  const all = hash.includes('all');
  const t2 = hash.includes('t2') || hash.includes('rich') || all;
  // Built up to Hang the Hamsa Gate (tier 1), or Install the Protein Fridge too (tier 2).
  s.hubLevel = HUB_STAGES.findIndex((h) => h.id === 'hamsa') + 1 + (t2 ? 1 : 0);
  syncUnlocks(s);
  standInBoosts(s, CHAOS_UNIT * (t2 ? 1000 : 1));
  const p = s.games.chaos;
  if (hash.includes('fresh') || hash.includes('rich')) {
    // A brand-new fridge, with its tutorial.
    s.tutorial.step = tutorialSteps().findIndex((x) => x.id === 'chaos-find');
    if (hash.includes('rich')) {
      s.currencies.chaos = D('1e200');
      s.lifetime.chaos = D('1e200');
    }
    return s;
  }
  // Mid-game: a few items (all but the golden one in -t2), each at a different point of being eaten (one already gone), an arena, and money to spend.
  ITEMS.slice(0, t2 ? 8 : 3).forEach((d, i) => {
    p.owned[d.id] = 1;
    p.food[d.id] = d.dur * [0.9, 0, 0.55, 0.3, 1, 0.7, 0.15, 0.8][i];
  });
  p.bulk = t2 ? 3 : 1;
  p.tiv = t2 ? 2 : 0;
  p.arena = t2 ? 3 : 1;
  p.channel = 1;
  p.upg.bites = 2;
  p.upg.fridge = t2 ? 2 : 0;
  p.juice = 0.7;
  s.currencies.chaos = D(CHAOS_UNIT).mul(t2 ? 1e17 : 1e6);
  s.lifetime.chaos = D(CHAOS_UNIT).mul(t2 ? 1e18 : 1e7);
  if (all) {
    for (const d of ITEMS) {
      p.owned[d.id] = 1;
      p.food[d.id] ??= d.dur;
    }
    p.bulk = BULK.length - 1;
    p.tiv = TIV.length - 1;
    p.arena = ARENAS.length - 1;
    p.channel = CHANNEL.length;
    p.word = WORD.length;
    for (const u of CHAOS_UPGRADES) p.upg[u.id] = u.max;
    for (const g of CHAOS_GLOBALS) s.globals[g.id] = g.maxLevel ?? 0;
    s.currencies.chaos = D(CHAOS_UNIT).mul(1e19);
  }
  return s;
}
