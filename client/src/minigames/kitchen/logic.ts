import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { earnNow } from '../../engine/tick';
import { spend } from '../../engine/wallet';
import { boostLive, fireBoost, tickBoost } from '../../engine/boost';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  BEAT_WINDOW,
  BOOK_BONUS,
  CLEAN_DEG,
  COOKWARE,
  COOK_SEC,
  CORE_BAND,
  CORE_RATE,
  FILL_BAND,
  FILL_RATE,
  FLIP_BONUS,
  FLIP_TILT_DEG,
  GRADES,
  GRADE_WORTH,
  GRANDKIDS_CLEAN,
  GRANDMAS,
  HELPERS,
  KITCHEN_UPGRADES,
  POT_GROWTH,
  POT_SIZE,
  RECIPES,
  ROLLS_UNIT,
  ROLL_TURNS,
  STREAK_BONUS,
  STREAK_EVERY,
  TASTE_NEED,
  TASTE_SEC,
  TORN_BURST,
  TORN_CHANCE,
  grandmaDef,
  recipeDef,
  type Grade,
  type GrandmaId,
  type HelperId,
  type KitchenUpgId,
  type RecipeDef,
} from './config';
import { emptyLoad, newBoard, newPot, type KitchenState, type Pot, type PotLoad } from './state';

const kt = (s: GameState): KitchenState => s.games.kitchen;
const upgDef = (id: KitchenUpgId) => KITCHEN_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.kitchen ?? 0;
export const units = (n: number): Decimal => D(ROLLS_UNIT).mul(n);
const lifetimeUnits = (s: GameState): Decimal => s.lifetime.rolls.div(ROLLS_UNIT);

/** Dice for torn leaves and the grandkids' flips (tests swap it for something predictable). */
let rng: () => number = () => Math.random();
export const setRng = (fn: () => number): void => {
  rng = fn;
};

// ---------- events (for sounds and banners) ----------

export type KitchenEvent =
  | { kind: 'roll'; grade: Grade; kapara: boolean; page: string | null; tasting: boolean }
  | { kind: 'cooked'; recipe: string }
  | { kind: 'served'; recipe: string; pay: Decimal; clean: boolean; byHand: boolean }
  | { kind: 'tasted'; recipe: string }
  | { kind: 'tasteFailed'; recipe: string };
