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
const affordable = (s: GameState, p: (typeof PARTS)[number]) => !!bs.spareOf(s, p.id) || (bs.canBuy(s, p) && bs.priceOf(s, p).lte(s.currencies.bits.div(2)));

function rebuild(s: GameState, boardId?: string): void {
  for (const it of bs.placed(s)) if (it.placed) bs.unplug(s, it.uid);
  const { w, h } = bs.benchSize(s);
  const boards = PARTS.filter((p) => p.kind === 'board' && affordable(s, p) && (!boardId || p.id === boardId)).sort((a, c) => c.power - a.power);
  for (const bd of boards) {
    const spot = bs.findSpot(s, bd.id, 0, w / 2 - bs.shapeOf(bd.id, 0).w / 2, h / 2 - bs.shapeOf(bd.id, 0).h / 2);
    if (!spot) continue;
    const it = bs.spareOf(s, bd.id) ?? bs.buyPart(s, bd.id)!;
    bs.placeItem(s, it.uid, spot.x, spot.y, spot.rot);
    break;
  }
  fill(s);
}

/** Add parts one at a time, always the one that raises output most, until nothing helps. */
export function fill(s: GameState): void {
  if (!bs.boardItem(s)) return;
  const b = s.games.battlestation;
  for (let i = 0; i < 80; i++) {
    const base = bs.rigPower(s);
    let best: { id: string; x: number; y: number; rot: number; power: number; spare: boolean } | null = null;
    for (const p of PARTS) {
      if (p.kind === 'board' || !affordable(s, p)) continue;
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

/**
 * What a good builder does after the quick build: move each part to the spot where it helps most
 * (a cooler next to the strongest chip, a chip next to a cooler), and take a part out for a
 * stronger one of the same kind when that fits better. Repeats until nothing improves.
 */
export function polish(s: GameState): void {
  const parts = () => bs.placed(s).filter((i) => partDef(i.id).kind !== 'board');
  for (let pass = 0; pass < 4; pass++) {
    let improved = false;
    for (const it of parts()) {
      const base = bs.rigPower(s);
      let best = { x: it.x, y: it.y, rot: it.rot, p: base };
      bs.unplug(s, it.uid);
      for (const sp of bs.validSpots(s, it.id)) {
        bs.placeItem(s, it.uid, sp.x, sp.y, sp.rot);
        const p = bs.rigPower(s);
        if (p > best.p * 1.0001) best = { ...sp, p };
        bs.unplug(s, it.uid);
      }
      bs.placeItem(s, it.uid, best.x, best.y, best.rot);
      if (best.p > base * 1.0001) improved = true;
    }
    for (const it of parts()) {
      const def = partDef(it.id);
      const base = bs.rigPower(s);
      const from = { x: it.x, y: it.y, rot: it.rot };
      bs.unplug(s, it.uid);
      let best: { id: string; x: number; y: number; rot: number; p: number } | null = null;
      for (const p of PARTS) {
        if (p.kind !== def.kind || p.id === def.id || !affordable(s, p)) continue;
        for (const sp of bs.validSpots(s, p.id)) {
          s.games.battlestation.items.push({ uid: -1, id: p.id, paid: bs.priceOf(s, p), placed: true, ...sp });
          const power = bs.rigPower(s);
          s.games.battlestation.items.pop();
          if (power > (best?.p ?? base) * 1.001) best = { id: p.id, ...sp, p: power };
        }
      }
      if (!best) {
        bs.placeItem(s, it.uid, from.x, from.y, from.rot);
        continue;
      }
      const add = bs.spareOf(s, best.id) ?? bs.buyPart(s, best.id)!;
      bs.placeItem(s, add.uid, best.x, best.y, best.rot);
      improved = true;
    }
    // Trade places: take two chips of the same kind off and put the stronger one back first,
    // so it gets the better spot (usually the one next to a cooler).
    const chips = parts().filter((i) => ['cpu', 'gpu'].includes(partDef(i.id).kind));
    for (const a of chips) {
      for (const b of chips) {
        if (a === b || !a.placed || !b.placed || partDef(a.id).kind !== partDef(b.id).kind || partDef(a.id).power <= partDef(b.id).power) continue;
        const base = bs.rigPower(s);
        const was = [a, b].map((i) => ({ i, x: i.x, y: i.y, rot: i.rot }));
        bs.unplug(s, a.uid);
        bs.unplug(s, b.uid);
        for (const it of [a, b]) {
          let best: { x: number; y: number; rot: number; p: number } | null = null;
          for (const sp of bs.validSpots(s, it.id)) {
            bs.placeItem(s, it.uid, sp.x, sp.y, sp.rot);
            const p = bs.rigPower(s);
            if (!best || p > best.p) best = { ...sp, p };
            bs.unplug(s, it.uid);
          }
          if (best) bs.placeItem(s, it.uid, best.x, best.y, best.rot);
        }
        if (bs.rigPower(s) > base * 1.0001) {
          improved = true;
          continue;
        }
        for (const it of [a, b]) bs.unplug(s, it.uid);
        for (const w of was) bs.placeItem(s, w.i.uid, w.x, w.y, w.rot);
      }
    }
    if (!improved) break;
  }
}

type Snapshot = { uid: number; placed: boolean; x: number; y: number; rot: number }[];
const snapshot = (s: GameState): Snapshot => s.games.battlestation.items.map(({ uid, placed, x, y, rot }) => ({ uid, placed, x, y, rot }));
function restore(s: GameState, snap: Snapshot): void {
  const at = new Map(snap.map((x) => [x.uid, x]));
  for (const it of s.games.battlestation.items) {
    const w = at.get(it.uid);
    Object.assign(it, w ? { placed: w.placed, x: w.x, y: w.y, rot: w.rot } : { placed: false });
  }
}

/**
 * The active (good) builder: try the quick build on each of the strongest boards it can use,
 * polish each, and keep the best rig, including the one already on the bench.
 */
export function buildWell(s: GameState): void {
  let best = { power: bs.rigPower(s), snap: snapshot(s) };
  const boards = PARTS.filter((p) => p.kind === 'board' && affordable(s, p))
    .sort((a, c) => c.power - a.power)
    .slice(0, 3);
  for (const bd of boards) {
    rebuild(s, bd.id);
    polish(s);
    const power = bs.rigPower(s);
    if (power > best.power) best = { power, snap: snapshot(s) };
  }
  restore(s, best.snap);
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
      if (ctx.bot.active) buildWell(s);
      else rebuild(s);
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
