import { VILLA_RATE } from '../content/balance';
import type { CurrencyId } from '../content/roster';
import { getModules } from '../minigames/registry';
import type { Decimal } from './decimal';
import { offlineEff, villaRateMult } from './multipliers';
import type { GameState } from './state';
import type { TickCtx } from './types';
import { gain } from './wallet';

/** Advance the simulation by dt seconds. Offline ticks run passive production only, at offline efficiency. */
export function advance(s: GameState, dt: number, offline = false): void {
  const eff = offline ? offlineEff(s) : 1;
  const villaRate = VILLA_RATE * villaRateMult(s);
  const ctx: TickCtx = {
    offline,
    earn(cur: CurrencyId, amount: Decimal) {
      const a = amount.mul(eff);
      gain(s, cur, a);
      gain(s, 'villa', a.mul(villaRate));
    },
  };
  for (const mod of getModules()) {
    if (s.unlocked.includes(mod.id)) mod.tick(s, ctx, dt);
  }
  if (!offline) s.playTimeSec += dt;
}