const listeners = new Set<(e: KitchenEvent) => void>();
export function onKitchen(fn: (e: KitchenEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit(e: KitchenEvent): void {
  for (const fn of listeners) {
    try {
      fn(e);
    } catch {
      /* a sound must never burn the pot */
    }
  }
}

// ---------- the numbers ----------

/** Recipes bought (tasted or not), in menu order. */
export const bought = (s: GameState): RecipeDef[] => RECIPES.filter((r) => kt(s).pots[r.id]);
/** Recipes open for cooking. */
export const open = (s: GameState): RecipeDef[] => bought(s).filter((r) => kt(s).pots[r.id].tasted);
export const cookwareOf = (s: GameState) => COOKWARE[kt(s).cookware];
export const hiredGrandmas = (s: GameState) => GRANDMAS.filter((g) => kt(s).grandmas[g.id]);

/** Savta's Recipe Book: a page per recipe rolled perfectly, a secret per grandma. */
export const bookPages = (s: GameState): number => RECIPES.filter((r) => kt(s).book[r.id]).length;
export const bookMult = (s: GameState): number => 1 + BOOK_BONUS * (bookPages(s) + hiredGrandmas(s).length);

const upgMult = (s: GameState): number => {
  const u = kt(s).upg;
  return 1.25 ** u.mint * 1.25 ** u.lemon * 1.5 ** u.vineyard;
};

/** Rolls per worth point in this recipe's pot, before the flip and Friday Rush. */
export function potValue(s: GameState, id: string): Decimal {
  const lv = kt(s).pots[id]?.level ?? 0;
  return D(recipeDef(id).value * lv * milestoneMult(lv) * cookwareOf(s).mult * upgMult(s) * bookMult(s)).mul(incomeMult(s, 'kitchen'));
}

export const cookSec = (s: GameState): number => COOK_SEC * 0.9 ** kt(s).upg.pressure;
export const fillRate = (s: GameState): number => FILL_RATE * 0.88 ** kt(s).upg.spoon;
export const coreRate = (s: GameState): number => CORE_RATE * 0.88 ** kt(s).upg.spoon;
/** The beat window, as a share of one ring cycle. */
export const beatWindow = (s: GameState): number => BEAT_WINDOW * (1 + 0.15 * kt(s).upg.brine);
/** Where in its cycle (0..1) the closing ring meets the target circle. */
export const BEAT_AT = 0.75;
export const isOnBeat = (s: GameState, phase: number): boolean => Math.abs(phase - BEAT_AT) <= beatWindow(s) / 2;
export const isLevel = (deg: number): boolean => Math.abs(deg) <= CLEAN_DEG;
export const flipMult = (s: GameState): number => 1 + FLIP_BONUS + 0.25 * kt(s).upg.platter;

export const rushLive = (s: GameState): boolean => boostLive(kt(s).rush);
export const RUSH_MULT = 2;

/** Grade after Grandma's Council (Savta Shoshana): one better. */
const council = (s: GameState, g: Grade): Grade => (kt(s).grandmas.shoshana && g !== 'perfect' ? GRADES[GRADES.indexOf(g) - 1] : g);
export const grandmaGrade = (s: GameState, id: GrandmaId): Grade => council(s, grandmaDef(id).grade);
/** Rolls per second from one grandma (Tea & Gossip and Friday Rush speed her up). */
export const grandmaSpeed = (s: GameState): number => 1.1 ** kt(s).upg.gossip * (rushLive(s) ? 2 : 1);

/** Rolls/s and worth/s the hired grandmas put into this recipe's pot. */
export function grandmaFlow(s: GameState, recipe: string): { rolls: number; worth: number } {
  let rolls = 0;
  let worth = 0;
  for (const g of hiredGrandmas(s)) {
    const r = grandmaSpeed(s) / g.every;
    rolls += r;
    worth += r * GRADE_WORTH[grandmaGrade(s, g.id)] * (g.id === 'naima' && recipe === 'sweet' ? 2 : 1);
  }
  return { rolls, worth };
}

export const fullKitchen = (s: GameState): boolean => hiredGrandmas(s).length > 0 && HELPERS.every((h) => kt(s).helpers[h.id]);

/** Rolls/s from every pot with the grandmas, the Stove Timer and the Grandkids doing it all (0 until then). */
export function autoRate(s: GameState): Decimal {
  if (!fullKitchen(s)) return D(0);
  const flip = 1 + (flipMult(s) - 1) * GRANDKIDS_CLEAN;
  return open(s).reduce((a, r) => a.add(potValue(s, r.id).mul(grandmaFlow(s, r.id).worth)), D(0)).mul(flip);
}

/** A skilled hand: about a roll every 3.5s, mostly Perfect, flipped clean. */
export const HAND_WORTH_PER_SEC = 0.5;
/** Rolls/s rolling the board recipe yourself (with clean flips), on top of the kitchen's own. */
export function handRate(s: GameState): Decimal {
  const p = kt(s);
  if (!p.pots[p.recipe]?.tasted) return autoRate(s);
  return autoRate(s).add(potValue(s, p.recipe).mul(HAND_WORTH_PER_SEC * flipMult(s)));
}

// ---------- the board (by hand) ----------

/** The recipe the board is working on: the one being tasted, or the selected one. */
export const boardRecipe = (s: GameState): RecipeDef => recipeDef(kt(s).taste?.id ?? kt(s).recipe);

const loadRoom = (l: PotLoad): boolean => l.rolls < POT_SIZE - 1e-9;
/** Is there somewhere for the next roll to go (the pot, or the tray while it cooks)? */
export function boardRoom(s: GameState): boolean {
  const p = kt(s);
  if (p.taste) return true;
  const pot = p.pots[p.recipe];
  if (!pot?.tasted) return false;
  return (pot.phase === 'filling' && loadRoom(pot.load)) || loadRoom(pot.tray);
}

/** Tap the stack: a leaf (or a vegetable) onto the board. Sometimes the leaf is torn. */
export function layLeaf(s: GameState): boolean {
  const b = kt(s).board;
  if (b.step !== 'leaf' || !boardRoom(s)) return false;
  const leaf = boardRecipe(s).kind === 'leaf';
  Object.assign(b, newBoard(), { torn: leaf && rng() < TORN_CHANCE, step: leaf ? 'fill' : 'core' });
  return true;
}

/** Throw a torn leaf away before filling it. */
export function binLeaf(s: GameState): boolean {
  const b = kt(s).board;
  if (!b.torn || b.step !== 'fill') return false;
  kt(s).board = newBoard();
  return true;
}

/** Let go of the spoon: this much filling went in (0..1). Past a full leaf, it bursts. */
export function spoon(s: GameState, amount: number): boolean {
  const b = kt(s).board;
  if (b.step !== 'fill') return false;
  b.fill = Math.max(0, amount);
  if (b.fill >= 1) {
    finishRoll(s, 'burst');
    return true;
  }
  b.step = boardRecipe(s).kind === 'leaf' ? 'fold' : 'roll';
  return true;
}

/** Fold one side of the leaf over the filling. */
export function fold(s: GameState, side: 'L' | 'R'): boolean {
  const b = kt(s).board;
  if (b.step !== 'fold' || b.folds[side]) return false;
  b.folds[side] = true;
  if (b.folds.L && b.folds.R) b.step = 'roll';
  return true;
}

/** Hollow out the vegetable this deep (0..1). Too deep and it tears. */
export function coreOut(s: GameState, depth: number): boolean {
  const b = kt(s).board;
  if (b.step !== 'core') return false;
  b.core = Math.max(0, depth);
  if (b.core >= 1) {
    finishRoll(s, 'burst');
    return true;
  }
  b.step = 'fill';
  return true;
}

const capGood = (g: Grade): Grade => (g === 'perfect' ? 'good' : g);

/** The grade of the roll on the board once it's rolled. */
export function boardGrade(s: GameState): Grade {
  const b = kt(s).board;
  let g: Grade = b.hits >= ROLL_TURNS ? 'perfect' : b.hits === ROLL_TURNS - 1 ? 'good' : 'loose';
  if (b.fill < 0.4) g = 'loose';
  else if (b.fill < FILL_BAND[0] || b.fill > FILL_BAND[1]) g = capGood(g);
  if (boardRecipe(s).kind === 'veg' && (b.core < CORE_BAND[0] || b.core > CORE_BAND[1])) g = capGood(g);
  return g;
}

/** One turn of the roll: on the beat if the tap came as the ring met the target. Three turns finish it. */
export function rollTurn(s: GameState, onBeat: boolean): boolean {
  const b = kt(s).board;
  if (b.step !== 'roll') return false;
  b.turns++;
  if (onBeat) b.hits++;
  if (b.turns >= ROLL_TURNS) {
    const torn = b.torn && rng() < TORN_BURST;
    finishRoll(s, torn ? 'burst' : boardGrade(s));
  }
  return true;
}

function addTo(l: PotLoad, rolls: number, worth: number): void {
  l.rolls += rolls;
  l.worth += worth;
}

/**
 * A finished roll by hand: into the board recipe's pot (or the tray while it cooks), or to the
 * grandma tasting a new recipe. Exported for the simulator, which plays the steps as odds.
 */
export function finishRoll(s: GameState, grade: Grade): boolean {
  const p = kt(s);
  p.board = newBoard();
  p.rolled[grade]++;
  p.streak = grade === 'perfect' ? p.streak + 1 : 0;
  const kapara = grade === 'perfect' && p.streak % STREAK_EVERY === 0;
  if (p.taste) {
    if (grade === 'perfect') p.taste.perfect++;
    const id = p.taste.id;
    emit({ kind: 'roll', grade, kapara, page: null, tasting: true });
    if (p.taste.perfect >= TASTE_NEED) {
      p.pots[id].tasted = true;
      p.taste = null;
      p.recipe = id;
      emit({ kind: 'tasted', recipe: id });
    }
    return true;
  }
  const pot = p.pots[p.recipe];
  if (!pot?.tasted) return false;
  let page: string | null = null;
  pot.run = grade === 'perfect' ? pot.run + 1 : 0;
  if (pot.run >= POT_SIZE && !p.book[p.recipe]) {
    p.book[p.recipe] = true;
    page = p.recipe;
  }
  if (grade !== 'burst') {
    const into = pot.phase === 'filling' && loadRoom(pot.load) ? pot.load : pot.tray;
    addTo(into, 1, GRADE_WORTH[grade]);
    if (kapara) into.bonus += STREAK_BONUS;
  }
  emit({ kind: 'roll', grade, kapara, page, tasting: false });
  return true;
}

/** Put a full pot on to cook. */
export function cook(s: GameState, id: string): boolean {
  const pot = kt(s).pots[id];
  if (!pot?.tasted || pot.phase !== 'filling' || loadRoom(pot.load)) return false;
  pot.phase = 'cooking';
  pot.t = 0;
  return true;
}

/** The plate's tilt (degrees) this long after the pot is ready. */
export const plateTilt = (t: number, swingSec: number): number => Math.sin((2 * Math.PI * t) / swingSec) * FLIP_TILT_DEG;

function serve(s: GameState, id: string, clean: boolean, byHand: boolean, earn: (pay: Decimal) => void): void {
  const p = kt(s);
  const pot = p.pots[id];
  const pay = potValue(s, id)
    .mul(pot.load.worth * (1 + pot.load.bonus))
    .mul(clean ? flipMult(s) : 1)
    .mul(rushLive(s) ? RUSH_MULT : 1);
  earn(pay);
  pot.lastPay = pay.toString();
  pot.lastClean = clean;
  pot.served++;
  p.pots_served++;
  if (clean) p.clean++;
  pot.load = pot.tray;
  pot.tray = emptyLoad();
  pot.phase = 'filling';
  pot.t = 0;
  emit({ kind: 'served', recipe: id, pay, clean, byHand });
}

/** Flip a cooked pot onto the platter by hand: clean if the plate was level. */
export function flip(s: GameState, id: string, clean: boolean): boolean {
  const pot = kt(s).pots[id];
  if (!pot?.tasted || pot.phase !== 'ready') return false;
  serve(s, id, clean, true, (pay) => earnNow(s, 'rolls', pay));
  return true;
}

/** Choose the recipe on the board. */
export function setRecipe(s: GameState, id: string): boolean {
  const p = kt(s);
  if (!p.pots[id]?.tasted || p.recipe === id || p.taste) return false;
  p.recipe = id;
  return true;
}

/** Ask a grandma to taste a recipe you bought: roll TASTE_NEED Perfects of it in time to open it. */
export function startTasting(s: GameState, id: string): boolean {
  const p = kt(s);
  const pot = p.pots[id];
  if (!pot || pot.tasted || p.taste) return false;
  p.taste = { id, t: 0, perfect: 0 };
  p.board = newBoard();
  return true;
}

export function fridayRush(s: GameState): boolean {
  return fireBoost(kt(s).rush);
}

// ---------- tick ----------

function tickPot(s: GameState, ctx: TickCtx, id: string, pot: Pot, dt: number): void {
  const p = kt(s);
  // The grandmas roll into the pot, or onto the tray while it cooks; when both are full they wait.
  const flow = grandmaFlow(s, id);
  if (flow.rolls > 0) {
    let n = flow.rolls * dt;
    const each = flow.worth / flow.rolls;
    for (const l of [pot.phase === 'filling' ? pot.load : null, pot.tray]) {
      if (!l || n <= 0) continue;
      const k = Math.min(n, POT_SIZE - l.rolls);
      if (k > 0) {
        addTo(l, k, k * each);
        n -= k;
      }
    }
  }
  for (let guard = 0; guard < 6 && dt > 1e-9; guard++) {
    if (pot.phase === 'filling') {
      if (loadRoom(pot.load) || !p.helpers.timer) return;
      cook(s, id);
      continue;
    }
    if (pot.phase === 'cooking') {
      const len = cookSec(s);
      const step = Math.min(dt, len - pot.t);
      pot.t += step;
      dt -= step;
      if (pot.t >= len - 1e-9) {
        pot.phase = 'ready';
        pot.t = 0;
        emit({ kind: 'cooked', recipe: id });
      }
      continue;
    }
    if (!p.helpers.grandkids) {
      pot.t += dt;
      return;
    }
    serve(s, id, rng() < GRANDKIDS_CLEAN, false, (pay) => ctx.earn('rolls', pay));
  }
}

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const p = kt(s);
  for (const r of RECIPES) if (p.pots[r.id]?.tasted) tickPot(s, ctx, r.id, p.pots[r.id], dt);
  if (p.taste) {
    p.taste.t += dt;
    if (p.taste.t >= TASTE_SEC) {
      const id = p.taste.id;
      p.taste = null;
      p.board = newBoard();
      emit({ kind: 'tasteFailed', recipe: id });
    }
  }
  tickBoost(p.rush, dt);
}

// ---------- shop ----------

export function isAvailable(s: GameState, r: RecipeDef): boolean {
  return tierOf(s) >= r.tier && lifetimeUnits(s).gte(r.unlock);
}

export function nextRecipe(s: GameState): { r: RecipeDef; cost: Decimal } | null {
  const r = RECIPES.find((x) => !kt(s).pots[x.id]);
  return r ? { r, cost: units(r.cost) } : null;
}

/** Buy the next recipe. It opens once a grandma has tasted it. */
export function buyRecipe(s: GameState): boolean {
  const next = nextRecipe(s);
  if (!next || !isAvailable(s, next.r) || !spend(s, 'rolls', next.cost)) return false;
  kt(s).pots[next.r.id] = newPot(false);
  return true;
}

export function potCost(s: GameState, id: string, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(recipeDef(id).pot), POT_GROWTH, kt(s).pots[id].level - 1);
}

