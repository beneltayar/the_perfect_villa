import type { MinigameId } from '../content/roster';
import { ALL_GLOBALS } from '../content/globals';
import { HUB_STAGES } from '../content/hubStages';
import { FRIEND_BOOST_CAP, OFFLINE, SIGNED_IN_VILLA_MULT } from '../content/balance';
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
  for (const g of ALL_GLOBALS) {
    if (g.effect.kind === 'incomeAll') m *= g.effect.mult ** globalLevel(s, g.id);
  }
  return m;
}

/** Product of permanent boosts other mini games grant to `game`. */
export function importMult(s: GameState, game: MinigameId): number {
  let m = 1;
  for (const mod of getModules()) {
    if (mod.id === game || !s.unlocked.includes(mod.id) || !mod.exports) continue;
    m *= mod.exports(s)[game] ?? 1;
  }
  return m;
}

/** Friend high fives (additive, capped) × group buffs (multiplicative). */
export function buffMult(s: GameState): number {
  let friend = 0;
  let group = 1;
  for (const b of s.buffs) {
    if (b.expiresAt <= s.lastSeen) continue;
    if (b.kind === 'friend') friend += b.mult - 1;
    else group *= b.mult;
  }
  return Math.min(1 + friend, FRIEND_BOOST_CAP) * group;
}

/** Everything that multiplies a mini game's income from outside it. */
export function incomeMult(s: GameState, game: MinigameId): number {
  return hubMult(s) * globalIncomeMult(s) * importMult(s, game) * buffMult(s);
}

/** Set by the sync layer; not saved, so it only applies while signed in on this device. */
let signedIn = false;
export const setSignedIn = (v: boolean): void => {
  signedIn = v;
};
export const signInVillaMult = (): number => (signedIn ? SIGNED_IN_VILLA_MULT : 1);

export function villaRateMult(s: GameState): number {
  let m = signInVillaMult();
  for (const g of ALL_GLOBALS) {
    if (g.effect.kind === 'villaRate') m *= g.effect.mult ** globalLevel(s, g.id);
  }
  return m;
}

export function offlineEff(s: GameState): number {
  let e = OFFLINE.baseEff;
  for (const g of ALL_GLOBALS) {
    if (g.effect.kind === 'offlineEff') e += g.effect.add * globalLevel(s, g.id);
  }
  for (let i = 0; i < s.hubLevel && i < HUB_STAGES.length; i++) e += HUB_STAGES[i].offlineEff ?? 0;
  return Math.min(OFFLINE.maxEff, e);
}

export function offlineCapSec(s: GameState): number {
  let c = OFFLINE.baseCapSec;
  for (const g of ALL_GLOBALS) {
    if (g.effect.kind === 'offlineCap') c += g.effect.addSec * globalLevel(s, g.id);
  }
  for (let i = 0; i < s.hubLevel && i < HUB_STAGES.length; i++) c += HUB_STAGES[i].offlineCapSec ?? 0;
  return Math.min(OFFLINE.maxCapSec, c);
}
