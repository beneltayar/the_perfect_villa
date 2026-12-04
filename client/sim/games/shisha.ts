import { FLAVORS, PIPES, SHISHA_UPGRADES } from '../../src/minigames/shisha/config';
import * as shisha from '../../src/minigames/shisha/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame } from '../bot';

export const shishaSim: SimGame = {
  id: 'shisha',
  options(s) {
    const b = s.games.shisha;
    const out: Option[] = [];
    for (const f of FLAVORS) {
      if (!shisha.isLearned(s, f.id) && shisha.isAvailable(s, f)) out.push({ label: `bar:learn:${f.id}`, cur: 'puffs', cost: shisha.learnCost(f), buy: () => shisha.learn(s, f.id) });
    }
    const tier = shisha.tierOf(s);
    const pipe = shisha.nextPipe(s);
    if (pipe && pipe.tier <= tier) out.push({ label: 'bar:pipe', cur: 'puffs', cost: pipe.cost, buy: () => shisha.buyPipe(s) });
    const seat = shisha.nextSeat(s);
    if (seat && seat.tier <= tier) out.push({ label: 'bar:seat', cur: 'puffs', cost: seat.cost, buy: () => shisha.buySeat(s) });
    const vip = shisha.nextVip(s);
    if (vip && tier >= 2) out.push({ label: 'bar:vip', cur: 'puffs', cost: vip, buy: () => shisha.buyVip(s) });
    const waiter = shisha.nextWaiter(s);
    if (waiter && waiter.tier <= tier) out.push({ label: 'bar:waiter', cur: 'puffs', cost: waiter.cost, buy: () => shisha.hireWaiter(s) });
    for (const u of SHISHA_UPGRADES) {
      if (shisha.upgradeShown(s, u.id) && b.upg[u.id] < u.max)
        out.push({ label: `bar:upg:${u.id}`, cur: 'puffs', cost: shisha.upgradeCost(u.id, b.upg[u.id]), buy: () => shisha.buyUpgrade(s, u.id) });
    }
    out.push({ label: 'bar:coal', cur: 'puffs', cost: shisha.coalCost(s, 1), buy: () => shisha.buyCoal(s, 1) });
    return out;
  },
  tally(s, add) {
    const b = s.games.shisha;
    const tier = shisha.tierOf(s);
    for (const f of FLAVORS) add(shisha.isLearned(s, f.id), 'puffs', shisha.learnCost(f), shisha.isAvailable(s, f));
    PIPES.slice(1).forEach((p, i) => add(b.pipe > i, 'puffs', shisha.nextPipe(s)?.i === i + 1 ? shisha.nextPipe(s)!.cost : null, p.tier <= tier));
    const seat = shisha.nextSeat(s);
    add(b.seats > 2, 'puffs', seat?.cost ?? null, !!seat && seat.tier <= tier);
    add(b.vipSeats > 0, 'puffs', shisha.nextVip(s), tier >= 2);
    const waiter = shisha.nextWaiter(s);
    add(b.waiters > 0, 'puffs', waiter?.cost ?? null, !!waiter && waiter.tier <= tier);
    add(b.coal > 0, 'puffs', shisha.coalCost(s, 1));
    for (const u of SHISHA_UPGRADES) add(b.upg[u.id] > 0, 'puffs', shisha.upgradeCost(u.id, 0), shisha.upgradeShown(s, u.id));
  },
  // The semi-idle player serves a few customers at each check-in.
  checkIn(s, ctx) {
    if (ctx.focus) shisha.puffPuffPass(s);
    if (!ctx.bot.active) for (let k = 0; k < 4; k++) shisha.waiterAct(s);
  },
  // The active player handles one customer every 1.5s.
  tick(s, ctx) {
    if (!ctx.bot.active || ctx.t < (ctx.mem.nextBar ?? 0)) return;
    shisha.waiterAct(s);
    ctx.mem.nextBar = ctx.t + 1.5;
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('bar:learn') || label === 'bar:pipe' || label === 'bar:waiter' || label === 'bar:vip')
      ctx.stamp(
        `${label} (${fmt(shisha.fullBarRate(s))} 💨/s full, ${s.games.shisha.seats}+${s.games.shisha.vipSeats} seats, ${s.games.shisha.waiters} waiters, served ${s.games.shisha.served} lost ${s.games.shisha.lost}, bar boost ×${fmt(incomeMult(s, 'shisha'))})`,
      );
  },
  summary: (s) => {
    const b = s.games.shisha;
    return `puffs=${fmt(s.lifetime.puffs)} seats=${b.seats}+${b.vipSeats} waiters=${b.waiters} pipe=${b.pipe} coal=${b.coal} barUpg=${JSON.stringify(b.upg)} menu=${b.learned.join(',')} served=${b.served} lost=${b.lost}`;
  },
};
