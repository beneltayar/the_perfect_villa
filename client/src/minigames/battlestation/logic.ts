import { boostMult, fireBoost, tickBoost } from '../../engine/boost';
import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { spend } from '../../engine/wallet';
import { exportToOthers, standardExport } from '../../content/balance';
import {
  BITS_UNIT,
  BS_UPGRADES,
  PARTS,
  WORKBENCH,
  WORKBENCH_MAX_LEVEL,
  WORKBENCH_XL,
  partDef,
  workbenchSize,
  type BsUpgId,
  type PartDef,
} from './config';
import { DX, DY, opposite, parseShape, rotations, type Shape } from './shapes';
import type { Item } from './state';

export const tierOf = (s: GameState): number => s.tiers.battlestation ?? 0;
const bs = (s: GameState) => s.games.battlestation;

// ---------- shapes ----------

const shapeCache = new Map<string, Shape[]>();
/** The part's shape in a rotation (0..3 clockwise quarter turns). */
export function shapeOf(id: string, rot: number): Shape {
  let r = shapeCache.get(id);
  if (!r) {
    r = rotations(parseShape(partDef(id).art));
    shapeCache.set(id, r);
  }
  return r[((rot % 4) + 4) % 4];
}

// ---------- catalogue ----------

/** A price written in units (see BITS_UNIT), in Bits. */
export const units = (n: number): Decimal => D(BITS_UNIT).mul(n);

export const priceOf = (_s: GameState, p: PartDef): Decimal => units(p.price);

export function isUnlocked(s: GameState, p: PartDef): boolean {
  return tierOf(s) >= p.tier && s.lifetime.bits.gte(units(p.unlock));
}

/** The next part the supplier will stock (for the "coming soon" teaser). */
export function nextUnlock(s: GameState): PartDef | undefined {
  return PARTS.filter((p) => p.tier <= tierOf(s) && !isUnlocked(s, p)).sort((a, b) => a.unlock - b.unlock)[0];
}

// ---------- layout ----------

export const benchSize = (s: GameState) => workbenchSize(bs(s).bench);
export const placed = (s: GameState): Item[] => bs(s).items.filter((i) => i.placed);
export const boardItem = (s: GameState): Item | undefined => placed(s).find((i) => partDef(i.id).kind === 'board');

export interface Layout {
  w: number;
  h: number;
  /** uid occupying each cell (y * w + x), 0 if empty. */
  occ: number[];
  /** Board sockets by "x,y,d". */
  sockets: Map<string, string>;
}

const key = (x: number, y: number, d: number) => `${x},${y},${d}`;

export function layout(s: GameState, ignoreUid = 0): Layout {
  const { w, h } = benchSize(s);
  const occ = new Array<number>(w * h).fill(0);
  const sockets = new Map<string, string>();
  for (const it of placed(s)) {
    if (it.uid === ignoreUid) continue;
    const sh = shapeOf(it.id, it.rot);
    for (const [cx, cy] of sh.cells) {
      const x = it.x + cx;
      const y = it.y + cy;
      if (x >= 0 && y >= 0 && x < w && y < h) occ[y * w + x] = it.uid;
    }
    if (partDef(it.id).kind === 'board') {
      for (const p of sh.ports) sockets.set(key(it.x + p.x, it.y + p.y, p.d), p.t);
    }
  }
  return { w, h, occ, sockets };
}

export interface Fit {
  ok: boolean;
  reason?: string;
  /** Plugs that matched a socket (for highlighting). */
  matched: number;
}

