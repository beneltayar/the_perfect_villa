import { D, Decimal } from '../../engine/decimal';
import { logEvent, type GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  ARENAS,
  BULK,
  CHANNEL,
  CHANNEL_MULT,
  CHAOS_UNIT,
  CHAOS_GLOBALS,
  CHAOS_UPGRADES,
  FILL_PRESSES,
  FIRE_LEFT,
  FIRE_MULT,
  FIRE_PAD,
  FIRE_PER_PRESS,
  FRIDGE_STEP,
  ITEMS,
  JUICE_DRAIN,
  PCT_START,
  PCT_STEP,
  SERVING,
  TIV,
  WORD,
  WORD_MULT,
  chaosUpgDef,
  type ChaosUpgId,
  type ItemDef,
} from './config';
import type { ChaosState } from './state';

const ch = (s: GameState): ChaosState => s.games.chaos;
const EPS = 1e-9;

export const tierOf = (s: GameState): number => s.tiers.chaos ?? 0;
export const units = (n: number): Decimal => D(CHAOS_UNIT).mul(n);
export const lifetimeUnits = (s: GameState): Decimal => s.lifetime.chaos.div(CHAOS_UNIT);

// ---------- the fridge ----------

const BY_ID = new Map(ITEMS.map((d) => [d.id, d]));
export const itemDef = (id: string): ItemDef | undefined => BY_ID.get(id);

/** What's in the fridge, in the order of the shelves. */
export const ownedIds = (s: GameState): string[] => ITEMS.filter((d) => ch(s).owned[d.id]).map((d) => d.id);
export const allStocked = (s: GameState): boolean => ITEMS.every((d) => ch(s).owned[d.id]);

export interface NextItem {
  def: ItemDef;
  cost: Decimal;
  /** Its villa tier is built. */
  open: boolean;
}

/** The next item to go and find (not the one being looked for right now). */
export function nextItem(s: GameState): NextItem | null {
  const p = ch(s);
  const def = ITEMS.find((d) => !p.owned[d.id] && p.draft !== d.id);
  return def ? { def, cost: units(def.cost), open: tierOf(s) >= def.tier } : null;
}

/** Bulking Season: how fast Idan eats. Everything pays, and runs out, this much faster. */
export const speed = (s: GameState): number => BULK[ch(s).bulk].speed;
/** What a full shelf of an item holds (seconds of eating at the first speed), and how long that lasts him now. */
export const shelfCap = (s: GameState, d: ItemDef): number => d.dur * (1 + FRIDGE_STEP * ch(s).upg.fridge);
export const shelfSec = (s: GameState, d: ItemDef): number => shelfCap(s, d) / speed(s);
/** How full an item's shelf is, 0 to 1, and whether there is nothing left of it. */
export const left = (s: GameState, id: string): number => {
  const d = itemDef(id);
  return d && ch(s).owned[id] ? Math.min(1, Math.max(0, (ch(s).food[id] ?? 0) / shelfCap(s, d))) : 0;
};
export const ranOut = (s: GameState, id: string): boolean => !!ch(s).owned[id] && (ch(s).food[id] ?? 0) <= EPS;
/** Tiv Taam reorders an empty shelf by itself; the delivery takes this long. */
export const autoOrder = (s: GameState): boolean => ch(s).tiv > 0;
export const deliverySec = (s: GameState): number => TIV[ch(s).tiv].sec;

// ---------- the numbers ----------

/** Protein Power: every item's worth, added up. With every shelf stocked, this is what a second of eating pays (times the boosts). */
export const power = (s: GameState): number => ownedIds(s).reduce((a, id) => a + itemDef(id)!.worth, 0);

export const arenaMult = (s: GameState): number => ARENAS[ch(s).arena].mult;
export const channelMult = (s: GameState): number => CHANNEL_MULT ** ch(s).channel;
export const wordMult = (s: GameState): number => WORD_MULT ** ch(s).word;
/** Protein per Serving: +10% a level, doubling at the milestones; and the percentage it's shown as. */
export const servingMult = (level: number): number => (1 + SERVING.per * level) * milestoneMult(level);
export const servingPct = (level: number): number => PCT_START + PCT_STEP * level;
/** Bigger Bites. */
export const biteMult = (s: GameState): number => 1.25 ** ch(s).upg.bites;

