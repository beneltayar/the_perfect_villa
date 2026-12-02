import { HUB_STAGES, type HubStage } from '../content/hubStages';
import { gameOfCurrency, type CurrencyId, type MinigameId } from '../content/roster';
import { getModule } from '../minigames/registry';
import { logEvent, type GameState } from './state';
import { canPay, pay } from './wallet';

export const nextStage = (s: GameState): HubStage | undefined => HUB_STAGES[s.hubLevel];

/** Currencies in the stage cost whose mini game the player can't play yet. */
export function blockedCurrencies(s: GameState, stage: HubStage): CurrencyId[] {
  return (Object.keys(stage.cost) as CurrencyId[]).filter((c) => {
    const g = gameOfCurrency(c);
    return g !== undefined && (!g.playable || !s.unlocked.includes(g.id));
  });
}

export function canBuyStage(s: GameState): boolean {
  const st = nextStage(s);
  return !!st && blockedCurrencies(s, st).length === 0 && canPay(s, st.cost);
}

export function buyStage(s: GameState): HubStage | null {
  const st = nextStage(s);
  if (!st || !canBuyStage(s) || !pay(s, st.cost)) return null;
  s.hubLevel += 1;
  logEvent(s, `Built ${st.icon} ${st.name}`);
  for (const g of st.unlockGames ?? []) {
    if (!s.unlocked.includes(g)) {
      s.unlocked.push(g);
      getModule(g)?.onUnlock?.(s);
    }
    s.tiers[g] = Math.max(s.tiers[g] ?? 0, 1);
  }
  for (const [g, t] of Object.entries(st.unlockTiers ?? {}) as [MinigameId, number][]) {
    s.tiers[g] = Math.max(s.tiers[g] ?? 0, t);
  }
  return st;
}

/** Which stage unlocks a mini game (index), or -1. */
export const stageUnlocking = (id: MinigameId): number => HUB_STAGES.findIndex((st) => st.unlockGames?.includes(id));