export function affordablePot(s: GameState, id: string): number {
  return Decimal.affordGeometricSeries(s.currencies.rolls, units(recipeDef(id).pot), POT_GROWTH, kt(s).pots[id].level - 1).toNumber();
}

export function potCount(s: GameState, id: string): number {
  const a = kt(s).buyAmt;
  return a === 'max' ? Math.max(1, affordablePot(s, id)) : a;
}

/** Bigger Pot: every pot of this recipe pays more. */
export function biggerPot(s: GameState, id: string, n = potCount(s, id)): boolean {
  const pot = kt(s).pots[id];
  if (!pot?.tasted || n < 1 || !spend(s, 'rolls', potCost(s, id, n))) return false;
  pot.level += n;
  return true;
}

export function nextCookware(s: GameState): { cost: Decimal; tier: number; i: number } | null {
  const i = kt(s).cookware + 1;
  return COOKWARE[i] ? { cost: units(COOKWARE[i].cost), tier: COOKWARE[i].tier, i } : null;
}

export function buyCookware(s: GameState): boolean {
  const next = nextCookware(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'rolls', next.cost)) return false;
  kt(s).cookware = next.i;
  return true;
}

export const grandmaCost = (id: GrandmaId): Decimal => units(grandmaDef(id).cost);
export const grandmaShown = (s: GameState, id: GrandmaId): boolean => tierOf(s) >= grandmaDef(id).tier;

