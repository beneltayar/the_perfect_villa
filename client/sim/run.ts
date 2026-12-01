/**
 * Headless balance simulator. Runs bots against the real engine and reports pacing.
 *   npm run sim
 */
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { buyStage, canBuyStage, nextStage } from '../src/engine/hub';
import { buyGlobal, globalCostOf, globalLevel, globalsFor, isMaxed } from '../src/engine/globals';
import { fmt, fmtDuration } from '../src/engine/format';
import { CATS, UPGRADES } from '../src/minigames/otaku/config';
import {
  buyShelf,
  buyUpgrade,
  canPreorder,
  isCatAvailable,
  preorder,
  restock,
  revenuePerSec,
  shelfCost,
  tierOf,
  upgradeCost,
} from '../src/minigames/otaku/logic';
import type { Decimal } from '../src/engine/decimal';

type Mode = 'active' | 'idle';
interface Option {
  label: string;
  cost: Decimal;
  buy: () => boolean;
}

function options(s: GameState): Option[] {
  const o = s.games.otaku;
  const out: Option[] = [];
  for (const c of CATS) {
    if (!isCatAvailable(s, c.id)) continue;
    out.push({ label: `shelf:${c.id}`, cost: shelfCost(s, c.id, 1), buy: () => buyShelf(s, c.id, 1) });
  }
  for (const u of UPGRADES) {
    if (u.tier > tierOf(s) || o.upg[u.id] >= u.max) continue;
    out.push({ label: `upg:${u.id}`, cost: upgradeCost(u.id, o.upg[u.id]), buy: () => buyUpgrade(s, u.id) });
  }
  for (const g of globalsFor(s, 'otaku')) {
    if (isMaxed(s, g)) continue;
    out.push({ label: `global:${g.id}`, cost: globalCostOf(g, globalLevel(s, g.id)), buy: () => buyGlobal(s, g.id) });
  }
  return out;
}

function run(mode: Mode, maxSec: number, checkEverySec: number) {
  const s = newGame(0);
  s.tutorial.skipped = true;
  const dt = 0.25;
  let t = 0;
  let nextCheck = 0;
  const log: string[] = [];
  const firsts = new Set<string>();
  restock(s, 'manga'); // everyone does the first restock

  while (t < maxSec) {
    if (t >= nextCheck) {
      nextCheck += checkEverySec;
      {
        for (const c of CATS) if (s.games.otaku.shelves[c.id].owned > 0 && s.games.otaku.shelves[c.id].stock <= 0) restock(s, c.id);
        if (mode === 'active' && canPreorder(s)) preorder(s);
      }
      if (canBuyStage(s)) {
        const st = buyStage(s)!;
        log.push(`${fmtDuration(t).padStart(8)}  HUB ${s.hubLevel}: ${st.name}`);
      }
      // Save up for the hub stage once Villa Coins are there; otherwise buy cheapest first.
      const st = nextStage(s);
      const saving = st && s.currencies.villa.gte(st.cost.villa ?? 0) && (st.cost.sakura ?? 0) > 0;
      for (let i = 0; i < 50; i++) {
        const opts = options(s).sort((a, b) => a.cost.cmp(b.cost));
        const pick = opts[0];
        if (!pick || s.currencies.sakura.lt(pick.cost)) break;
        if (saving && s.currencies.sakura.sub(pick.cost).lt(st!.cost.sakura!)) break;
        pick.buy();
        const key = pick.label.split(':').slice(0, 2).join(':');
        if (!firsts.has(key)) {
          firsts.add(key);
          log.push(`${fmtDuration(t).padStart(8)}  first ${pick.label}`);
        }
      }
    }
    advance(s, dt);
    t += dt;
    if (t % 300 === 0) {
      const r = CATS.reduce((a, c) => a + (s.games.otaku.shelves[c.id].owned ? revenuePerSec(s, c.id, false).toNumber() : 0), 0);
      log.push(`${fmtDuration(t).padStart(8)}  rev/s ${fmt(r)}  sakura(life) ${fmt(s.lifetime.sakura)}`);
    }
  }
  const rev = CATS.reduce((a, c) => a + (s.games.otaku.shelves[c.id].owned ? revenuePerSec(s, c.id, false).toNumber() : 0), 0);
  return { s, log, rev };
}

for (const [mode, check] of [['active', 1], ['idle', 30]] as [Mode, number][]) {
  const { s, log, rev } = run(mode, 3600, check);
  console.log(`\n=== ${mode} bot (restocks/buys every ${check}s), 60 min ===`);
  for (const l of log) console.log(l);
  const sh = CATS.map((c) => `${c.id}:${s.games.otaku.shelves[c.id].owned}`).join(' ');
  console.log(`end: hub=${s.hubLevel} sakura(life)=${fmt(s.lifetime.sakura)} villa(life)=${fmt(s.lifetime.villa)} peak rev/s=${fmt(rev)}`);
  console.log(`     shelves ${sh} upg ${JSON.stringify(s.games.otaku.upg)}`);
}
