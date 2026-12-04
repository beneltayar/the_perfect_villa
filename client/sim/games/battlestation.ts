import { BS_UPGRADES, PARTS, partDef } from '../../src/minigames/battlestation/config';
import * as bs from '../../src/minigames/battlestation/logic';
import { DX, DY, opposite } from '../../src/minigames/battlestation/shapes';
import { fmt } from '../../src/engine/format';
import type { GameState } from '../../src/engine/state';
import type { SimGame } from '../bot';

/** Board sockets a part would cover without plugging into (wasted). */
function blocked(s: GameState, id: string, x: number, y: number, rot: number): number {
  const L = bs.layout(s);
  const sh = bs.shapeOf(id, rot);
  const plugs = new Set(sh.ports.map((p) => `${p.x},${p.y},${p.d}`));
  let n = 0;
  for (const [cx, cy] of sh.cells) {
    for (let d = 0; d < 4; d++) {
      const bx = x + cx + DX[d];
      const by = y + cy + DY[d];
      if (L.sockets.has(`${bx},${by},${opposite(d as 0)}`) && !plugs.has(`${cx},${cy},${d}`)) n++;
    }
  }
  return n;
}

/**
 * Unplug the whole rig and rebuild it greedily. Parts can't be sold, so owned spares go in first
 * (free) and new parts are only bought when they cost at most half the Bits on hand.
 */
function rebuild(s: GameState): void {
  for (const it of bs.placed(s)) if (it.placed) bs.unplug(s, it.uid);
  const affordable = (p: (typeof PARTS)[number]) => !!bs.spareOf(s, p.id) || (bs.canBuy(s, p) && bs.priceOf(s, p).lte(s.currencies.bits.div(2)));
  const { w, h } = bs.benchSize(s);
  const boards = PARTS.filter((p) => p.kind === 'board' && affordable(p)).sort((a, c) => c.power - a.power);
  for (const bd of boards) {
    const spot = bs.findSpot(s, bd.id, 0, w / 2 - bs.shapeOf(bd.id, 0).w / 2, h / 2 - bs.shapeOf(bd.id, 0).h / 2);
    if (!spot) continue;
    const it = bs.spareOf(s, bd.id) ?? bs.buyPart(s, bd.id)!;
    bs.placeItem(s, it.uid, spot.x, spot.y, spot.rot);
    break;
  }
  if (!bs.boardItem(s)) return;
  const b = s.games.battlestation;
  for (let i = 0; i < 80; i++) {
    const base = bs.rigPower(s);
    let best: { id: string; x: number; y: number; rot: number; power: number; spare: boolean } | null = null;
    for (const p of PARTS) {
      if (p.kind === 'board' || !affordable(p)) continue;
      const spare = !!bs.spareOf(s, p.id);
      const spots = bs.validSpots(s, p.id);
      if (!spots.length) continue;
      const cands = p.kind === 'cooler' ? spots : [spots.sort((a, c) => blocked(s, p.id, a.x, a.y, a.rot) - blocked(s, p.id, c.x, c.y, c.rot))[0]];
      for (const sp of cands) {
        b.items.push({ uid: -1, id: p.id, paid: bs.priceOf(s, p), placed: true, ...sp });
        const power = bs.rigPower(s);
        b.items.pop();
        if (!best || power > best.power * 1.0001 || (power >= best.power * 0.9999 && spare && !best.spare)) best = { id: p.id, ...sp, power, spare };
      }
    }
    if (!best || best.power <= base * 1.001) break;
    const it = bs.spareOf(s, best.id) ?? bs.buyPart(s, best.id)!;
    bs.placeItem(s, it.uid, best.x, best.y, best.rot);
  }
}

export const battlestationSim: SimGame = {
  id: 'battlestation',
  options(s) {
    const b = s.games.battlestation;
    return [
      ...(bs.benchMaxed(s) ? [] : [{ label: 'bs:bench', cur: 'bits' as const, cost: bs.benchCost(s), buy: () => bs.buyBench(s) }]),
      ...BS_UPGRADES.filter((u) => u.tier <= bs.tierOf(s) && b.upg[u.id] < u.max).map((u) => ({
        label: `bs:upg:${u.id}`,
        cur: 'bits' as const,
        cost: bs.upgradeCost(s, u.id),
        buy: () => bs.buyUpgrade(s, u.id),
      })),
    ];
  },
  tally(s, add) {
    const b = s.games.battlestation;
    for (const p of PARTS) add(b.items.some((i) => i.id === p.id), 'bits', bs.priceOf(s, p), bs.canBuy(s, p));
    add(b.bench > 0, 'bits', bs.benchCost(s, 0));
    for (const u of BS_UPGRADES) add(b.upg[u.id] > 0, 'bits', bs.upgradeCost(s, u.id, 0), u.tier <= bs.tierOf(s));
  },
  checkIn(s, ctx) {
    if (ctx.focus) bs.wifiSurge(s);
  },
  // Rebuild the rig when there's meaningfully more to spend (or a new part model arrived).
  tick(s, ctx) {
    const m = ctx.mem;
    if (ctx.t < (m.nextRebuild ?? 0)) return;
    const worth = s.currencies.bits.toNumber();
    if (worth > (m.rebuildBits ?? 0) * 1.5) {
      const models = PARTS.filter((p) => bs.isUnlocked(s, p)).length;
      rebuild(s);
      m.rebuildBits = worth;
      if (models !== (m.lastModels ?? -1)) {
        m.lastModels = models;
        const top = bs.placed(s).map((i) => partDef(i.id).name);
        ctx.stamp(`rig: ${fmt(bs.bitsRate(s))} 💾/s · bench ${bs.benchSize(s).w}×${bs.benchSize(s).h} · ${top.join(', ')}`);
      }
    }
    m.nextRebuild = ctx.t + Math.max(ctx.bot.checkEvery, 20);
  },
  summary: (s) => `bits=${fmt(s.lifetime.bits)} bench=${s.games.battlestation.bench} rig=${fmt(bs.rigPower(s))} bitsExp=${bs.exportMult(s).toFixed(1)}`,
};
