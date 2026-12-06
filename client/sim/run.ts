/**
 * Headless balance simulator. Bots play the real engine and report pacing. Each mini game's bot
 * lives in sim/games/<id>.ts; this file only runs them.
 *   npm run sim                         (default 90 minutes)
 *   npm run sim -- 180                  (minutes)
 *   npm run sim -- 2400 report out.json (stop once the villa is done; write stage times, as CI does)
 *   npm run sim -- 900 chart out.json   (item-count timeline for the progression chart)
 *   npm run sim -- 40 probe 9           (make stage 9 unreachable to see where income lands)
 *   add `fresh` to ignore the cached checkpoints in sim/.cache
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { buyStage, canBuyStage, nextStage } from '../src/engine/hub';
import { HUB_STAGES } from '../src/content/hubStages';
import { buyGlobal, globalCostOf, globalLevel, globalsFor, isMaxed } from '../src/engine/globals';
import { globalIncomeMult, incomeMult } from '../src/engine/multipliers';
import { fmt, fmtDuration } from '../src/engine/format';
import { BOOST_CAP } from '../src/content/balance';
import { ROSTER, type CurrencyId } from '../src/content/roster';
import type { Bot, Option, SimCtx, SimGame, TallyAdd } from './bot';
import { SIM_GAMES } from './games';

const GAME_IDS = SIM_GAMES.map((g) => g.id);
const missing = ROSTER.filter((m) => m.playable && !GAME_IDS.includes(m.id));
if (missing.length) throw new Error(`No sim bot for ${missing.map((m) => m.id).join(', ')}: add sim/games/<id>.ts and list it in sim/games/index.ts`);

const unlockedGames = (s: GameState) => SIM_GAMES.filter((g) => s.unlocked.includes(g.id));

function options(s: GameState): (Option & { game: SimGame })[] {
  const out: (Option & { game: SimGame })[] = [];
  for (const game of unlockedGames(s)) for (const o of game.options(s)) out.push({ ...o, game });
  for (const game of unlockedGames(s)) {
    for (const g of globalsFor(s, game.id)) {
      if (!isMaxed(s, g)) out.push({ label: `global:${g.id}`, cur: g.currency, cost: globalCostOf(g, globalLevel(s, g.id)), buy: () => buyGlobal(s, g.id), game });
    }
  }
  return out;
}

type Tally = Record<string, { own: number; can: number }>;

/**
 * Distinct things you have at least one of (`own`), or don't have yet but could buy right now (`can`):
 * each shelf, machine, part model, celeb, design, variety, villa stage, and level 1 of every local or
 * global upgrade (frames, seats, land, bench and sprinklers count as upgrades).
 */
function tally(s: GameState): Tally {
  const out: Tally = {};
  const adder =
    (game: string): TallyAdd =>
    (owned, cur, cost, shown = true) => {
      const t = (out[game] ??= { own: 0, can: 0 });
      if (owned) t.own++;
      else if (shown && cost && s.currencies[cur].gte(cost)) t.can++;
    };
  for (const game of unlockedGames(s)) game.tally(s, adder(game.id));
  const glob = adder('global');
  for (const game of unlockedGames(s)) for (const g of globalsFor(s, game.id)) glob(globalLevel(s, g.id) > 0, g.currency, globalCostOf(g, 0));
  const villa = adder('villa');
  HUB_STAGES.forEach((_, i) => villa(i < s.hubLevel, 'villa', null));
  if (canBuyStage(s)) out.villa.can++;
  return out;
}

// ---------------------------------------------------------------- checkpoints
//
// Each time a bot builds a villa stage, the whole run so far is saved to sim/.cache. The next run
// resumes from the latest checkpoint that's still valid, so tuning stage 10 doesn't replay 20 hours.
// A checkpoint is valid while nothing it depends on changed: the engine and content code, the games
// that were open before that stage and their sim bots (games it just opened start fresh anyway),
// and the costs of the stages built so far. Later stages and newer games can change freely. Bump
// SIM_VERSION when this runner itself changes how bots play; pass `fresh` to ignore the cache.

const SIM_VERSION = 4;
const SRC = fileURLToPath(new URL('../src/', import.meta.url));
const SIM_GAMES_DIR = fileURLToPath(new URL('./games/', import.meta.url));
const CACHE = fileURLToPath(new URL('./.cache/', import.meta.url));

function srcFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === 'ui' ? [] : srcFiles(p);
    return p.endsWith('.ts') ? [p] : [];
  });
}

function fingerprint(unlocked: string[], built: number): string {
  const h = createHash('sha1');
  h.update(`v${SIM_VERSION}`);
  for (const f of srcFiles(SRC).sort()) {
    const rel = relative(SRC, f).split(sep).join('/');
    const game = rel.match(/^minigames\/(\w+)\//)?.[1];
    if (game && !unlocked.includes(game)) continue;
    if (rel === 'content/hubStages.ts' || rel === 'content/tutorial.ts') continue;
    h.update(rel);
    h.update(readFileSync(f));
  }
  for (const id of GAME_IDS) {
    if (!unlocked.includes(id)) continue;
    h.update(`sim/${id}`);
    h.update(readFileSync(join(SIM_GAMES_DIR, `${id}.ts`)));
  }
  h.update(JSON.stringify(HUB_STAGES.slice(0, built)));
  return h.digest('hex');
}

interface Checkpoint {
  fp: string;
  unlocked: string[];
  save: string;
  t: number;
  nextCheck: number;
  rngState: number;
  mem: Record<string, Record<string, number>>;
  firsts: string[];
  log: string[];
  samples: { t: number; items: Tally }[];
  stages: { t: number; name: string }[];
}

const cacheFile = (bot: Bot, stage: number) => join(CACHE, `${bot.active ? 'active' : 'semi'}-stage${stage}.json`);
const useCache = !process.argv.includes('fresh');

function loadCheckpoint(bot: Bot): Checkpoint | null {
  if (!useCache) return null;
  for (let k = HUB_STAGES.length; k >= 1; k--) {
    const f = cacheFile(bot, k);
    if (!existsSync(f)) continue;
    const cp = JSON.parse(readFileSync(f, 'utf8')) as Checkpoint;
    if (cp.fp === fingerprint(cp.unlocked, k)) return cp;
  }
  return null;
}

// ---------------------------------------------------------------- the run

// Seeded dice: the game rolls Math.random (cards, customers, cases). Seeding it makes every run
// reproducible, so a PR's table changes only when the code does, and the state is checkpointed.
let rngState = 0;
Math.random = () => {
  rngState = (rngState + 0x6d2b79f5) | 0;
  let x = rngState;
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

/**
 * The standard the game is balanced for, a player in an active group: signed in (×SIGNED_IN_PACE
 * income) with friend high fives and group buffs at their cap (Villa Coins ×BOOST_CAP) all the time.
 * Both bots play that way.
 */
function maxFriendBoosts(s: GameState): void {
  s.cloud.signedIn = true;
  s.buffs = [{ id: 'sim-friends', kind: 'group', mult: BOOST_CAP, expiresAt: 8.64e15, label: 'Friends at the cap (sim)' }];
}

function run(bot: Bot, maxSec: number, stopWhenDone: boolean) {
  for (const g of SIM_GAMES) g.reset?.();
  rngState = bot.active ? 1 : 2;
  let s = newGame(0);
  s.tutorial.skipped = true;
  const dt = 0.25;
  let t = 0;
  let nextCheck = 0;
  let mem: Record<string, Record<string, number>> = {};
  const log: string[] = [];
  const firsts = new Set<string>();
  const stamp = (msg: string) => log.push(`${fmtDuration(t).padStart(8)}  ${msg}`);
  const samples: { t: number; items: Tally }[] = [];
  const stages: { t: number; name: string }[] = [];
  let resumedAt: number | null = null;
  const cp = loadCheckpoint(bot);
  if (cp) {
    s = deserialize(cp.save);
    ({ t, nextCheck, mem, rngState } = cp);
    cp.firsts.forEach((f) => firsts.add(f));
    log.push(...cp.log, `${fmtDuration(t).padStart(8)}  (resumed from the cached stage ${s.hubLevel} checkpoint)`);
    samples.push(...cp.samples);
    stages.push(...cp.stages);
    resumedAt = s.hubLevel;
  }
  maxFriendBoosts(s);
  const checkpoint = (unlocked: string[]) => {
    mkdirSync(CACHE, { recursive: true });
    const data: Checkpoint = { fp: fingerprint(unlocked, s.hubLevel), unlocked, save: serialize(s), t, nextCheck, rngState, mem, firsts: [...firsts], log, samples, stages };
    writeFileSync(cacheFile(bot, s.hubLevel), JSON.stringify(data));
  };
  const ctxFor = (g: SimGame): SimCtx => ({ bot, t, dt, sinceCheck: t - (nextCheck - bot.checkEvery), focus: g.id === unlockedGames(s).at(-1)?.id, mem: (mem[g.id] ??= {}), stamp });
  const boosts = () => unlockedGames(s).map((g) => `${g.id} ×${fmt(incomeMult(s, g.id))}`).join(', ');

  while (t < maxSec) {
    if (stopWhenDone && s.hubLevel >= HUB_STAGES.length) break;
    for (const g of unlockedGames(s)) g.preTick?.(s, ctxFor(g));
    if (t >= nextCheck) {
      nextCheck += bot.checkEvery;
      for (const g of unlockedGames(s)) g.checkIn?.(s, ctxFor(g));
      while (canBuyStage(s)) {
        const before = [...s.unlocked];
        const st = buyStage(s)!;
        stages.push({ t, name: st.name });
        stamp(`HUB ${s.hubLevel}: ${st.name}  [lv ${JSON.stringify(s.globals)}] (${boosts()} = glob ${fmt(globalIncomeMult(s))})`);
        checkpoint(before);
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
        if (!pick.label.startsWith('global:')) pick.game.onBuy?.(s, pick.label, ctxFor(pick.game));
        const key = pick.label.split(':').slice(0, 2).join(':');
        if (!firsts.has(key)) {
          firsts.add(key);
          if (!key.startsWith('global')) stamp(`first ${pick.label}`);
        }
      }
    }
    for (const g of unlockedGames(s)) g.tick?.(s, ctxFor(g));
    if (t % 60 === 0) samples.push({ t, items: tally(s) });
    advance(s, dt);
    t += dt;
    if (t % 900 === 0) for (const g of unlockedGames(s)) if (g.report) stamp(`${g.report(s)}, boost ×${fmt(incomeMult(s, g.id))}`);
    if (t % 300 === 0) {
      const st = nextStage(s);
      const need = st
        ? (Object.entries(st.cost) as [CurrencyId, number][]).map(([c, v]) => `${c} ${fmt(s.currencies[c])}/${fmt(v)}`).join(' ')
        : 'done';
      stamp(`next stage: ${need} | boosts ${boosts()} (glob ${fmt(globalIncomeMult(s))})`);
    }
  }
  return { s, t, log, samples, stages, resumedAt };
}

// ---------------------------------------------------------------- command line

declare const process: { argv: string[]; exitCode?: number };
const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const minutes = Number(args[0] ?? 90);
// `npm run sim -- 40 probe 1`: make stage N unreachable to see where income lands (for pricing it).
if (flag('probe') !== undefined) {
  const i = Number(flag('probe'));
  for (const k of Object.keys(HUB_STAGES[i].cost)) (HUB_STAGES[i].cost as Record<string, number>)[k] = 1e300;
}
const bots: Bot[] = [
  { name: 'active (checks every 1s, hand every 5s)', checkEvery: 1, active: true, handEvery: 5 },
  { name: 'semi-idle (checks every 30s, no hands)', checkEvery: 30, active: false, handEvery: Infinity },
];
// `chart out.json`: also write an item-count timeline per bot.
// `report out.json`: stop each bot once every villa stage is built and write the stage times (CI).
const chartFile = flag('chart');
const reportFile = flag('report');
const chart: unknown[] = [];
const report: unknown[] = [];
for (const bot of bots) {
  const { s, t, log, samples, stages, resumedAt } = run(bot, minutes * 60, !!reportFile);
  chart.push({ bot: bot.name, samples, stages });
  report.push({ bot: bot.active ? 'active' : 'semi', name: bot.name, ranFor: t, resumedAt, stages: stages.map((st, i) => ({ n: i + 1, id: HUB_STAGES[i].id, name: st.name, t: st.t })) });
  console.log(`\n=== ${bot.name}, ${minutes} min ===`);
  for (const l of log) console.log(l);
  console.log(`end: hub=${s.hubLevel} villa=${fmt(s.lifetime.villa)} ${unlockedGames(s).map((g) => g.summary(s)).join(' ')}`);
}
if (chartFile) writeFileSync(chartFile, JSON.stringify(chart));
if (reportFile) writeFileSync(reportFile, JSON.stringify({ stages: HUB_STAGES.map((h) => ({ id: h.id, name: h.name, icon: h.icon })), bots: report }, null, 2));
