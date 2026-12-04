import { AMIT_UPGRADES, ARTS } from '../../src/minigames/gallery/config';
import * as gal from '../../src/minigames/gallery/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame } from '../bot';

export const gallerySim: SimGame = {
  id: 'gallery',
  options(s) {
    const g = s.games.gallery;
    const out: Option[] = [];
    for (const a of ARTS) {
      if (!gal.isLearned(s, a.id) && gal.isAvailable(s, a)) out.push({ label: `gal:learn:${a.id}`, cur: 'inspiration', cost: gal.learnCost(a), buy: () => gal.learn(s, a.id) });
    }
    g.frames.forEach((f, i) => {
      if (f.art) out.push({ label: `gal:gild:${i}`, cur: 'inspiration', cost: gal.gildCost(s, i, 1), buy: () => gal.gild(s, i, 1) });
    });
    const fr = gal.nextFrame(s);
    if (fr && fr.tier <= gal.tierOf(s)) out.push({ label: 'gal:frame', cur: 'inspiration', cost: fr.cost, buy: () => gal.buyFrame(s) });
    for (const u of AMIT_UPGRADES) {
      if (u.tier <= gal.tierOf(s) && g.upg[u.id] < u.max)
        out.push({ label: `gal:upg:${u.id}`, cur: 'inspiration', cost: gal.upgradeCost(u.id, g.upg[u.id]), buy: () => gal.buyUpgrade(s, u.id) });
    }
    return out;
  },
  tally(s, add) {
    const g = s.games.gallery;
    for (const a of ARTS) add(gal.isLearned(s, a.id), 'inspiration', gal.learnCost(a), gal.isAvailable(s, a));
    const fr = gal.nextFrame(s);
    add(g.frames.length > 1, 'inspiration', fr?.cost ?? null, !!fr && fr.tier <= gal.tierOf(s));
    for (const u of AMIT_UPGRADES) add(g.upg[u.id] > 0, 'inspiration', gal.upgradeCost(u.id, 0), u.tier <= gal.tierOf(s));
  },
  // Paint the best design you know into the weakest frame (painting takes a while).
  checkIn(s, ctx) {
    if (ctx.focus) gal.openingNight(s);
    if (ctx.t < (ctx.mem.paintFreeAt ?? 0)) return;
    const best = gal.bestLearned(s);
    const q = ctx.bot.active ? 0.9 : 0.8;
    const g = s.games.gallery;
    const worth = (i: number) => (g.frames[i].art ? gal.paintingUnits(s, g.frames[i].art!, g.frames[i].q) : 0);
    const i = g.frames.map((_, j) => j).sort((a, b) => worth(a) - worth(b))[0];
    if (worth(i) < gal.paintingUnits(s, best.id, q)) {
      gal.hang(s, i, best.id, q);
      ctx.mem.paintFreeAt = ctx.t + best.drawing.strokes.length * (ctx.bot.active ? 4 : 8);
    }
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('gal:learn') || label === 'gal:frame')
      ctx.stamp(`${label} (${fmt(gal.inspirationRate(s))} ✨/s, ${s.games.gallery.frames.length} frames, gallery boost ×${fmt(incomeMult(s, 'gallery'))})`);
  },
  summary: (s) => `inspiration=${fmt(s.lifetime.inspiration)} frames=${s.games.gallery.frames.map((f) => `${f.art}:${f.level}`).join(',')} upg=${JSON.stringify(s.games.gallery.upg)}`,
};