/** The Send button is on fire, and what that multiplies every bite by. */
export const fireLive = (s: GameState): boolean => ch(s).fire > 0;
export const fireMult = (s: GameState): number => FIRE_MULT + 0.5 * ch(s).upg.forward;
/** Presses on Send it takes to fill the button from empty. */
export const fillPresses = (s: GameState): number => FILL_PRESSES[Math.min(ch(s).upg.voice, FILL_PRESSES.length - 1)];

/** What a worth of 1 pays for one second's worth of food (at the first speed), without the fire. */
export function biteBase(s: GameState): Decimal {
  return D(biteMult(s) * arenaMult(s) * channelMult(s) * wordMult(s) * servingMult(ch(s).serving)).mul(incomeMult(s, 'chaos'));
}

/** What an item pays a second while there is some of it left (with the fire, if it's on). */
export const itemRate = (s: GameState, d: ItemDef): Decimal => biteBase(s).mul(d.worth * speed(s) * (fireLive(s) ? fireMult(s) : 1));

/** The share of the time a shelf has food on it when only Tiv Taam restocks it. */
export function uptime(s: GameState, d: ItemDef): number {
  if (!autoOrder(s)) return 0;
  const t = shelfSec(s, d);
  return t / (t + deliverySec(s));
}

const owned = (s: GameState): ItemDef[] => ITEMS.filter((d) => ch(s).owned[d.id]);

/** Chaos a second right now; by hand (every shelf reordered at once, the button on fire); and with nobody there (Tiv Taam alone). */
export const rateNow = (s: GameState): Decimal => owned(s).reduce((a, d) => (ranOut(s, d.id) ? a : a.add(itemRate(s, d))), D(0));
export const handRate = (s: GameState): Decimal => biteBase(s).mul(power(s) * speed(s) * fireMult(s));
export const autoRate = (s: GameState): Decimal => biteBase(s).mul(owned(s).reduce((a, d) => a + d.worth * uptime(s, d), 0) * speed(s));

// ---------- finding an item ----------

/** Pay for the next item. It's a draft until it has been found and put in the fridge. One at a time. */
export function findItem(s: GameState): boolean {
  const p = ch(s);
  if (p.draft) return false;
  const next = nextItem(s);
  if (!next || !next.open || !spend(s, 'chaos', next.cost)) return false;
  p.draft = next.def.id;
  return true;
}

/** Found it: the draft goes in the fridge with a full shelf, and Idan starts on it. */
export function stockDraft(s: GameState): boolean {
  const p = ch(s);
  const id = p.draft;
  if (!id) return false;
  p.draft = null;
  if (!itemDef(id)) return false;
  p.owned[id] = 1;
  p.food[id] = shelfCap(s, itemDef(id)!);
  p.wait[id] = 0;
  if (allStocked(s)) logEvent(s, "👾 Idan's fridge is full");
  return true;
}

// ---------- reordering ----------

/** Tap a shelf that ran out: it's full again at once (the courier was already downstairs). Nothing to do while there is food on it. */
export function reorder(s: GameState, id: string): boolean {
  const p = ch(s);
  const d = itemDef(id);
  if (!d || !ranOut(s, id)) return false;
  p.food[id] = shelfCap(s, d);
  p.wait[id] = 0;
  p.orders++;
  return true;
}

// ---------- the Send button ----------

export interface PressResult {
  /** This press set the button on fire. */
  lit: boolean;
}

/**
 * A press on Send. Cold, it adds juice, and a full button catches fire. On fire, it adds a little
 * time to the fire (never more than FIRE_PAD in all): stop pressing and it's out a couple of seconds later.
 * Nothing before the first item is in the fridge: nobody argues on an empty stomach.
 */
export function press(s: GameState): PressResult | null {
  const p = ch(s);
  if (!ownedIds(s).length) return null;
  p.presses++;
  if (p.fire > 0) {
    p.fire = Math.min(FIRE_PAD, p.fire + FIRE_PER_PRESS);
    return { lit: false };
  }
  p.juice = Math.min(1, p.juice + 1 / fillPresses(s));
  if (p.juice < 1 - EPS) return { lit: false };
  p.juice = 1;
  p.fire = FIRE_PAD;
  p.fires++;
  return { lit: true };
}

