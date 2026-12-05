import { EYE_UPGRADES, HELPERS, READERS, SALTS, SERVICES } from '../../src/minigames/evileye/config';
import * as ey from '../../src/minigames/evileye/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame, SimCtx } from '../bot';
import type { GameState } from '../../src/engine/state';

/** How well each bot reads: pops caught, the right card picked, the salt circle closed. */
const ACTIVE = { pop: 0.92, card: 0.95, circle: 0.9 };
const SEMI = { pop: 0.8, card: 0.85, circle: 0.8 };
/** Readings the semi-idle player does by hand at each check-in. */
const SEMI_READS = 4;

type Skill = typeof ACTIVE;

/** Seconds one reading by hand takes: pinches, the circle, the heating, a card and the pour. */
function readingSec(s: GameState): number {
  const p = s.games.evileye;
  return (p.helpers.jar ? 0 : 1) + (ey.panService(s).circle ? 0.8 : 0) + ey.heatSec(s) + 0.8 + (p.helpers.kid ? 0 : 0.4);
}

/** One reading by hand, played through the real steps with the bot's odds. */
function handReading(s: GameState, k: Skill): boolean {
  const p = s.games.evileye;
  for (let i = 0; i < 3 && p.pan.step === 'salt'; i++) if (!ey.pinch(s)) return false;
  if (p.pan.step === 'circle') ey.drawCircle(s, Math.random() < k.circle);
  if (p.pan.step !== 'heat') return false;
  // A dybbuk's fake pop fools a hand now and then.
  if (ey.panService(s).fakes && Math.random() > k.circle) ey.tapFake(s);
  while (p.pan.step === 'heat') ey.pop(s, Math.random() < k.pop);
  const wrong = p.pan.choices.find((c) => c !== p.pan.shape)!;
  ey.readShape(s, Math.random() < k.card ? p.pan.shape : wrong);
  ey.pour(s);
  return true;
}

/** Yanna's Evil Eye Removal: read the best service by hand, pour the bucket, put new services on trial. */
export const evilEyeSim: SimGame = {
  id: 'evileye',
  options(s) {
    const p = s.games.evileye;
    const tier = ey.tierOf(s);
    const out: Option[] = [];
    const next = ey.nextService(s);
    if (next && ey.isAvailable(s, next.r)) out.push({ label: `evileye:service:${next.r.id}`, cur: 'blessings', cost: next.cost, buy: () => ey.buyService(s) });
    for (const r of ey.open(s)) out.push({ label: `evileye:word:${r.id}`, cur: 'blessings', cost: ey.wordCost(s, r.id, 1), buy: () => ey.wordOfMouth(s, r.id, 1) });
    const c = ey.nextSalt(s);
    if (c && c.tier <= tier) out.push({ label: 'evileye:salt', cur: 'blessings', cost: c.cost, buy: () => ey.buySalt(s) });
    for (const g of READERS)
      if (!p.readers[g.id] && ey.readerShown(s, g.id)) out.push({ label: `evileye:reader:${g.id}`, cur: 'blessings', cost: ey.readerCost(g.id), buy: () => ey.hireReader(s, g.id) });
    for (const h of HELPERS) if (!p.helpers[h.id]) out.push({ label: `evileye:helper:${h.id}`, cur: 'blessings', cost: ey.helperCost(h.id), buy: () => ey.hireHelper(s, h.id) });
    for (const u of EYE_UPGRADES)
      if (ey.upgradeShown(s, u.id) && p.upg[u.id] < u.max)
        out.push({ label: `evileye:upg:${u.id}`, cur: 'blessings', cost: ey.upgradeCost(u.id, p.upg[u.id]), buy: () => ey.buyUpgrade(s, u.id) });
    return out;
  },
  tally(s, add) {
    const p = s.games.evileye;
    const tier = ey.tierOf(s);
    const next = ey.nextService(s);
    SERVICES.slice(1).forEach((r) => add(!!p.services[r.id], 'blessings', next?.r.id === r.id ? next.cost : null, ey.isAvailable(s, r)));
    const c = ey.nextSalt(s);
    SALTS.slice(1).forEach((x, i) => add(p.salt > i, 'blessings', c?.i === i + 1 ? c.cost : null, x.tier <= tier));
    for (const g of READERS) add(p.readers[g.id], 'blessings', ey.readerCost(g.id), ey.readerShown(s, g.id));
    for (const h of HELPERS) add(p.helpers[h.id], 'blessings', ey.helperCost(h.id));
    for (const u of EYE_UPGRADES) add(p.upg[u.id] > 0, 'blessings', ey.upgradeCost(u.id, 0), ey.upgradeShown(s, u.id));
  },
  // The active player reads all the time (a reading takes 3 to 5 seconds), pours the bucket and fires
  // Wedding Season while this is the newest game. The semi-idle one reads a few at each check-in and
  // pours the bucket, and leaves the rest to the table. Both read a trial through as soon as a
  // service is bought (it takes half a minute of attention).
  tick(s, ctx: SimCtx) {
    const p = s.games.evileye;
    const untried = ey.bought(s).find((r) => !p.services[r.id].blessed);
    if (untried && !p.init) ey.startTrial(s, untried.id);
    const top = ey.open(s).at(-1);
    if (!p.init && top && p.service !== top.id) ey.setService(s, top.id);
    if (ctx.bot.active || p.init) {
      let t = (ctx.mem.t ?? 0) + ctx.dt;
      const sec = readingSec(s);
      while (t >= sec && handReading(s, ACTIVE)) t -= sec;
      ctx.mem.t = Math.min(t, sec);
      if (ey.bucketFull(s) || (ctx.bot.active && p.bucket > 0)) ey.pourBucket(s);
    }
    if (ctx.bot.active) {
      if (ctx.focus) ey.weddingSeason(s);
    } else if (ctx.sinceCheck >= 0 && ctx.sinceCheck < ctx.dt) {
      for (let k = 0; k < SEMI_READS && handReading(s, SEMI); k++);
      ey.pourBucket(s);
      if (ctx.focus) ey.weddingSeason(s);
    }
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('evileye:service') || label === 'evileye:salt' || label.startsWith('evileye:reader') || label.startsWith('evileye:helper'))
      ctx.stamp(`${label} (${fmt(ey.handRate(s))} 🧿/s by hand, auto ${fmt(ey.autoRate(s))}, evileye boost ×${fmt(incomeMult(s, 'evileye'))})`);
  },
  report: (s) =>
    `evileye: ${fmt(ey.handRate(s))} 🧿/s by hand, auto ${fmt(ey.autoRate(s))}, ${ey.open(s).length} services (${ey
      .open(s)
      .map((r) => s.games.evileye.services[r.id].level)
      .join('/')}), salt ${s.games.evileye.salt}, pages ${ey.notebookPages(s)}, upg ${JSON.stringify(s.games.evileye.upg)}`,
  summary: (s) => {
    const p = s.games.evileye;
    return `blessings=${fmt(s.lifetime.blessings)} services=${ey
      .open(s)
      .map((r) => `${r.id}:${p.services[r.id].level}`)
      .join(',')} salt=${p.salt} readers=${JSON.stringify(p.readers)} helpers=${JSON.stringify(p.helpers)} eyeUpg=${JSON.stringify(p.upg)} readings=${JSON.stringify(p.readings)} pages=${ey.notebookPages(s)}`;
  },
};