/** Can part `id` go at (x, y) with rotation `rot`? */
export function checkFit(s: GameState, id: string, x: number, y: number, rot: number, L = layout(s)): Fit {
  const def = partDef(id);
  const sh = shapeOf(id, rot);
  for (const [cx, cy] of sh.cells) {
    const gx = x + cx;
    const gy = y + cy;
    if (gx < 0 || gy < 0 || gx >= L.w || gy >= L.h) return { ok: false, reason: "Doesn't fit on the workbench", matched: 0 };
    if (L.occ[gy * L.w + gx]) return { ok: false, reason: 'Something is in the way', matched: 0 };
  }
  if (def.kind === 'board') {
    return L.sockets.size ? { ok: false, reason: 'Only one motherboard per rig', matched: 0 } : { ok: true, matched: 0 };
  }
  if (!L.sockets.size) return { ok: false, reason: 'Place a motherboard first', matched: 0 };
  let matched = 0;
  for (const p of sh.ports) {
    const bx = x + p.x + DX[p.d];
    const by = y + p.y + DY[p.d];
    if (L.sockets.get(key(bx, by, opposite(p.d))) === p.t) matched++;
  }
  if (matched < sh.ports.length) {
    const need = sh.ports.length;
    return { ok: false, reason: need > 1 ? `${matched}/${need} plugs on matching sockets` : 'The plug needs a matching socket', matched };
  }
  return { ok: true, matched };
}

/** Every valid spot for a part, as {x, y, rot}. */
export function validSpots(s: GameState, id: string, rots: number[] = [0, 1, 2, 3]): { x: number; y: number; rot: number }[] {
  const L = layout(s);
  const out: { x: number; y: number; rot: number }[] = [];
  for (const rot of rots) {
    const sh = shapeOf(id, rot);
    for (let y = 0; y <= L.h - sh.h; y++) {
      for (let x = 0; x <= L.w - sh.w; x++) {
        if (checkFit(s, id, x, y, rot, L).ok) out.push({ x, y, rot });
      }
    }
  }
  return out;
}

/** A valid spot near (nx, ny), trying the given rotation first. */
export function findSpot(s: GameState, id: string, rot = 0, nx = 0, ny = 0): { x: number; y: number; rot: number } | null {
  const order = [rot, rot + 1, rot + 2, rot + 3].map((r) => r % 4);
  for (const r of order) {
    const spots = validSpots(s, id, [r]);
    if (spots.length) {
      spots.sort((a, b) => Math.hypot(a.x - nx, a.y - ny) - Math.hypot(b.x - nx, b.y - ny));
      return spots[0];
    }
  }
  return null;
}

// ---------- owning parts ----------

/** Parts can't be sold: a spare copy has to be used before another can be bought, and the free starter parts come one each. */
export const canBuy = (s: GameState, def: PartDef): boolean =>
  isUnlocked(s, def) && !spareOf(s, def.id) && !(def.price === 0 && ownedCount(s, def.id) > 0);

export function buyPart(s: GameState, id: string): Item | null {
  const def = partDef(id);
  if (!canBuy(s, def)) return null;
  const cost = priceOf(s, def);
  if (!spend(s, 'bits', cost)) return null;
  const b = bs(s);
  const it: Item = { uid: b.nextUid++, id, paid: cost, placed: false, x: 0, y: 0, rot: 0 };
  b.items.push(it);
  if (!b.seen.includes(id)) b.seen.push(id);
  return it;
}

const itemByUid = (s: GameState, uid: number) => bs(s).items.find((i) => i.uid === uid);

export function placeItem(s: GameState, uid: number, x: number, y: number, rot: number): boolean {
  const it = itemByUid(s, uid);
  if (!it || it.placed) return false;
  if (!checkFit(s, it.id, x, y, rot).ok) return false;
  Object.assign(it, { placed: true, x, y, rot: ((rot % 4) + 4) % 4 });
  bs(s).notice = '';
  return true;
}

/**
 * When an update reshapes a part, a saved rig can hold parts that no longer fit (a board too big
 * for its spot, a plug that lost its socket). Nothing is lost: those parts go back to the bin and
 * Benel says so. Returns how many parts were unplugged.
 */
