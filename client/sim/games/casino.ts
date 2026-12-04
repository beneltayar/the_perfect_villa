import { CASINO_UPGRADES, GENS } from '../../src/minigames/casino/config';
import * as casino from '../../src/minigames/casino/logic';
import { fmt } from '../../src/engine/format';
import type { GameState } from '../../src/engine/state';
import type { SimGame } from '../bot';

/** Basic strategy, simplified: hit below 17. */
function playHand(s: GameState) {
  if (!casino.deal(s)) return;
  const h = s.games.casino.hand;
  while (h.phase === 'player') {
    if (casino.handValue(h.player).total < 17) casino.hit(s);
    else casino.stand(s);
  }
}

export const casinoSim: SimGame = {
  id: 'casino',
  options(s) {
    const c = s.games.casino;
    return [
      ...GENS.filter((g) => casino.isGenAvailable(s, g.id)).map((g) => ({ label: `casino:${g.id}`, cur: 'chips' as const, cost: casino.genCost(s, g.id, 1), buy: () => casino.buyGen(s, g.id, 1) })),
      ...CASINO_UPGRADES.filter((u) => u.tier <= casino.tierOf(s) && c.upg[u.id] < u.max).map((u) => ({
        label: `casino:upg:${u.id}`,
        cur: 'chips' as const,
        cost: casino.upgradeCost(u.id, c.upg[u.id]),
        buy: () => casino.buyUpgrade(s, u.id),
      })),
    ];
  },
  tally(s, add) {
    const c = s.games.casino;
    for (const g of GENS) add(c.gens[g.id] > 0, 'chips', casino.genCost(s, g.id, 1), casino.isGenAvailable(s, g.id));
    for (const u of CASINO_UPGRADES) add(c.upg[u.id] > 0, 'chips', casino.upgradeCost(u.id, 0), u.tier <= casino.tierOf(s));
  },
  preTick(s, ctx) {
    if (!ctx.mem.betSet) {
      s.games.casino.betIdx = 1;
      ctx.mem.betSet = 1;
    }
    if (!ctx.bot.active || ctx.t < (ctx.mem.nextHand ?? 0)) return;
    ctx.mem.nextHand = ctx.t + ctx.bot.handEvery;
    playHand(s);
  },
  checkIn(s, ctx) {
    if (ctx.bot.active && casino.tierOf(s) >= 2 && s.games.casino.cigar.t <= 0) {
      if (!casino.lightCigar(s, 'cuban')) casino.lightCigar(s, 'cigarillo');
    }
  },
  summary: (s) => `chips=${fmt(s.lifetime.chips)} hands=${s.games.casino.handsPlayed}`,
};
