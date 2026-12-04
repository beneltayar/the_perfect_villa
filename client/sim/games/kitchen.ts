import { COOKWARE, GRANDMAS, HELPERS, KITCHEN_UPGRADES, RECIPES } from '../../src/minigames/kitchen/config';
import * as kt from '../../src/minigames/kitchen/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame, SimCtx } from '../bot';
import type { GameState } from '../../src/engine/state';

/** How well each bot rolls: the share of spoonfuls let go in the band, and of turns on the beat. */
const ACTIVE = { band: 0.9, beat: 0.8, clean: 0.8 };
const SEMI = { band: 0.8, beat: 0.6, clean: 0.5 };
/** Taps (and holds) one roll takes: lay, hold, let go, two folds, three turns, and a breath. */
const ROLL_TAPS = 10;
/** Rolls the semi-idle player makes by hand at each check-in. */
const SEMI_ROLLS = 4;

type Skill = typeof ACTIVE;

/** One roll by hand, played through the real steps with the bot's odds. */
function handRoll(s: GameState, k: Skill): boolean {
  if (!kt.layLeaf(s)) return false;
  if (s.games.kitchen.board.torn) {
    kt.binLeaf(s);
    if (!kt.layLeaf(s)) return false;
  }
  const veg = kt.boardRecipe(s).kind === 'veg';
  if (veg) kt.coreOut(s, Math.random() < k.band ? 0.65 : 0.9);
  kt.spoon(s, Math.random() < k.band ? 0.68 : 0.86);
  if (!veg) {
    kt.fold(s, 'L');
    kt.fold(s, 'R');
  }
  for (let i = 0; i < 3; i++) kt.rollTurn(s, Math.random() < k.beat);
  return true;
}

/** Cook every full pot and flip every cooked one (what the helpers don't already do). */
function tend(s: GameState, k: Skill): void {
  for (const r of kt.open(s)) {
    kt.cook(s, r.id);
    kt.flip(s, r.id, Math.random() < k.clean);
  }
}

