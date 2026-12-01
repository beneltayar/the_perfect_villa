/**
 * Headless balance simulator. Bots play the real engine and report pacing.
 *   npm run sim            (default 90 minutes)
 *   npm run sim -- 180     (minutes)
 */
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { buyStage, canBuyStage, nextStage } from '../src/engine/hub';
import { HUB_STAGES } from '../src/content/hubStages';
import { buyGlobal, globalCostOf, globalLevel, globalsFor, isMaxed } from '../src/engine/globals';
import { importMult, incomeMult } from '../src/engine/multipliers';
import { fmt, fmtDuration } from '../src/engine/format';
import type { Decimal } from '../src/engine/decimal';
import type { CurrencyId } from '../src/content/roster';
import { CATS, UPGRADES } from '../src/minigames/otaku/config';
import * as otaku from '../src/minigames/otaku/logic';
import { CASINO_UPGRADES, GENS } from '../src/minigames/casino/config';
import * as casino from '../src/minigames/casino/logic';

interface Bot {
  name: string;
  /** Seconds between check-ins (buying, restocking). */
  checkEvery: number;
  /** Plays blackjack, preorders, lights cigars. */
  active: boolean;
  /** Seconds between blackjack hands when active. */
  handEvery: number;
}

interface Option {
  label: string;
  cur: CurrencyId;
  cost: Decimal;
  buy: () => boolean;
}

function options(s: GameState): Option[] {
  const out: Option[] = [];
  const o = s.games.otaku;
  for (const c of CATS) {
    if (otaku.isCatAvailable(s, c.id))
      out.push({ label: `otaku:${c.id}`, cur: 'sakura', cost: otaku.shelfCost(s, c.id, 1), buy: () => otaku.buyShelf(s, c.id, 1) });
  }
  for (const u of UPGRADES) {
    if (u.tier <= otaku.tierOf(s) && o.upg[u.id] < u.max)
      out.push({ label: `otaku:upg:${u.id}`, cur: 'sakura', cost: otaku.upgradeCost(u.id, o.upg[u.id]), buy: () => otaku.buyUpgrade(s, u.id) });
  }
  if (s.unlocked.includes('casino')) {
    const c = s.games.casino;
    for (const g of GENS) {
      if (casino.isGenAvailable(s, g.id))
        out.push({ label: `casino:${g.id}`, cur: 'chips', cost: casino.genCost(s, g.id, 1), buy: () => casino.buyGen(s, g.id, 1) });
    }
    for (const u of CASINO_UPGRADES) {
      if (u.tier <= casino.tierOf(s) && c.upg[u.id] < u.max)
        out.push({ label: `casino:upg:${u.id}`, cur: 'chips', cost: casino.upgradeCost(u.id, c.upg[u.id]), buy: () => casino.buyUpgrade(s, u.id) });
    }
  }
  for (const game of ['otaku', 'casino'] as const) {
    if (!s.unlocked.includes(game)) continue;
    for (const g of globalsFor(s, game)) {
      if (!isMaxed(s, g))
        out.push({ label: `global:${g.id}`, cur: g.currency, cost: globalCostOf(g, globalLevel(s, g.id)), buy: () => buyGlobal(s, g.id) });
    }
  }
  return out;
}

function playHand(s: GameState) {
  if (!casino.deal(s)) return;
  const h = s.games.casino.hand;
  while (h.phase === 'player') {
    if (casino.handValue(h.player).total < 17) casino.hit(s);
    else casino.stand(s);
  }
}

function run(bot: Bot, maxSec: number) {
  const s = newGame(0);
  s.tutorial.skipped = true;
  s.games.casino.betIdx = 1;
  const dt = 0.25;
  let t = 0;
  let nextCheck = 0;
  let nextHand = 0;
  const log: string[] = [];
  const firsts = new Set<string>();
  const stamp = (msg: string) => log.push(`${fmtDuration(t).padStart(8)}  ${msg}`);
  otaku.restock(s, 'manga');

  while (t < maxSec) {
    if (bot.active && s.unlocked.includes('casino') && t >= nextHand) {
      nextHand = t + bot.handEvery;
      playHand(s);
    }
    if (t >= nextCheck) {
      nextCheck += bot.checkEvery;
      for (const c of CATS) if (s.games.otaku.shelves[c.id].owned > 0 && s.games.otaku.shelves[c.id].stock <= 0) otaku.restock(s, c.id);
      if (bot.active && otaku.canPreorder(s)) otaku.preorder(s);
      if (bot.active && casino.tierOf(s) >= 2 && s.games.casino.cigar.t <= 0) {
        if (!casino.lightCigar(s, 'cuban')) casino.lightCigar(s, 'cigarillo');
      }
      while (canBuyStage(s)) {
        const st = buyStage(s)!;
        stamp(`HUB ${s.hubLevel}: ${st.name}  (otaku boost ×${fmt(incomeMult(s, 'otaku'))}, casino ×${fmt(incomeMult(s, 'casino'))})`);
      }
      // Once Villa Coins for the next stage are halfway there, protect the stage's other costs.
      const st = nextStage(s);
      const reserve: Partial<Record<CurrencyId, number>> = {};
      if (st && s.currencies.villa.gte((st.cost.villa ?? 0) / 2)) Object.assign(reserve, st.cost);
      for (let i = 0; i < 200; i++) {
        const pick = options(s)
          .filter((o) => s.currencies[o.cur].sub(o.cost).gte(reserve[o.cur] ?? 0))
          .sort((a, b) => a.cost.div(s.currencies[a.cur].add(1)).cmp(b.cost.div(s.currencies[b.cur].add(1))))[0];
        if (!pick) break;
        pick.buy();
        const key = pick.label.split(':').slice(0, 2).join(':');
        if (!firsts.has(key)) {
          firsts.add(key);
          if (!key.startsWith('global')) stamp(`first ${pick.label}`);
        }
      }
    }
    advance(s, dt);
    t += dt;
    if (t % 300 === 0) {
      const st = nextStage(s);
      const need = st
        ? (Object.entries(st.cost) as [CurrencyId, number][]).map(([c, v]) => `${c} ${fmt(s.currencies[c])}/${fmt(v)}`).join(' ')
        : 'done';
      stamp(`next stage: ${need} | imports otaku ×${importMult(s, 'otaku').toFixed(2)} casino ×${importMult(s, 'casino').toFixed(2)}`);
    }
  }
  return { s, log };
}

declare const process: { argv: string[] };
const minutes = Number(process.argv[2] ?? 90);
// `npm run sim -- 40 probe 1`: make stage N unreachable to see where income lands (for pricing it).
if (process.argv[3] === 'probe') {
  const i = Number(process.argv[4] ?? 1);
  for (const k of Object.keys(HUB_STAGES[i].cost)) (HUB_STAGES[i].cost as Record<string, number>)[k] = 1e300;
}
const bots: Bot[] = [
  { name: 'active (checks every 1s, hand every 5s)', checkEvery: 1, active: true, handEvery: 5 },
  { name: 'semi-idle (checks every 30s, no hands)', checkEvery: 30, active: false, handEvery: Infinity },
];
for (const bot of bots) {
  const { s, log } = run(bot, minutes * 60);
  console.log(`\n=== ${bot.name}, ${minutes} min ===`);
  for (const l of log) console.log(l);
  console.log(
    `end: hub=${s.hubLevel} life sakura=${fmt(s.lifetime.sakura)} chips=${fmt(s.lifetime.chips)} villa=${fmt(s.lifetime.villa)} hands=${s.games.casino.handsPlayed}`,
  );
}
