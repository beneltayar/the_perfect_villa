import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  CELEBS,
  FOLLOWER_UNIT,
  IRIT_UPGRADES,
  LIVE,
  NICHE_IDS,
  SEAT_COSTS,
  START_SEATS,
  SYNERGY,
  TREND,
  celebDef,
  type CelebDef,
  type InflUpgId,
  type NicheId,
} from './config';
import type { InflState } from './state';

const inf = (s: GameState): InflState => s.games.influencer;
const upgDef = (id: InflUpgId) => IRIT_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.influencer ?? 0;

/** A price written in units (see FOLLOWER_UNIT), in Followers. */
export const units = (n: number): Decimal => D(FOLLOWER_UNIT).mul(n);

// ---------- agency (signing celebs) ----------

export const isSigned = (s: GameState, id: string): boolean => (inf(s).signed[id] ?? 0) > 0;
export const levelOf = (s: GameState, id: string): number => inf(s).signed[id] ?? 0;

export function isAvailable(s: GameState, c: CelebDef): boolean {
  return tierOf(s) >= c.tier && s.lifetime.followers.gte(units(c.unlock));
}

/** The next celeb the agency will be able to book (for the teaser). */
export function nextCeleb(s: GameState): CelebDef | null {
  return CELEBS.find((c) => !isAvailable(s, c) && tierOf(s) >= c.tier) ?? null;
}

export const signCost = (c: CelebDef): Decimal => units(c.fee);

export function sign(s: GameState, id: string): boolean {
  const c = celebDef(id);
  if (isSigned(s, id) || !isAvailable(s, c)) return false;
  if (!spend(s, 'followers', signCost(c))) return false;
  inf(s).signed[id] = 1;
  // A free seat? Put them straight to work.
  if (inf(s).seats.length < seatCount(s)) inf(s).seats.push(id);
  return true;
}

// ---------- levels ----------

export function levelCost(s: GameState, id: string, n: number): Decimal {
  const c = celebDef(id);
  return Decimal.sumGeometricSeries(n, units(c.levelCost), c.growth, levelOf(s, id) - 1);
}

export function affordableLevels(s: GameState, id: string): number {
  const c = celebDef(id);
  return Decimal.affordGeometricSeries(s.currencies.followers, units(c.levelCost), c.growth, levelOf(s, id) - 1).toNumber();
}

export function buyCount(s: GameState, id: string): number {
  const a = inf(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableLevels(s, id)) : a;
}

export function levelUp(s: GameState, id: string, n = buyCount(s, id)): boolean {
  if (!isSigned(s, id) || n < 1) return false;
  if (!spend(s, 'followers', levelCost(s, id, n))) return false;
  inf(s).signed[id] += n;
  return true;
}

// ---------- seats ----------

export const seatCount = (s: GameState): number => START_SEATS + inf(s).seatsBought;

/** The next seat for sale at the current tier, or null. */
export function nextSeat(s: GameState): { cost: Decimal; tier: number } | null {
  const next = SEAT_COSTS[inf(s).seatsBought];
  if (!next) return null;
  return { cost: units(next.cost), tier: next.tier };
}

export function buySeat(s: GameState): boolean {
  const next = nextSeat(s);
  if (!next || tierOf(s) < next.tier) return false;
  if (!spend(s, 'followers', next.cost)) return false;
  inf(s).seatsBought++;
  return true;
}

export const isSeated = (s: GameState, id: string): boolean => inf(s).seats.includes(id);

/** Seat a signed celeb: in a free seat, or in place of `replace`. */
export function seat(s: GameState, id: string, replace?: string): boolean {
  const st = inf(s);
  if (!isSigned(s, id) || isSeated(s, id)) return false;
  if (replace !== undefined) {
    const i = st.seats.indexOf(replace);
    if (i < 0) return false;
    st.seats[i] = id;
    return true;
  }
  if (st.seats.length >= seatCount(s)) return false;
  st.seats.push(id);
  return true;
}

export function unseat(s: GameState, id: string): void {
  inf(s).seats = inf(s).seats.filter((x) => x !== id);
}

// ---------- output ----------

export const ringMult = (s: GameState): number => 1.5 ** inf(s).upg.ringlight * 2 ** inf(s).upg.bluecheck;
export const trendMult = (s: GameState): number => TREND.mult + inf(s).upg.hashtags;
export const synergyPer = (s: GameState): number => SYNERGY + 0.1 * inf(s).upg.collab;
export const liveMult = (s: GameState): number => LIVE.mult + inf(s).upg.presence;
export const isLive = (s: GameState): boolean => inf(s).live.t > 0;

/** Same-niche collab bonus for a celeb in `lineup`. */
export function collabMult(s: GameState, id: string, lineup = inf(s).seats): number {
  const niche = celebDef(id).niche;
  const partners = lineup.filter((x) => x !== id && celebDef(x).niche === niche).length;
  return 1 + synergyPer(s) * partners;
}

