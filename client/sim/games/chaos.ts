import { ARENAS, BULK, CHANNEL, CHAOS_UPGRADES, HUNT_PLACES, ITEMS, PRESS_PER_SEC, REORDER_PER_SEC, TIV, WORD } from '../../src/minigames/chaos/config';
import * as ch from '../../src/minigames/chaos/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame } from '../bot';

/** Each shop on the way to a new item takes about this long, and nothing else gets tapped meanwhile. */
const PLACE_SEC = 3;

/**
 * Idan's Chaos Factory. Idan eats by himself; the players keep the shelves stocked and the Send
 * button hot. The active one has a thumb on Send (3 presses a second, only while this is the newest
 * game) and reorders an empty shelf about once a second with the other, the best item first. The
 * semi-idle one reorders every empty shelf at each check-in and never presses. Finding an item
 * costs a few seconds per shop of doing neither.
 */
export const chaosSim: SimGame = {
  id: 'chaos',
  options(s) {
    const p = s.games.chaos;
    const tier = ch.tierOf(s);
    const out: Option[] = [];
    const next = p.draft ? null : ch.nextItem(s);
    if (next?.open) out.push({ label: `chaos:find:${next.def.id}`, cur: 'chaos', cost: next.cost, buy: () => ch.findItem(s) });
    const ladder = (label: string, rung: ch.NextRung | null, buy: () => boolean) => {
      if (rung && rung.tier <= tier) out.push({ label, cur: 'chaos', cost: rung.cost, buy });
    };
    ladder('chaos:bulk', ch.nextBulk(s), () => ch.buyBulk(s));
    ladder('chaos:tiv', ch.nextTiv(s), () => ch.buyTiv(s));
    ladder('chaos:arena', ch.nextArena(s), () => ch.buyArena(s));
    ladder('chaos:channel', ch.nextChannel(s), () => ch.buyChannel(s));
    ladder('chaos:word', ch.nextWord(s), () => ch.buyWord(s));
    for (const u of CHAOS_UPGRADES)
      if (ch.upgradeShown(s, u.id) && p.upg[u.id] < u.max) out.push({ label: `chaos:upg:${u.id}`, cur: 'chaos', cost: ch.upgradeCost(u.id, p.upg[u.id]), buy: () => ch.buyUpgrade(s, u.id) });
    if (ch.servingOpen(s)) out.push({ label: 'chaos:serving', cur: 'chaos', cost: ch.servingCost(s, 1), buy: () => ch.buyServing(s, 1) });
    return out;
  },
  tally(s, add) {
    const p = s.games.chaos;
    const tier = ch.tierOf(s);
    const next = ch.nextItem(s);
    ITEMS.slice(1).forEach((d) => add(!!p.owned[d.id], 'chaos', next?.def.id === d.id ? next.cost : null, d.tier <= tier));
    const bulk = ch.nextBulk(s);
    BULK.slice(1).forEach((x, i) => add(p.bulk > i, 'chaos', bulk?.i === i + 1 ? bulk.cost : null, x.tier <= tier));
    const tiv = ch.nextTiv(s);
    TIV.slice(1).forEach((x, i) => add(p.tiv > i, 'chaos', tiv?.i === i + 1 ? tiv.cost : null, x.tier <= tier));
    const arena = ch.nextArena(s);
    ARENAS.slice(1).forEach((x, i) => add(p.arena > i, 'chaos', arena?.i === i + 1 ? arena.cost : null, x.tier <= tier));
    const channel = ch.nextChannel(s);
    CHANNEL.forEach((x, i) => add(p.channel > i, 'chaos', channel?.i === i + 1 ? channel.cost : null, x.tier <= tier));
    const word = ch.nextWord(s);
    WORD.forEach((x, i) => add(p.word > i, 'chaos', word?.i === i + 1 ? word.cost : null, x.tier <= tier));
    for (const u of CHAOS_UPGRADES) add(p.upg[u.id] > 0, 'chaos', ch.upgradeCost(u.id, 0), ch.upgradeShown(s, u.id));
    add(p.serving > 0, 'chaos', ch.servingOpen(s) ? ch.servingCost(s, 1) : null, ch.servingOpen(s));
  },
  tick(s, ctx) {
    const p = s.games.chaos;
    const mem = ctx.mem;
    const checkIn = ctx.sinceCheck >= 0 && ctx.sinceCheck < ctx.dt;
    // The first item is free to go and find.
    if (!p.draft && !ch.ownedIds(s).length) ch.findItem(s);
    if (p.draft) {
      // The shops cover the fridge and the phone. The semi-idle player spends a whole visit on them.
      if (ctx.bot.active) {
        mem.find = (mem.find ?? 0) + ctx.dt;
        if (mem.find >= PLACE_SEC * HUNT_PLACES[ITEMS.findIndex((d) => d.id === p.draft)]) {
          ch.stockDraft(s);
          mem.find = 0;
        }
      } else if (checkIn) ch.stockDraft(s);
      mem.re = 0;
      mem.taps = 0;
      return;
    }
    if (!ctx.bot.active) {
      if (checkIn) for (const d of ITEMS) ch.reorder(s, d.id);
      return;
    }
    // Reorders aren't saved up: a thumb that had nothing to tap has gained nothing.
    let re = Math.min(1, (mem.re ?? 0) + REORDER_PER_SEC * ctx.dt);
    for (let i = ITEMS.length - 1; i >= 0 && re >= 1; i--) if (ch.reorder(s, ITEMS[i].id)) re--;
    mem.re = re;
    if (!ctx.focus) return;
    let taps = (mem.taps ?? 0) + PRESS_PER_SEC * ctx.dt;
    for (; taps >= 1; taps--) ch.press(s);
    mem.taps = taps;
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('chaos:find') || label === 'chaos:bulk' || label === 'chaos:tiv' || label === 'chaos:arena' || label === 'chaos:channel' || label === 'chaos:word')
      ctx.stamp(`${label} (${fmt(ch.handRate(s))} 👾/s by hand, auto ${fmt(ch.autoRate(s))}, power ${fmt(ch.power(s))}, ${fmt(ch.lifetimeUnits(s))} units, chaos boost ×${fmt(incomeMult(s, 'chaos'))})`);
  },
  report: (s) => {
    const p = s.games.chaos;
    return `chaos: ${fmt(ch.handRate(s))} 👾/s by hand, auto ${fmt(ch.autoRate(s))}, ${fmt(ch.lifetimeUnits(s))} units, ${ch.ownedIds(s).length} items (power ${fmt(ch.power(s))}), bulk ${p.bulk}, tiv ${p.tiv}, arena ${p.arena}, channel ${p.channel}, word ${p.word}, serving ${p.serving}, upg ${JSON.stringify(p.upg)}`;
  },
  summary: (s) => {
    const p = s.games.chaos;
    return `chaos=${fmt(s.lifetime.chaos)} items=${ch.ownedIds(s).length} bulk=${p.bulk} tiv=${p.tiv} arena=${p.arena} channel=${p.channel} word=${p.word} serving=${p.serving} chaosUpg=${JSON.stringify(p.upg)} presses=${p.presses} fires=${p.fires} orders=${p.orders}`;
  },
};