export function repairRig(s: GameState): number {
  const board = boardItem(s);
  let n = 0;
  if (board) {
    const { w, h } = benchSize(s);
    const off = shapeOf(board.id, board.rot).cells.some(([cx, cy]) => board.x + cx < 0 || board.y + cy < 0 || board.x + cx >= w || board.y + cy >= h);
    if (off) {
      n = placed(s).length;
      unplug(s, board.uid);
    }
  }
  // Take every part off, then put each back in its saved spot, in order: the first of two
  // overlapping parts keeps its place.
  const parts = placed(s).filter((it) => partDef(it.id).kind !== 'board');
  for (const it of parts) it.placed = false;
  for (const it of parts) {
    if (checkFit(s, it.id, it.x, it.y, it.rot).ok) it.placed = true;
    else n++;
  }
  if (n) bs(s).notice = `I redesigned some parts, so ${n === 1 ? 'one part' : `${n} parts`} went back to your bin. Plug ${n === 1 ? 'it' : 'them'} back in!`;
  return n;
}

/** Saves already checked for parts that no longer fit (once per loaded save). */
const repaired = new WeakSet<GameState>();

/** Take a part off the workbench into the bin. Unplugging the board unplugs everything. */
export function unplug(s: GameState, uid: number): void {
  const it = itemByUid(s, uid);
  if (!it || !it.placed) return;
  if (partDef(it.id).kind === 'board') for (const p of bs(s).items) p.placed = false;
  else it.placed = false;
}

/** Sell for a full refund. */
export const ownedCount = (s: GameState, id: string): number => bs(s).items.filter((i) => i.id === id).length;
export const binItems = (s: GameState): Item[] => bs(s).items.filter((i) => !i.placed);
/** An owned copy of this part that isn't plugged in (use it before buying another). */
export const spareOf = (s: GameState, id: string): Item | undefined => bs(s).items.find((i) => i.id === id && !i.placed);

// ---------- stats & income ----------

export interface RigStats {
  compute: number;
  memory: number;
  graphics: number;
  storage: number;
  fpga: number;
  bus: number;
  net: number;
  /** Distinct part models in the rig (RGB Lighting). */
  models: number;
  /** Cooler multiplier per CPU/GPU uid. */
  cooled: Map<number, number>;
}

export const coolerMult = (s: GameState, def: PartDef): number => 1 + def.power * (1 + 0.25 * bs(s).upg.paste);

/**
 * The rig only changes when a part is placed, moved or unplugged, the bench grows, or Thermal
 * Paste levels up, but income asks for its stats many times a second (every game's import boost
 * reads the Battlestation's export). Remember the last answer for that exact rig.
 */
let rigCache: { key: string; st: RigStats } | null = null;
const rigKey = (s: GameState): string =>
  `${bs(s).bench}|${bs(s).upg.paste}|` + bs(s).items.map((i) => (i.placed ? `${i.uid}:${i.id}:${i.x}:${i.y}:${i.rot}` : '')).join(',');

export function rigStats(s: GameState): RigStats {
  const key = rigKey(s);
  if (rigCache?.key === key) return rigCache.st;
  const st = computeRigStats(s);
  rigCache = { key, st };
  return st;
}

function computeRigStats(s: GameState): RigStats {
  const items = placed(s);
  const st: RigStats = { compute: 0, memory: 0, graphics: 0, storage: 0, fpga: 1, bus: 0, net: 0, models: 0, cooled: new Map() };
  if (!boardItem(s)) return st;
  const L = layout(s);
  const kindOf = new Map(items.map((i) => [i.uid, partDef(i.id).kind]));
  // Coolers boost every CPU and GPU they share an edge with.
  for (const it of items) {
    const def = partDef(it.id);
    if (def.kind !== 'cooler') continue;
    const touched = new Set<number>();
    for (const [cx, cy] of shapeOf(it.id, it.rot).cells) {
      for (let d = 0; d < 4; d++) {
        const x = it.x + cx + DX[d];
        const y = it.y + cy + DY[d];
        if (x < 0 || y < 0 || x >= L.w || y >= L.h) continue;
        const u = L.occ[y * L.w + x];
        const k = kindOf.get(u);
        if (u && u !== it.uid && (k === 'cpu' || k === 'gpu')) touched.add(u);
      }
    }
    for (const u of touched) st.cooled.set(u, (st.cooled.get(u) ?? 1) * coolerMult(s, def));
  }
  for (const it of items) {
    const def = partDef(it.id);
    const c = st.cooled.get(it.uid) ?? 1;
    if (def.kind === 'board') st.bus = def.power;
    else if (def.kind === 'cpu') st.compute += def.power * c;
    else if (def.kind === 'ram') st.memory += def.power;
    else if (def.kind === 'gpu') st.graphics += def.power * c;
    else if (def.kind === 'storage') st.storage += def.power;
    else if (def.kind === 'fpga') st.fpga *= def.power;
    else if (def.kind === 'nic') st.net += def.power;
  }
  st.models = new Set(items.map((i) => i.id)).size;
  return st;
}

