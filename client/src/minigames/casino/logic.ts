import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { earnNow } from '../../engine/tick';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import { BETS, CASINO_UPGRADES, CIGARS, GENS, STREAK, type CasinoUpgId, type CigarId, type GenDef, type GenId } from './config';
import type { HandResult } from './state';

const genDef = (id: GenId): GenDef => GENS.find((g) => g.id === id)!;
const upgDef = (id: CasinoUpgId) => CASINO_UPGRADES.find((u) => u.id === id)!;
const cigarDef = (id: CigarId) => CIGARS.find((c) => c.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.casino ?? 0;

// ---------- income ----------

export const streakMax = (s: GameState): number => STREAK.baseBonus + s.games.casino.upg.comps;
export const streakMult = (s: GameState): number => 1 + streakMax(s) * s.games.casino.streak;

export function cigarMult(s: GameState): number {
  const c = s.games.casino.cigar;
  if (!c.id || c.t <= 0) return 1;
  return cigarDef(c.id).mult + 0.5 * s.games.casino.upg.humidor;
}

export const cigarDuration = (s: GameState, id: CigarId): number =>
  cigarDef(id).durationSec * (1 + 0.25 * s.games.casino.upg.ashtray);

/** Chips/sec from one generator type, before streak and cigar. */
export function genBaseRate(s: GameState, id: GenId, mult = incomeMult(s, 'casino')): Decimal {
  const owned = s.games.casino.gens[id];
  return D(genDef(id).output * owned * milestoneMult(owned) * 1.5 ** s.games.casino.upg.loose).mul(mult);
}

/** Chips/sec from all generators, before streak and cigar. Bets and cigars are priced off this. */
export function baseIncome(s: GameState): Decimal {
  const mult = incomeMult(s, 'casino');
  return GENS.reduce((a, g) => a.add(genBaseRate(s, g.id, mult)), D(0));
}

/** Chips/sec including the active multipliers (streak, cigar). */
export const liveIncome = (s: GameState): Decimal => baseIncome(s).mul(streakMult(s) * cigarMult(s));

// ---------- generators ----------

export function isGenAvailable(s: GameState, id: GenId): boolean {
  const i = GENS.findIndex((g) => g.id === id);
  return i === 0 || s.games.casino.gens[GENS[i - 1].id] > 0;
}

export function affordableGens(s: GameState, id: GenId): number {
  const d = genDef(id);
  return Decimal.affordGeometricSeries(s.currencies.chips, d.baseCost, d.growth, s.games.casino.gens[id]).toNumber();
}

export function buyCount(s: GameState, id: GenId): number {
  const a = s.games.casino.buyAmt;
  return a === 'max' ? Math.max(1, affordableGens(s, id)) : a;
}

export function genCost(s: GameState, id: GenId, n: number): Decimal {
  const d = genDef(id);
  return Decimal.sumGeometricSeries(n, d.baseCost, d.growth, s.games.casino.gens[id]);
}

export function buyGen(s: GameState, id: GenId, n = buyCount(s, id)): boolean {
  if (!isGenAvailable(s, id) || n < 1) return false;
  if (!spend(s, 'chips', genCost(s, id, n))) return false;
  s.games.casino.gens[id] += n;
  return true;
}

// ---------- upgrades ----------

export const upgradeCost = (id: CasinoUpgId, level: number): Decimal => {
  const u = upgDef(id);
  return D(u.base).mul(D(u.growth).pow(level));
};

export function buyUpgrade(s: GameState, id: CasinoUpgId): boolean {
  const u = upgDef(id);
  const level = s.games.casino.upg[id];
  if (level >= u.max || tierOf(s) < u.tier) return false;
  if (!spend(s, 'chips', upgradeCost(id, level))) return false;
  s.games.casino.upg[id] = level + 1;
  return true;
}

// ---------- blackjack ----------

export const cardRank = (c: number): number => Math.floor(c / 4) + 1;
const draw = (): number => Math.floor(Math.random() * 52);

export function handValue(cards: number[]): { total: number; soft: boolean } {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    const r = cardRank(c);
    if (r === 1) {
      aces++;
      total += 11;
    } else total += Math.min(10, r);
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return { total, soft: aces > 0 };
}

const isBlackjack = (cards: number[]) => cards.length === 2 && handValue(cards).total === 21;

export function betAmount(s: GameState): Decimal {
  return Decimal.max(D(10), baseIncome(s).mul(BETS[s.games.casino.betIdx].seconds)).floor();
}

export const canDeal = (s: GameState): boolean =>
  tierOf(s) >= 1 && s.games.casino.hand.phase !== 'player' && s.currencies.chips.gte(betAmount(s));

export function deal(s: GameState): boolean {
  if (!canDeal(s)) return false;
  const bet = betAmount(s);
  spend(s, 'chips', bet);
  const h = s.games.casino.hand;
  h.phase = 'player';
  h.player = [draw(), draw()];
  h.dealer = [draw(), draw()];
  h.bet = bet;
  h.doubled = false;
  h.result = '';
  h.payout = D(0);
  if (isBlackjack(h.player) || isBlackjack(h.dealer)) resolve(s);
  return true;
}

export function hit(s: GameState): void {
  const h = s.games.casino.hand;
  if (h.phase !== 'player') return;
  h.player.push(draw());
  const v = handValue(h.player).total;
  if (v > 21) resolve(s);
  else if (v === 21) stand(s);
}

export function stand(s: GameState): void {
  const h = s.games.casino.hand;
  if (h.phase !== 'player') return;
  while (handValue(h.dealer).total < 17) h.dealer.push(draw());
  resolve(s);
}

export const canDouble = (s: GameState): boolean => {
  const h = s.games.casino.hand;
  return h.phase === 'player' && h.player.length === 2 && s.currencies.chips.gte(h.bet);
};

export function double(s: GameState): void {
  if (!canDouble(s)) return;
  const h = s.games.casino.hand;
  spend(s, 'chips', h.bet);
  h.bet = h.bet.mul(2);
  h.doubled = true;
  h.player.push(draw());
  if (handValue(h.player).total > 21) resolve(s);
  else stand(s);
}

function resolve(s: GameState): void {
  const c = s.games.casino;
  const h = c.hand;
  const p = handValue(h.player).total;
  const d = handValue(h.dealer).total;
  const winBonus = 1 + 0.1 * c.upg.counter;
  let result: HandResult;
  let payout = D(0);
  if (p > 21) result = 'bust';
  else if (isBlackjack(h.player) && !isBlackjack(h.dealer)) {
    result = 'blackjack';
    payout = h.bet.mul(1 + 1.5 * winBonus);
  } else if (isBlackjack(h.dealer) && !isBlackjack(h.player)) result = 'lose';
  else if (d > 21 || p > d) {
    result = 'win';
    payout = h.bet.mul(1 + winBonus);
  } else if (p === d) {
    result = 'push';
    payout = h.bet;
  } else result = 'lose';

  if (payout.gt(0)) {
    // Return the stake; winnings count as income (lifetime + Villa Coins).
    const stake = Decimal.min(payout, h.bet);
    s.currencies.chips = s.currencies.chips.add(stake);
    const profit = payout.sub(stake);
    if (profit.gt(0)) earnNow(s, 'chips', profit);
  }
  h.result = result;
  h.payout = payout;
  h.phase = 'done';
  c.handsPlayed++;
  c.streak = Math.min(1, c.streak + BETS[c.betIdx].heat);
}

// ---------- smoke lounge (tier 2) ----------

export const cigarCost = (s: GameState, id: CigarId): Decimal => baseIncome(s).mul(cigarDef(id).costSec).floor();

export function lightCigar(s: GameState, id: CigarId): boolean {
  if (tierOf(s) < 2) return false;
  const cost = cigarCost(s, id);
  if (cost.gt(0) && !spend(s, 'chips', cost)) return false;
  s.games.casino.cigar = { id, t: cigarDuration(s, id) };
  return true;
}

// ---------- tick ----------

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const c = s.games.casino;
  // Streak cools down; active bonuses only apply while playing (not offline).
  c.streak = Math.max(0, c.streak - STREAK.decayPerSec * 0.85 ** c.upg.charm * dt);
  let mult = 1;
  if (!ctx.offline) {
    mult = streakMult(s) * cigarMult(s);
    if (c.cigar.t > 0) c.cigar.t = Math.max(0, c.cigar.t - dt);
  }
  const income = baseIncome(s).mul(mult * dt);
  if (income.gt(0)) ctx.earn('chips', income);
}

export const casinoModule: MinigameModule = {
  id: 'casino',
  tick,
  // High rollers spend their winnings elsewhere (VISION §6).
  exports: (s) => {
    const m = standardExport(s.lifetime.chips);
    return exportToOthers('casino', m);
  },
};
