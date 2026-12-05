import { D, Decimal } from '../../engine/decimal';
import { boostLive, boostMult, fireBoost, tickBoost } from '../../engine/boost';
import { logEvent, type GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { earnNow } from '../../engine/tick';
import { spend } from '../../engine/wallet';
import { exportToOthers, standardExport } from '../../content/balance';
import {
  AI_TAPS,
  CARTOONS,
  CRIT_CHANCE,
  CRIT_EXPECTED,
  CRIT_MULT,
  DETERM_FLOOR,
  FASHION,
  HAND_TAPS_PER_SEC,
  LEAK_AT,
  MSG_AI_LEVEL,
  MSG_SEC,
  MSG_TAPS,
  MSG_TAPS_PER_ADMIN,
  OFFICE,
  OFFICE_MULT,
  PLANS,
  SPAM_COOLDOWN,
  SPAM_DRAIN,
  SPAM_MULT,
  SPAM_SEC,
  SPAM_TAPS,
  STK_UNIT,
  STK_UPGRADES,
  leakDef,
  packDef,
  stkUpgDef,
  type PackId,
  type StickerDef,
  type StkUpgId,
} from './config';
import { LEAKED } from './leaked';
import type { StickerFx, StickersState } from './state';

const stk = (s: GameState): StickersState => s.games.stickers;

export const tierOf = (s: GameState): number => s.tiers.stickers ?? 0;
export const units = (n: number): Decimal => D(STK_UNIT).mul(n);
export const lifetimeUnits = (s: GameState): Decimal => s.lifetime.sent.div(STK_UNIT);

// ---------- the stickers ----------

/** Every sticker that exists: the 20 cartoons, then one leaked slot per file in the manifest. */
export const LEAK_DEFS: StickerDef[] = LEAKED.map((_, i) => leakDef(i));
export const ALL_STICKERS: StickerDef[] = [...CARTOONS, ...LEAK_DEFS];
const BY_ID = new Map(ALL_STICKERS.map((d) => [d.id, d]));
export const stickerDef = (id: string): StickerDef | undefined => BY_ID.get(id);
export const isLeaked = (id: string): boolean => stickerDef(id)?.pack === 'leak';

/** Made stickers in the order they were made. */
export const ownedIds = (s: GameState): string[] => Object.keys(stk(s).owned).filter((id) => BY_ID.has(id));

/** A pack opens once enough stickers were sent (and its villa tier is built); the leaked one opens with the leak. */
export function packOpen(s: GameState, pack: PackId): boolean {
  const p = packDef(pack);
  if (pack === 'leak') return stk(s).leak > 0;
  return tierOf(s) >= p.tier && lifetimeUnits(s).gte(p.at);
}

export interface NextSticker {
  def: StickerDef;
  cost: Decimal;
  /** Its pack is open. */
  open: boolean;
}

function nextOf(s: GameState, defs: StickerDef[]): NextSticker | null {
  const p = stk(s);
  const def = defs.find((d) => !p.owned[d.id] && p.draft !== d.id);
  return def ? { def, cost: units(def.cost), open: packOpen(s, def.pack) } : null;
}

/** What "New sticker" makes next: the cheaper of the next cartoon and the next leaked one, or the cartoon whose pack is still closed. */
export function nextSticker(s: GameState): NextSticker | null {
  const cartoon = nextOf(s, CARTOONS);
  const leak = nextOf(s, LEAK_DEFS);
  const open = [cartoon, leak].filter((n): n is NextSticker => !!n && n.open);
  if (open.length) return open.reduce((a, b) => (b.cost.lt(a.cost) ? b : a));
  return cartoon;
}

// ---------- the numbers ----------

/** Sticker Power: every sticker's worth, added up. Every send pays this (times the boosts). */
export const power = (s: GameState): number => ownedIds(s).reduce((a, id) => a + stickerDef(id)!.worth, 0);

export const fashionMult = (s: GameState): number => FASHION[stk(s).fashion].mult;
export const officeMult = (s: GameState): number => OFFICE_MULT ** stk(s).office;
export const antennaMult = (s: GameState): number => 1.5 ** stk(s).upg.antenna;
export const spamLive = (s: GameState): boolean => boostLive(stk(s).spam);
export const spamMult = (s: GameState): number => SPAM_MULT + 0.5 * stk(s).upg.broadcast;
export const spamSec = (s: GameState): number => SPAM_SEC + 10 * stk(s).upg.admin;

/** What one sticker send earns. */
export function sendValue(s: GameState): Decimal {
  const p = stk(s);
  return D(power(s) * fashionMult(s) * officeMult(s) * antennaMult(s) * boostMult(p.spam, spamMult(s))).mul(incomeMult(s, 'stickers'));
}

/** Iron Dome Food and Overflexibility: what a tap is worth in sends. */
export const tapMult = (s: GameState): number => 1.25 ** stk(s).upg.food * (1 + stk(s).upg.flex);
export const tapValue = (s: GameState): Decimal => sendValue(s).mul(tapMult(s));

/** The Sticker Bot's sends per second. */
export const botRate = (s: GameState): number => PLANS[stk(s).plan].rate * 1.25 ** stk(s).upg.internet;
export const autoRate = (s: GameState): Decimal => sendValue(s).mul(botRate(s));
/** AI (Artificial Indian): the taps a second he makes for you, and what they earn (with the average "Forwarded many times"). */
export const aiTaps = (s: GameState): number => AI_TAPS[Math.min(stk(s).upg.ai, AI_TAPS.length - 1)];
export const aiRate = (s: GameState): Decimal => tapValue(s).mul(aiTaps(s) * CRIT_EXPECTED);
/** Tapping about 3 times a second, with the average "Forwarded many times". */
export const handRate = (s: GameState): Decimal => tapValue(s).mul(HAND_TAPS_PER_SEC * CRIT_EXPECTED);
export const fullRate = (s: GameState): Decimal => handRate(s).add(autoRate(s)).add(aiRate(s));

// ---------- making a sticker ----------

/** Pay for the next sticker. It waits as a draft until it's sent to the group. One at a time. */
export function createSticker(s: GameState): boolean {
  const p = stk(s);
  if (p.draft) return false;
  const next = nextSticker(s);
  if (!next || !next.open || !spend(s, 'sent', next.cost)) return false;
  p.draft = next.def.id;
  return true;
}

const slider = (x: number, hi = 10, lo = 0): number => Math.max(lo, Math.min(hi, Math.round(Number.isFinite(x) ? x : 0)));

/**
 * Save the draft to the pack: from now on every tap can send it. `fx` are the sliders it was made
 * with, a toy that never changes earnings. A cartoon's four go from 0 to 10; a leaked photo's
 * first three bend it either way (-10 to 10: fisheye, skew, blender) and its last is 0 to 10.
 */
export function sendDraft(s: GameState, fx?: StickerFx): boolean {
  const p = stk(s);
  const id = p.draft;
  if (!id) return false;
  p.draft = null;
  if (!stickerDef(id)) return false;
  const lo = isLeaked(id) ? -10 : 0;
  const set = fx && { w: slider(fx.w, 10, lo), a: slider(fx.a, 10, lo), o: slider(fx.o, 10, lo), s: slider(fx.s), seed: slider(fx.seed, 9999) };
  p.owned[id] = set && (set.w || set.a || set.o || set.s) ? { fx: set } : {};
  return true;
}

// ---------- sending ----------

/** Dice for "Forwarded many times" (the sim passes its own rolls so it never shifts the seeded dice). */
let rng: () => number = () => Math.random();
export const setRng = (fn: () => number): void => {
  rng = fn;
};

/** The sticker the next tap sends: a different one every press, round the whole collection. */
export function nextSendId(s: GameState): string | null {
  const ids = ownedIds(s);
  return ids.length ? ids[stk(s).taps % ids.length] : null;
}

/** The stickers that ride along with a two-handed tap (Overflexibility). */
function flexRiders(s: GameState): string[] {
  const ids = ownedIds(s);
  return Array.from({ length: stk(s).upg.flex }, (_, k) => ids[(stk(s).taps + 1 + k) % ids.length]);
}

export interface SendResult {
  id: string;
  crit: boolean;
  earned: Decimal;
  flexIds: string[];
}

/** Tap to send a sticker. Whichever goes out, it pays your Sticker Power, and fills the spam meter. */
export function tap(s: GameState, roll = rng()): SendResult | null {
  const p = stk(s);
  const id = nextSendId(s);
  if (!id) return null;
  const crit = roll < CRIT_CHANCE;
  const earned = tapValue(s).mul(crit ? CRIT_MULT : 1);
  earnNow(s, 'sent', earned);
  const flexIds = flexRiders(s);
  p.taps++;
  p.sent += 1 + flexIds.length;
  if (crit) p.crits++;
  if (p.spam.cd <= 0) p.meter = Math.min(SPAM_TAPS, p.meter + 1);
  return { id, crit, earned, flexIds };
}

/** Determination: the spam meter never drains below this. */
export const meterFloor = (s: GameState): number => SPAM_TAPS * DETERM_FLOOR * stk(s).upg.determ;

/** The meter is full and the last session's break is over. */
export const spamReady = (s: GameState): boolean => stk(s).meter >= SPAM_TAPS && stk(s).spam.cd <= 0;

/** Spam Session: the meter is spent, and every send pays double for a while. */
export function spamSession(s: GameState): boolean {
  const p = stk(s);
  if (!spamReady(s) || !fireBoost(p.spam, spamSec(s), SPAM_COOLDOWN)) return false;
  p.meter = meterFloor(s);
  return true;
}

// ---------- Tal's message ----------

/** What one message is worth, in taps (Group Admin adds to it), and in Stickers Sent (with the average "Forwarded many times"). */
export const msgTaps = (s: GameState): number => MSG_TAPS + MSG_TAPS_PER_ADMIN * stk(s).upg.admin;
export const msgValue = (s: GameState): Decimal => tapValue(s).mul(msgTaps(s) * CRIT_EXPECTED);
/** The message box is full (it only fills once there's a sticker to talk about). */
export const msgReady = (s: GameState): boolean => stk(s).msg >= MSG_SEC && ownedIds(s).length > 0;
/** The AI is good enough to send Tal's messages himself. */
export const msgAuto = (s: GameState): boolean => stk(s).upg.ai >= MSG_AI_LEVEL;

/** Press the full message box: Tal sends the group a message, worth a pile of taps at once. Returns what it paid. */
export function sendMessage(s: GameState): Decimal | null {
  const p = stk(s);
  if (!msgReady(s)) return null;
  const earned = msgValue(s);
  earnNow(s, 'sent', earned);
  p.msg = 0;
  p.msgs++;
  return earned;
}

// ---------- ladders and upgrades ----------

/** The next rung of a ladder: its price, the tier it needs, and the index it moves you to. */
export interface NextRung {
  cost: Decimal;
  tier: number;
  i: number;
}

const rung = (row: { cost: number; tier: number } | undefined, i: number): NextRung | null => (row ? { cost: units(row.cost), tier: row.tier, i } : null);

/** PLANS and FASHION hold the current pick at index i; OFFICE[n] is what level n + 1 buys. */
export const nextPlan = (s: GameState): NextRung | null => rung(PLANS[stk(s).plan + 1], stk(s).plan + 1);
export const nextFashion = (s: GameState): NextRung | null => rung(FASHION[stk(s).fashion + 1], stk(s).fashion + 1);
export const nextOffice = (s: GameState): NextRung | null => rung(OFFICE[stk(s).office], stk(s).office + 1);

function climb(s: GameState, next: NextRung | null, set: (i: number) => void): boolean {
  if (!next || tierOf(s) < next.tier || !spend(s, 'sent', next.cost)) return false;
  set(next.i);
  return true;
}

export const buyPlan = (s: GameState): boolean => climb(s, nextPlan(s), (i) => (stk(s).plan = i));

/** A bolder suit: Tal puts it on and keeps it on. */
export const buyFashion = (s: GameState): boolean => climb(s, nextFashion(s), (i) => (stk(s).fashion = i));

export function buyOffice(s: GameState): boolean {
  const ok = climb(s, nextOffice(s), (i) => (stk(s).office = i));
  if (ok) logEvent(s, `📎 Tal bought Daniella Corp ${OFFICE[stk(s).office - 1].name}`);
  return ok;
}

export const upgradeCost = (id: StkUpgId, level: number): Decimal => units(stkUpgDef(id).base).mul(D(stkUpgDef(id).growth).pow(level));

/** Highest level open right now (Faster Internet's last two levels need tier 2). */
export function upgradeMax(s: GameState, id: StkUpgId): number {
  const u = stkUpgDef(id);
  return u.maxT1 !== undefined && tierOf(s) < 2 ? u.maxT1 : u.max;
}

export function upgradeShown(s: GameState, id: StkUpgId): boolean {
  if (tierOf(s) < stkUpgDef(id).tier) return false;
  if (id === 'internet') return stk(s).plan > 0;
  return true;
}

export function buyUpgrade(s: GameState, id: StkUpgId): boolean {
  const level = stk(s).upg[id];
  if (level >= upgradeMax(s, id) || !upgradeShown(s, id)) return false;
  if (!spend(s, 'sent', upgradeCost(id, level))) return false;
  stk(s).upg[id] = level + 1;
  return true;
}

/** Things worth a red dot. */
export const canBuy = (s: GameState, cost: Decimal | null | undefined): boolean => !!cost && s.currencies.sent.gte(cost);
export const upgReady = (s: GameState): boolean =>
  STK_UPGRADES.some((u) => upgradeShown(s, u.id) && stk(s).upg[u.id] < upgradeMax(s, u.id) && canBuy(s, upgradeCost(u.id, stk(s).upg[u.id])));

// ---------- the leak ----------

/** The chat has shown the news. */
export function ackLeak(s: GameState): boolean {
  if (stk(s).leak !== 1) return false;
  stk(s).leak = 2;
  return true;
}

// ---------- tick ----------

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const p = stk(s);
  // A sticker that was being made and no longer exists (a leaked file was taken out): let go of it.
  if (p.draft && !stickerDef(p.draft)) p.draft = null;
  const rate = botRate(s);
  if (rate > 0 && ownedIds(s).length) {
    ctx.earn('sent', sendValue(s).mul(rate * dt));
    p.sent += rate * dt;
  }
  if (p.leak === 0 && tierOf(s) >= 1 && lifetimeUnits(s).gte(LEAK_AT)) {
    p.leak = 1;
    logEvent(s, "📰 Tal's sticker packs leaked");
  }
  // The AI taps like you do: every tap pays a tap and fills the spam meter (not during a session's break).
  const taps = ownedIds(s).length ? aiTaps(s) * dt : 0;
  if (taps > 0) {
    ctx.earn('sent', tapValue(s).mul(taps * CRIT_EXPECTED));
    p.sent += taps * (1 + p.upg.flex);
  }
  // Tal's message fills up by itself. Nobody pressed it and the AI can: he sends it (every one that came due, after a long time away).
  if (ownedIds(s).length) {
    p.msg += dt;
    const due = Math.floor(p.msg / MSG_SEC);
    if (due > 0 && msgAuto(s)) {
      ctx.earn('sent', msgValue(s).mul(due));
      p.msg -= due * MSG_SEC;
      p.msgs += due;
    } else p.msg = Math.min(MSG_SEC, p.msg);
  }
  const resting = p.spam.cd > 0;
  tickBoost(p.spam, dt);
  // Nobody tapping, or too slowly: the meter drains (a full one waits for the button).
  if (p.meter < SPAM_TAPS) p.meter = Math.max(meterFloor(s), Math.min(SPAM_TAPS, p.meter + (resting ? 0 : taps) - SPAM_DRAIN * dt));
}

/** Export power: everyone's group chat is livelier with Tal in it. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const stickersModule: MinigameModule = {
  id: 'stickers',
  tick,
  exports: (s) => exportToOthers('stickers', exportMult(s)),
  // Office supplies for Daniella Corp: Tal's legal fees pay Daniella's firm as much as they cover him.
  deals: (s) => ({ law: officeMult(s) }),
};