export const rgbMult = (s: GameState, st: RigStats): number => 1 + 0.03 * bs(s).upg.rgb * st.models;
export const overclockMult = (s: GameState): number => 1.25 ** bs(s).upg.overclock;

/** The rig's Bits/s before outside boosts. */
export function rigPower(s: GameState, st = rigStats(s)): number {
  return (
    st.compute *
    overclockMult(s) *
    (1 + st.memory) *
    (1 + st.graphics) *
    (1 + st.storage) *
    st.fpga *
    st.bus *
    rgbMult(s, st)
  );
}

export const bitsRate = (s: GameState): Decimal => D(rigPower(s)).mul(incomeMult(s, 'battlestation')).mul(surgeMult(s));

/** WiFi Surge: Benel reboots the router and every Bit flows twice as fast for a while. */
export const surgeMult = (s: GameState): number => boostMult(bs(s).surge);
export const wifiSurge = (s: GameState): boolean => fireBoost(bs(s).surge);

// ---------- upgrades ----------

export const benchCost = (s: GameState, level = bs(s).bench): Decimal =>
  level >= WORKBENCH_XL.from
    ? units(WORKBENCH_XL.base * WORKBENCH_XL.growth ** (level - WORKBENCH_XL.from))
    : units(WORKBENCH.base * Math.exp(WORKBENCH.a * level + WORKBENCH.b * level * level));
/** The biggest bench for now: 16×16 until tier 3 (Quantum Computing) opens the last levels. */
export const benchCap = (s: GameState): number => (tierOf(s) >= 3 ? WORKBENCH_MAX_LEVEL : WORKBENCH_XL.from);
export const benchMaxed = (s: GameState): boolean => bs(s).bench >= benchCap(s);

export function buyBench(s: GameState): boolean {
  if (benchMaxed(s) || !spend(s, 'bits', benchCost(s))) return false;
  bs(s).bench++;
  return true;
}

const upgDef = (id: BsUpgId) => BS_UPGRADES.find((u) => u.id === id)!;
export const upgradeCost = (s: GameState, id: BsUpgId, level = bs(s).upg[id]): Decimal =>
  units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export function buyUpgrade(s: GameState, id: BsUpgId): boolean {
  const u = upgDef(id);
  const level = bs(s).upg[id];
  if (level >= u.max || tierOf(s) < u.tier) return false;
  if (!spend(s, 'bits', upgradeCost(s, id, level))) return false;
  bs(s).upg[id] = level + 1;
  return true;
}

// ---------- tick ----------

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  if (!repaired.has(s)) {
    repaired.add(s);
    repairRig(s);
  }
  const income = bitsRate(s).mul(dt);
  if (income.gt(0)) ctx.earn('bits', income);
  tickBoost(bs(s).surge, dt);
}

/** Export power: lifetime Bits, amplified by network cards. */
export const exportMult = (s: GameState): number => {
  // Measured in units, so opening the game doesn't hand everyone a huge boost on day one.
  const base = standardExport(s.lifetime.bits.div(BITS_UNIT));
  return 1 + (base - 1) * (1 + rigStats(s).net);
};

export const battlestationModule: MinigameModule = {
  id: 'battlestation',
  tick,
  // Benel's rig runs everyone's spreadsheets (VISION §6).
  exports: (s) => {
    const m = exportMult(s);
    return exportToOthers('battlestation', m);
  },
};
