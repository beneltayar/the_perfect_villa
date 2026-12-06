import type { MinigameId } from '../content/roster';
import { allGlobals } from '../content/globals';
import { HUB_STAGES } from '../content/hubStages';
import { BOOST_CAP, SIGNED_IN_PACE, MAX_IMPORT_SOURCES, OFFLINE, SIGNED_IN_VILLA_MULT } from '../content/balance';
import { getModules } from '../minigames/registry';
import type { GameState } from './state';
import { globalLevel } from './globals';

export function hubMult(s: GameState): number {
  let m = 1;
  for (let i = 0; i < s.hubLevel && i < HUB_STAGES.length; i++) m *= HUB_STAGES[i].mult;
  return m;
}

export function globalIncomeMult(s: GameState): number {
  let m = 1;
  for (const g of allGlobals()) {
    if (g.effect.kind === 'incomeAll') m *= g.effect.mult ** globalLevel(s, g.id);
  }
  return m;
}

/** Product of the permanent boosts the strongest MAX_IMPORT_SOURCES other mini games grant to `game`. */
export function importMult(s: GameState, game: MinigameId): number {
  const boosts: number[] = [];
  for (const mod of getModules()) {
    if (mod.id === game || !s.unlocked.includes(mod.id) || !mod.exports) continue;
    boosts.push(mod.exports(s)[game] ?? 1);
  }
  boosts.sort((a, b) => b - a);
  return boosts.slice(0, MAX_IMPORT_SOURCES).reduce((a, b) => a * b, 1);
}

/** Friend high fives and group buffs, on Villa Coins only: their bonuses add up (+50% and +25% make ×1.75), capped. */
export function buffMult(s: GameState): number {
  let add = 0;
  for (const b of s.buffs) if (b.expiresAt > s.lastSeen) add += b.mult - 1;
  return Math.min(1 + add, BOOST_CAP);
}

/** Deals other open games made with this one (MinigameModule.deals), multiplied together. */
export function dealMult(s: GameState, game: MinigameId): number {
  let m = 1;
  for (const mod of getModules()) {
    if (mod.id === game || !s.unlocked.includes(mod.id) || !mod.deals) continue;
    m *= mod.deals(s)[game] ?? 1;
  }
  return m;
}

/** Signed-in players earn ×SIGNED_IN_PACE in every game. */
export const signedInPace = (s: GameState): number => (s.cloud.signedIn ? SIGNED_IN_PACE : 1);

/** Everything that multiplies a mini game's income from outside it. */
export function incomeMult(s: GameState, game: MinigameId): number {
  return signedInPace(s) * hubMult(s) * globalIncomeMult(s) * importMult(s, game) * dealMult(s, game);
}

/** Set by the sync layer; not saved, so it only applies while signed in on this device. */
let signedIn = false;
export const setSignedIn = (v: boolean): void => {
  signedIn = v;
};
export const signInVillaMult = (): number => (signedIn ? SIGNED_IN_VILLA_MULT : 1);

/** Villa Coins earned per unit of income: the sign-in bonus, friend boosts and the villaRate globals. */
export function villaRateMult(s: GameState): number {
  let m = signInVillaMult() * buffMult(s);
  for (const g of allGlobals()) {
    if (g.effect.kind === 'villaRate') m *= g.effect.mult ** globalLevel(s, g.id);
  }
  return m;
}

export function offlineEff(s: GameState): number {
  let e = OFFLINE.baseEff;
  for (const g of allGlobals()) {
    if (g.effect.kind === 'offlineEff') e += g.effect.add * globalLevel(s, g.id);
  }
  for (let i = 0; i < s.hubLevel && i < HUB_STAGES.length; i++) e += HUB_STAGES[i].offlineEff ?? 0;
  return Math.min(OFFLINE.maxEff, e);
}

export function offlineCapSec(s: GameState): number {
  let c = OFFLINE.baseCapSec;
  for (const g of allGlobals()) {
    if (g.effect.kind === 'offlineCap') c += g.effect.addSec * globalLevel(s, g.id);
  }
  for (let i = 0; i < s.hubLevel && i < HUB_STAGES.length; i++) c += HUB_STAGES[i].offlineCapSec ?? 0;
  return Math.min(OFFLINE.maxCapSec, c);
}