/** Roni's Grape Leaves: roll the best recipe by hand, cook and flip, let Savta taste the new ones. */
export const kitchenSim: SimGame = {
  id: 'kitchen',
  options(s) {
    const p = s.games.kitchen;
    const tier = kt.tierOf(s);
    const out: Option[] = [];
    const next = kt.nextRecipe(s);
    if (next && kt.isAvailable(s, next.r)) out.push({ label: `kitchen:recipe:${next.r.id}`, cur: 'rolls', cost: next.cost, buy: () => kt.buyRecipe(s) });
    for (const r of kt.open(s)) out.push({ label: `kitchen:pot:${r.id}`, cur: 'rolls', cost: kt.potCost(s, r.id, 1), buy: () => kt.biggerPot(s, r.id, 1) });
    const c = kt.nextCookware(s);
    if (c && c.tier <= tier) out.push({ label: 'kitchen:cookware', cur: 'rolls', cost: c.cost, buy: () => kt.buyCookware(s) });
    for (const g of GRANDMAS)
      if (!p.grandmas[g.id] && kt.grandmaShown(s, g.id)) out.push({ label: `kitchen:grandma:${g.id}`, cur: 'rolls', cost: kt.grandmaCost(g.id), buy: () => kt.hireGrandma(s, g.id) });
    for (const h of HELPERS) if (!p.helpers[h.id]) out.push({ label: `kitchen:helper:${h.id}`, cur: 'rolls', cost: kt.helperCost(h.id), buy: () => kt.hireHelper(s, h.id) });
    for (const u of KITCHEN_UPGRADES)
      if (kt.upgradeShown(s, u.id) && p.upg[u.id] < u.max)
        out.push({ label: `kitchen:upg:${u.id}`, cur: 'rolls', cost: kt.upgradeCost(u.id, p.upg[u.id]), buy: () => kt.buyUpgrade(s, u.id) });
    return out;
  },
  tally(s, add) {
    const p = s.games.kitchen;
    const tier = kt.tierOf(s);
    const next = kt.nextRecipe(s);
    RECIPES.slice(1).forEach((r) => add(!!p.pots[r.id], 'rolls', next?.r.id === r.id ? next.cost : null, kt.isAvailable(s, r)));
    const c = kt.nextCookware(s);
    COOKWARE.slice(1).forEach((x, i) => add(p.cookware > i, 'rolls', c?.i === i + 1 ? c.cost : null, x.tier <= tier));
    for (const g of GRANDMAS) add(p.grandmas[g.id], 'rolls', kt.grandmaCost(g.id), kt.grandmaShown(s, g.id));
    for (const h of HELPERS) add(p.helpers[h.id], 'rolls', kt.helperCost(h.id));
    for (const u of KITCHEN_UPGRADES) add(p.upg[u.id] > 0, 'rolls', kt.upgradeCost(u.id, 0), kt.upgradeShown(s, u.id));
  },
  // The active player taps about 3 times a second (a roll is about 10 taps), rolls the best recipe,
  // flips cleanly 80% of the time and fires Friday Rush while this is the newest game. The semi-idle
  // one cooks, flips and rolls a few at each check-in, and leaves the rest to the grandmas and helpers.
  // Both play a tasting through as soon as a recipe is bought (it takes half a minute of attention).
  tick(s, ctx: SimCtx) {
    const p = s.games.kitchen;
    const untasted = kt.bought(s).find((r) => !p.pots[r.id].tasted);
    if (untasted && !p.taste) kt.startTasting(s, untasted.id);
    const top = kt.open(s).at(-1);
    if (!p.taste && top && p.recipe !== top.id) kt.setRecipe(s, top.id);
    const tapping = ctx.bot.active || !!p.taste;
    if (tapping) {
      let taps = (ctx.mem.taps ?? 0) + 3 * ctx.dt;
      tend(s, ACTIVE);
      while (taps >= ROLL_TAPS && kt.boardRoom(s) && handRoll(s, ACTIVE)) taps -= ROLL_TAPS;
      ctx.mem.taps = Math.min(taps, ROLL_TAPS);
    }
    if (ctx.bot.active) {
      if (ctx.focus) kt.fridayRush(s);
    } else if (ctx.sinceCheck >= 0 && ctx.sinceCheck < ctx.dt) {
      tend(s, SEMI);
      for (let k = 0; k < SEMI_ROLLS && kt.boardRoom(s) && handRoll(s, SEMI); k++);
      tend(s, SEMI);
      if (ctx.focus) kt.fridayRush(s);
    }
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('kitchen:recipe') || label === 'kitchen:cookware' || label.startsWith('kitchen:grandma') || label.startsWith('kitchen:helper'))
      ctx.stamp(`${label} (${fmt(kt.handRate(s))} 🫔/s by hand, auto ${fmt(kt.autoRate(s))}, ${s.games.kitchen.pots_served} pots, kitchen boost ×${fmt(incomeMult(s, 'kitchen'))})`);
  },
  report: (s) =>
    `kitchen: ${fmt(kt.handRate(s))} 🫔/s by hand, auto ${fmt(kt.autoRate(s))}, ${kt.open(s).length} recipes (${kt
      .open(s)
      .map((r) => s.games.kitchen.pots[r.id].level)
      .join('/')}), cookware ${s.games.kitchen.cookware}, pages ${kt.bookPages(s)}, upg ${JSON.stringify(s.games.kitchen.upg)}`,
  summary: (s) => {
    const p = s.games.kitchen;
    return `rolls=${fmt(s.lifetime.rolls)} recipes=${kt
      .open(s)
      .map((r) => `${r.id}:${p.pots[r.id].level}`)
      .join(',')} cookware=${p.cookware} grandmas=${JSON.stringify(p.grandmas)} helpers=${JSON.stringify(p.helpers)} kitchenUpg=${JSON.stringify(p.upg)} pots=${p.pots_served} rolled=${JSON.stringify(p.rolled)} pages=${kt.bookPages(s)}`;
  },
};