/** One celeb's output in units/s, before outside boosts. `online` adds the trend. */
function celebUnits(s: GameState, id: string, lineup: string[], online: boolean): number {
  const c = celebDef(id);
  const level = levelOf(s, id);
  const trend = online && c.niche === inf(s).trend.niche ? trendMult(s) : 1;
  return c.output * level * milestoneMult(level) * collabMult(s, id, lineup) * trend;
}

/** Followers/s from one seated celeb (with the trend; without going live). */
export function celebRate(s: GameState, id: string, online = true, mult = incomeMult(s, 'influencer')): Decimal {
  return D(celebUnits(s, id, inf(s).seats, online) * ringMult(s)).mul(mult);
}

/** Followers/s from every seated celeb. */
export function followersRate(s: GameState, online = true): Decimal {
  const live = online && isLive(s) ? liveMult(s) : 1;
  const mult = incomeMult(s, 'influencer');
  return inf(s)
    .seats.reduce((a, id) => a.add(celebRate(s, id, online, mult)), D(0))
    .mul(live);
}

const lineupScore = (s: GameState, lineup: string[]): number =>
  lineup.reduce((a, id) => a + celebUnits(s, id, lineup, true), 0);

/** The highest-earning lineup for the current trend (greedy, then pairwise swaps). */
export function bestLineup(s: GameState): string[] {
  const pool = Object.keys(inf(s).signed).filter((id) => isSigned(s, id));
  const n = Math.min(seatCount(s), pool.length);
  const lineup: string[] = [];
  while (lineup.length < n) {
    let best = '';
    let bestScore = -1;
    for (const id of pool) {
      if (lineup.includes(id)) continue;
      const sc = lineupScore(s, [...lineup, id]);
      if (sc > bestScore) [best, bestScore] = [id, sc];
    }
    lineup.push(best);
  }
  for (let pass = 0; pass < 6; pass++) {
    let improved = false;
    let score = lineupScore(s, lineup);
    for (let i = 0; i < lineup.length; i++) {
      for (const id of pool) {
        if (lineup.includes(id)) continue;
        const trial = [...lineup];
        trial[i] = id;
        const sc = lineupScore(s, trial);
        if (sc > score * 1.000001) {
          lineup[i] = id;
          score = sc;
          improved = true;
        }
      }
    }
    if (!improved) break;
  }
  return lineup;
}

/** Seat the best lineup, keeping celebs who stay in their current seats. */
export function seatBest(s: GameState): boolean {
  const best = bestLineup(s);
  const st = inf(s);
  if (lineupScore(s, best) <= lineupScore(s, st.seats) * 1.000001) return false;
  const keep = st.seats.map((id) => (best.includes(id) ? id : null));
  const incoming = best.filter((id) => !st.seats.includes(id));
  const out: string[] = keep.map((id) => id ?? incoming.shift() ?? '').filter((id) => id);
  st.seats = [...out, ...incoming];
  return true;
}

// ---------- Irit ----------

export const upgradeCost = (id: InflUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export function buyUpgrade(s: GameState, id: InflUpgId): boolean {
  const u = upgDef(id);
  const level = inf(s).upg[id];
  if (level >= u.max || tierOf(s) < u.tier) return false;
  if (!spend(s, 'followers', upgradeCost(id, level))) return false;
  inf(s).upg[id] = level + 1;
  if (id === 'manager') seatBest(s);
  return true;
}

export const canGoLive = (s: GameState): boolean => tierOf(s) >= 1 && inf(s).live.cd <= 0;

export function goLive(s: GameState): boolean {
  if (!canGoLive(s)) return false;
  inf(s).live = { t: LIVE.durationSec, cd: LIVE.cooldownSec };
  return true;
}

function nextTrend(current: NicheId): NicheId {
  const others = NICHE_IDS.filter((n) => n !== current);
  return others[Math.floor(Math.random() * others.length)];
}

// ---------- tick ----------

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const st = inf(s);
  st.trend.t -= dt;
  if (st.trend.t <= 0) {
    st.trend = { niche: nextTrend(st.trend.niche), t: TREND.duration };
    if (st.upg.manager > 0) seatBest(s);
  }
  st.live.cd = Math.max(0, st.live.cd - dt);
  const online = !ctx.offline;
  const income = followersRate(s, online).mul(dt);
  if (online) st.live.t = Math.max(0, st.live.t - dt);
  if (income.gt(0)) ctx.earn('followers', income);
}

/** Export power: shoutouts grow with lifetime Followers. */
export const exportMult = (s: GameState): number => standardExport(s.lifetime.followers.div(FOLLOWER_UNIT));

export const influencerModule: MinigameModule = {
  id: 'influencer',
  tick,
  // One shoutout from Irit and everybody's business booms (VISION §6).
  exports: (s) => exportToOthers('influencer', exportMult(s)),
};
