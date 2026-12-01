import { D, Decimal, type DecimalSource } from './decimal';
import type { CurrencyId } from '../content/roster';
import type { GameState } from './state';

export type Cost = Partial<Record<CurrencyId, DecimalSource>>;

const entries = (cost: Cost) => Object.entries(cost) as [CurrencyId, DecimalSource][];

export function canPay(s: GameState, cost: Cost): boolean {
  return entries(cost).every(([c, v]) => s.currencies[c].gte(v));
}

export function pay(s: GameState, cost: Cost): boolean {
  if (!canPay(s, cost)) return false;
  for (const [c, v] of entries(cost)) s.currencies[c] = s.currencies[c].sub(v);
  return true;
}

export function spend(s: GameState, cur: CurrencyId, amount: Decimal): boolean {
  return pay(s, { [cur]: amount });
}

export function gain(s: GameState, cur: CurrencyId, amount: DecimalSource): void {
  const a = D(amount);
  s.currencies[cur] = s.currencies[cur].add(a);
  s.lifetime[cur] = s.lifetime[cur].add(a);
}