// ---------- ladders and upgrades ----------

/** The next rung of a ladder: its price, the tier it needs, and the index it moves you to. */
export interface NextRung {
  cost: Decimal;
  tier: number;
  i: number;
}

const rung = (row: { cost: number; tier: number } | undefined, i: number): NextRung | null => (row ? { cost: units(row.cost), tier: row.tier, i } : null);

/** BULK, TIV and ARENAS hold the current pick at index i; CHANNEL[n] and WORD[n] are what level n + 1 buys. */
export const nextBulk = (s: GameState): NextRung | null => rung(BULK[ch(s).bulk + 1], ch(s).bulk + 1);
export const nextTiv = (s: GameState): NextRung | null => rung(TIV[ch(s).tiv + 1], ch(s).tiv + 1);
export const nextArena = (s: GameState): NextRung | null => rung(ARENAS[ch(s).arena + 1], ch(s).arena + 1);
export const nextChannel = (s: GameState): NextRung | null => rung(CHANNEL[ch(s).channel], ch(s).channel + 1);
export const nextWord = (s: GameState): NextRung | null => rung(WORD[ch(s).word], ch(s).word + 1);

function climb(s: GameState, next: NextRung | null, set: (i: number) => void): boolean {
  if (!next || tierOf(s) < next.tier || !spend(s, 'chaos', next.cost)) return false;
  set(next.i);
  return true;
}

export const buyBulk = (s: GameState): boolean => climb(s, nextBulk(s), (i) => (ch(s).bulk = i));
export const buyTiv = (s: GameState): boolean => climb(s, nextTiv(s), (i) => (ch(s).tiv = i));
export const buyArena = (s: GameState): boolean => climb(s, nextArena(s), (i) => (ch(s).arena = i));
export const buyWord = (s: GameState): boolean => climb(s, nextWord(s), (i) => (ch(s).word = i));

export function buyChannel(s: GameState): boolean {
  const ok = climb(s, nextChannel(s), (i) => (ch(s).channel = i));
  if (ok) logEvent(s, '📺 Idan got Eli a Channel 14 subscription');
  return ok;
}

export const upgradeCost = (id: ChaosUpgId, level: number): Decimal => units(chaosUpgDef(id).base).mul(D(chaosUpgDef(id).growth).pow(level));
export const upgradeMax = (id: ChaosUpgId): number => chaosUpgDef(id).max;

export const upgradeShown = (s: GameState, id: ChaosUpgId): boolean => tierOf(s) >= chaosUpgDef(id).tier;

/** A level of an upgrade. Bigger Fridge adds room, not food: only a reorder fills a shelf. */
export function buyUpgrade(s: GameState, id: ChaosUpgId): boolean {
  const level = ch(s).upg[id];
  if (level >= upgradeMax(id) || !upgradeShown(s, id)) return false;
  if (!spend(s, 'chaos', upgradeCost(id, level))) return false;
  ch(s).upg[id] = level + 1;
  return true;
}

/** Things worth a red dot. */
export const canBuy = (s: GameState, cost: Decimal | null | undefined): boolean => !!cost && s.currencies.chaos.gte(cost);
export const upgReady = (s: GameState): boolean =>
  CHAOS_UPGRADES.some((u) => upgradeShown(s, u.id) && ch(s).upg[u.id] < u.max && canBuy(s, upgradeCost(u.id, ch(s).upg[u.id])));

// ---------- protein per serving ----------

/**
 * Everything there is to unlock, bought: the fridge full, every ladder and upgrade on the Upgrades
 * tab at the top, and the factory's Global upgrades maxed. (All of it costs less than the first Serving.)
 */
export const allUnlocked = (s: GameState): boolean =>
  allStocked(s) &&
  !nextBulk(s) &&
  !nextTiv(s) &&
  !nextArena(s) &&
  !nextChannel(s) &&
  !nextWord(s) &&
  CHAOS_UPGRADES.every((u) => ch(s).upg[u.id] >= u.max) &&
  CHAOS_GLOBALS.every((g) => (s.globals[g.id] ?? 0) >= (g.maxLevel ?? Infinity));

