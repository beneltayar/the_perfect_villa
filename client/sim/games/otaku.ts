import { CATS, UPGRADES } from '../../src/minigames/otaku/config';
import * as otaku from '../../src/minigames/otaku/logic';
import { fmt } from '../../src/engine/format';
import type { SimGame } from '../bot';

export const otakuSim: SimGame = {
  id: 'otaku',
  options(s) {
    const o = s.games.otaku;
    return [
      ...CATS.filter((c) => otaku.isCatAvailable(s, c.id)).map((c) => ({ label: `otaku:${c.id}`, cur: 'sakura' as const, cost: otaku.shelfCost(s, c.id, 1), buy: () => otaku.buyShelf(s, c.id, 1) })),
      ...UPGRADES.filter((u) => u.tier <= otaku.tierOf(s) && o.upg[u.id] < u.max).map((u) => ({
        label: `otaku:upg:${u.id}`,
        cur: 'sakura' as const,
        cost: otaku.upgradeCost(u.id, o.upg[u.id]),
        buy: () => otaku.buyUpgrade(s, u.id),
      })),
    ];
  },
  tally(s, add) {
    const o = s.games.otaku;
    for (const c of CATS) add(o.shelves[c.id].owned > 0, 'sakura', otaku.shelfCost(s, c.id, 1), otaku.isCatAvailable(s, c.id));
    for (const u of UPGRADES) add(o.upg[u.id] > 0, 'sakura', otaku.upgradeCost(u.id, 0), u.tier <= otaku.tierOf(s));
  },
  checkIn(s, ctx) {
    if (ctx.t === 0) otaku.restock(s, 'manga');
    for (const c of CATS) if (s.games.otaku.shelves[c.id].owned > 0 && s.games.otaku.shelves[c.id].stock <= 0) otaku.restock(s, c.id);
    if (ctx.bot.active && otaku.canPreorder(s)) otaku.preorder(s);
  },
  summary: (s) => `sakura=${fmt(s.lifetime.sakura)}`,
};
