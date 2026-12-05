import { CARTOONS, CRIT_CHANCE, FASHION, OFFICE, PLANS, STK_UPGRADES } from '../../src/minigames/stickers/config';
import * as stk from '../../src/minigames/stickers/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { GameState } from '../../src/engine/state';
import type { Option, SimCtx, SimGame } from '../bot';

/** Every 25th tap is "Forwarded many times": the same average as the dice, without rolling them. */
function roll(ctx: SimCtx): number {
  const n = (ctx.mem.n ?? 0) + 1;
  ctx.mem.n = n;
  return n % Math.round(1 / CRIT_CHANCE) === 0 ? 0 : 0.5;
}

/** One tap: save the new sticker if one is waiting (the first one is free to make), otherwise send the next one. */
function oneTap(s: GameState, ctx: SimCtx): void {
  if (!s.games.stickers.draft && !stk.ownedIds(s).length) stk.createSticker(s);
  if (s.games.stickers.draft) stk.sendDraft(s);
  else stk.tap(s, roll(ctx));
}

/**
 * Tal's Sticker Factory. The active player taps about 3 times a second; the semi-idle one sends a
 * few at each check-in. Both fire Spam Session when its meter is full, only while this is the
 * newest game, and both send Tal's message when its box is full.
 */
export const stickersSim: SimGame = {
  id: 'stickers',
  options(s) {
    const p = s.games.stickers;
    const tier = stk.tierOf(s);
    const out: Option[] = [];
    const next = p.draft ? null : stk.nextSticker(s);
    if (next?.open) out.push({ label: `stickers:create:${next.def.id}`, cur: 'sent', cost: next.cost, buy: () => stk.createSticker(s) });
    const plan = stk.nextPlan(s);
    if (plan && plan.tier <= tier) out.push({ label: 'stickers:plan', cur: 'sent', cost: plan.cost, buy: () => stk.buyPlan(s) });
    const look = stk.nextFashion(s);
    if (look && look.tier <= tier) out.push({ label: 'stickers:fashion', cur: 'sent', cost: look.cost, buy: () => stk.buyFashion(s) });
    const off = stk.nextOffice(s);
    if (off && off.tier <= tier) out.push({ label: 'stickers:office', cur: 'sent', cost: off.cost, buy: () => stk.buyOffice(s) });
    for (const u of STK_UPGRADES)
      if (stk.upgradeShown(s, u.id) && p.upg[u.id] < stk.upgradeMax(s, u.id))
        out.push({ label: `stickers:upg:${u.id}`, cur: 'sent', cost: stk.upgradeCost(u.id, p.upg[u.id]), buy: () => stk.buyUpgrade(s, u.id) });
    return out;
  },
  tally(s, add) {
    const p = s.games.stickers;
    const tier = stk.tierOf(s);
    const next = stk.nextSticker(s);
    [...CARTOONS.slice(1), ...stk.LEAK_DEFS].forEach((d) => add(!!p.owned[d.id], 'sent', next?.def.id === d.id ? next.cost : null, stk.packOpen(s, d.pack)));
    const plan = stk.nextPlan(s);
    PLANS.slice(1).forEach((x, i) => add(p.plan > i, 'sent', plan?.i === i + 1 ? plan.cost : null, x.tier <= tier));
    const look = stk.nextFashion(s);
    FASHION.slice(1).forEach((x, i) => add(p.fashion > i, 'sent', look?.i === i + 1 ? look.cost : null, x.tier <= tier));
    const off = stk.nextOffice(s);
    OFFICE.forEach((x, i) => add(p.office > i, 'sent', off?.i === i + 1 ? off.cost : null, x.tier <= tier));
    for (const u of STK_UPGRADES) add(p.upg[u.id] > 0, 'sent', stk.upgradeCost(u.id, 0), stk.upgradeShown(s, u.id));
  },
  tick(s, ctx) {
    if (ctx.bot.active) {
      let taps = (ctx.mem.taps ?? 0) + 3 * ctx.dt;
      for (; taps >= 1; taps--) oneTap(s, ctx);
      ctx.mem.taps = Math.min(taps, 3);
      if (ctx.focus) stk.spamSession(s);
      stk.sendMessage(s);
    } else if (ctx.sinceCheck >= 0 && ctx.sinceCheck < ctx.dt) {
      for (let k = 0; k < 10; k++) oneTap(s, ctx);
      if (ctx.focus) stk.spamSession(s);
      stk.sendMessage(s);
    }
    if (s.games.stickers.leak === 1 && !ctx.mem.leak) {
      ctx.mem.leak = 1;
      ctx.stamp(`stickers: the packs leaked (${fmt(stk.lifetimeUnits(s))} units sent)`);
    }
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('stickers:create') || label === 'stickers:plan' || label === 'stickers:office' || label === 'stickers:fashion')
      ctx.stamp(`${label} (${fmt(stk.handRate(s))} 💬/s by hand, auto ${fmt(stk.autoRate(s))}, power ${fmt(stk.power(s))}, stickers boost ×${fmt(incomeMult(s, 'stickers'))})`);
  },
  report: (s) => {
    const p = s.games.stickers;
    return `stickers: ${fmt(stk.handRate(s))} 💬/s by hand, auto ${fmt(stk.autoRate(s))}, ${fmt(stk.lifetimeUnits(s))} units sent, ${stk.ownedIds(s).length} stickers (power ${fmt(stk.power(s))}), plan ${p.plan}, look ${p.fashion}, office ${p.office}, upg ${JSON.stringify(p.upg)}, leak ${p.leak}`;
  },
  summary: (s) => {
    const p = s.games.stickers;
    return `sent=${fmt(s.lifetime.sent)} stickers=${stk.ownedIds(s).length} plan=${p.plan} look=${p.fashion} office=${p.office} stkUpg=${JSON.stringify(p.upg)} taps=${p.taps} spams=${p.spam.n} leak=${p.leak}`;
  },
};