export function hireGrandma(s: GameState, id: GrandmaId): boolean {
  if (kt(s).grandmas[id] || !grandmaShown(s, id) || !spend(s, 'rolls', grandmaCost(id))) return false;
  kt(s).grandmas[id] = true;
  return true;
}

export const helperCost = (id: HelperId): Decimal => units(HELPERS.find((x) => x.id === id)!.cost);

export function hireHelper(s: GameState, id: HelperId): boolean {
  if (kt(s).helpers[id] || !spend(s, 'rolls', helperCost(id))) return false;
  kt(s).helpers[id] = true;
  return true;
}

export const upgradeCost = (id: KitchenUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export const upgradeShown = (s: GameState, id: KitchenUpgId): boolean => {
  if (tierOf(s) < upgDef(id).tier) return false;
  if (id === 'gossip') return hiredGrandmas(s).length > 0;
  return true;
};

export function buyUpgrade(s: GameState, id: KitchenUpgId): boolean {
  const u = upgDef(id);
  const level = kt(s).upg[id];
  if (level >= u.max || !upgradeShown(s, id)) return false;
  if (!spend(s, 'rolls', upgradeCost(id, level))) return false;
  kt(s).upg[id] = level + 1;
  return true;
}

/** Export power: everyone at the villa eats well. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const kitchenModule: MinigameModule = {
  id: 'kitchen',
  tick,
  exports: (s) => exportToOthers('kitchen', exportMult(s)),
};