/** The endless one: on the Fridge screen, once there is nothing else left to unlock. */
export const servingOpen = (s: GameState): boolean => allUnlocked(s);

export function servingCost(s: GameState, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(SERVING.base), SERVING.growth, ch(s).serving);
}

export function affordableServing(s: GameState): number {
  return Decimal.affordGeometricSeries(s.currencies.chaos, units(SERVING.base), SERVING.growth, ch(s).serving).toNumber();
}

export function servingCount(s: GameState): number {
  const a = ch(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableServing(s)) : a;
}

export function buyServing(s: GameState, n = servingCount(s)): boolean {
  if (n < 1 || !servingOpen(s) || !spend(s, 'chaos', servingCost(s, n))) return false;
  ch(s).serving += n;
  return true;
}

// ---------- tick ----------

/**
 * Idan eats one item for `span` seconds at speed `v`, from a shelf that holds `cap` and whose
 * deliveries take `del` seconds. Exact for any span, in constant time: a delivery on its way lands,
 * he eats what's there, and with Tiv Taam (`auto`) whole empty-and-reorder cycles are counted at
 * once. Returns what he ate, in seconds of eating at the first speed.
 */
function eat(p: ChaosState, id: string, cap: number, v: number, del: number, auto: boolean, span: number): number {
  let x = p.food[id] ?? 0;
  let w = p.wait[id] ?? 0;
  let t = span;
  let eaten = 0;
  if (x <= EPS) {
    x = 0;
    // An empty shelf: Tiv Taam is on its way (a faster order never waits longer than it now takes), or nobody is.
    if (!auto) w = 0;
    else if (w <= 0 || w > del) w = del;
    if (w > 0) {
      if (t < w) {
        p.food[id] = 0;
        p.wait[id] = w - t;
        return 0;
      }
      t -= w;
      x = cap;
    }
  }
  w = 0;
  if (x > 0 && t > 0) {
    const e = Math.min(x, v * t);
    x = x - e <= EPS ? 0 : x - e;
    eaten += e;
    t = Math.max(0, t - e / v);
  }
  if (x === 0 && auto) {
    const cycle = del + cap / v;
    const n = Math.floor(t / cycle);
    eaten += n * cap;
    t -= n * cycle;
    if (t < del) w = del - t;
    else {
      const last = Math.min(cap, v * (t - del));
      eaten += last;
      x = cap - last <= EPS ? 0 : cap - last;
      if (x === 0) w = del;
    }
  }
  p.food[id] = x;
  p.wait[id] = w;
  return eaten;
}

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const p = ch(s);
  // An item that was being looked for and no longer exists: let go of it.
  if (p.draft && !itemDef(p.draft)) p.draft = null;
  const v = speed(s);
  const del = deliverySec(s);
  const auto = autoOrder(s);
  // Split the step where the fire goes out, so a long step is never paid for it throughout.
  const hot = Math.min(dt, p.fire);
  const fm = fireMult(s);
  let paid = 0;
  for (const d of ITEMS) {
    if (!p.owned[d.id]) continue;
    const cap = shelfCap(s, d);
    const a = hot > 0 ? eat(p, d.id, cap, v, del, auto, hot) : 0;
    const b = eat(p, d.id, cap, v, del, auto, dt - hot);
    paid += d.worth * (a * fm + b);
  }
  if (paid > 0) ctx.earn('chaos', biteBase(s).mul(paid));
  if (p.fire > 0) {
    p.fire -= hot;
    if (p.fire <= EPS) {
      p.fire = 0;
      p.juice = FIRE_LEFT;
    }
  }
  // Nobody pressing: the button drains (never while it burns).
  if (p.fire <= 0 && dt > hot) p.juice = Math.max(0, p.juice - JUICE_DRAIN * (dt - hot));
}

/** Export power: every group is livelier, and angrier, with Idan in it. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const chaosModule: MinigameModule = {
  id: 'chaos',
  tick,
  exports: (s) => exportToOthers('chaos', exportMult(s)),
  // Channel 14 Subscription: Eli watches too, and his farm does as well out of it as Idan does.
  deals: (s) => ({ farm: channelMult(s) }),
};
