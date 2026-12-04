import { D, Decimal } from './decimal';
import type { CurrencyId } from '../content/roster';
import { offlineCapSec, offlineEff } from './multipliers';
import type { GameState } from './state';
import { advance } from './tick';

export interface OfflineReport {
  awaySec: number;
  simulatedSec: number;
  eff: number;
  gains: Partial<Record<CurrencyId, Decimal>>;
}

const MAX_STEPS = 20000;

/** Simulate `awaySec` of offline time (capped), returning what was earned. */
export function simulateOffline(s: GameState, awaySec: number): OfflineReport {
  s.awaySec += Math.max(0, awaySec);
  const simulatedSec = Math.max(0, Math.min(awaySec, offlineCapSec(s)));
  const eff = offlineEff(s);
  const before = { ...s.lifetime };
  const step = Math.max(1, simulatedSec / MAX_STEPS);
  let left = simulatedSec;
  while (left > 0) {
    const dt = Math.min(step, left);
    advance(s, dt, true);
    left -= dt;
  }
  const gains: OfflineReport['gains'] = {};
  for (const c of Object.keys(before) as CurrencyId[]) {
    const g = s.lifetime[c].sub(before[c]);
    if (g.gt(0)) gains[c] = g;
  }
  return { awaySec, simulatedSec, eff, gains };
}

export const hasGains = (r: OfflineReport): boolean => Object.values(r.gains).some((g) => g && D(g).gt(0));
