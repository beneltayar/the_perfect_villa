import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { newGame, type GameState } from '../src/engine/state';
import { BITS_UNIT, PARTS, partDef, workbenchSize } from '../src/minigames/battlestation/config';
import {
  buyPart,
  checkFit,
  layout,
  placeItem,
  rigPower,
  rigStats,
  shapeOf,
  spareOf,
  unplug,
  validSpots,
} from '../src/minigames/battlestation/logic';
import { DX, DY, opposite, parseShape, rotate } from '../src/minigames/battlestation/shapes';

function game(): GameState {
  const s = newGame(0);
  s.unlocked.push('casino', 'battlestation');
  s.tiers.battlestation = 2;
  s.lifetime.bits = D(1e300);
  return s;
}

/** A rig with only `boardId`, centred on a max-size workbench. */
function benchWith(boardId: string): GameState {
  const s = game();
  const b = s.games.battlestation;
  b.bench = 26;
  const { w, h } = workbenchSize(26);
  const sh = shapeOf(boardId, 0);
  b.items = [{ uid: 1, id: boardId, paid: D(0), placed: true, x: Math.floor((w - sh.w) / 2), y: Math.floor((h - sh.h) / 2), rot: 0 }];
  b.nextUid = 2;
  return s;
}

describe('shapes', () => {
  it('parses ports facing their marker', () => {
    const sh = parseShape(['cr.', '##r', 'i..']);
    expect(sh.cells).toEqual([
      [0, 0],
      [1, 0],
    ]);
    expect(sh.ports).toEqual(
      expect.arrayContaining([
        { x: 0, y: 0, d: 0, t: 'cpu' },
        { x: 1, y: 0, d: 0, t: 'ram' },
        { x: 1, y: 0, d: 1, t: 'ram' },
        { x: 0, y: 0, d: 2, t: 'ide' },
      ]),
    );
  });

  it('rotates four times back to the start', () => {
    const sh = parseShape(['.#.', '###', 'c#.']);
    expect(rotate(rotate(rotate(rotate(sh))))).toEqual(sh);
  });

  it('parses every part', () => {
    for (const p of PARTS) expect(() => parseShape(p.art), p.id).not.toThrow();
  });
});

describe('workbench', () => {
  it('starts with a breadboard and a potato that fit a 3×3 bench', () => {
    const s = newGame(0);
    s.unlocked.push('battlestation');
    s.tiers.battlestation = 1;
    const st = rigStats(s);
    expect(st.compute).toBe(1);
    expect(st.bus).toBe(1);
    expect(rigPower(s)).toBe(1);
    // The starting spot is valid: nothing overlaps and the potato's plug is on the CPU socket.
    const pot = s.games.battlestation.items[1];
    unplug(s, pot.uid);
    expect(checkFit(s, 'potato', 0, 0, 0).ok).toBe(true);
  });

  it('every part fits on some board', () => {
    const boards = PARTS.filter((p) => p.kind === 'board');
    for (const p of PARTS.filter((x) => x.kind !== 'board')) {
      const fits = boards.some((b) => validSpots(benchWith(b.id), p.id).length > 0);
      expect(fits, p.id).toBe(true);
    }
  });

  it('every socket on every board can be used by some part', () => {
    for (const b of PARTS.filter((p) => p.kind === 'board')) {
      const s = benchWith(b.id);
      const L = layout(s);
      const used = new Set<string>();
      for (const p of PARTS.filter((x) => x.kind !== 'board')) {
        for (const spot of validSpots(s, p.id)) {
          for (const pl of shapeOf(p.id, spot.rot).ports) {
            used.add(`${spot.x + pl.x + DX[pl.d]},${spot.y + pl.y + DY[pl.d]},${opposite(pl.d)}`);
          }
        }
      }
      const unused = [...L.sockets.keys()].filter((k) => !used.has(k));
      expect(unused, b.id).toEqual([]);
    }
  });

  it('needs every plug on a matching socket', () => {
    const s = benchWith('eatx');
    // Monolith (4 plugs) only fits the donut hole.
    const spots = validSpots(s, 'monolith');
    expect(spots.length).toBeGreaterThan(0);
    const b = s.games.battlestation.items[0];
    for (const sp of spots) expect([sp.x - b.x, sp.y - b.y]).toEqual([2, 2]); // the hole, in board coordinates
    // A dual core needs two CPU sockets side by side.
    expect(validSpots(s, 'dualcore').length).toBeGreaterThan(0);
    expect(validSpots(benchWith('breadboard'), 'dualcore')).toEqual([]);
  });
});

describe('buying and selling', () => {
  it('makes you use an unplugged spare before buying another, and unplugging the board unplugs everything', () => {
    const s = benchWith('atx');
    s.currencies.bits = D(partDef('dualcore').price * BITS_UNIT * 4);
    const it = buyPart(s, 'dualcore')!;
    expect(buyPart(s, 'dualcore')).toBeNull(); // the first one is still a spare
    const spot = validSpots(s, 'dualcore')[0];
    expect(placeItem(s, it.uid, spot.x, spot.y, spot.rot)).toBe(true);
    expect(rigStats(s).compute).toBe(partDef('dualcore').power);
    unplug(s, 1);
    expect(s.games.battlestation.items.every((i) => !i.placed)).toBe(true);
    expect(rigPower(s)).toBe(0);
    expect(spareOf(s, 'dualcore')?.uid).toBe(it.uid);
    expect(buyPart(s, 'dualcore')).toBeNull();
  });

  it('gives the free starter parts once each', () => {
    const s = benchWith('atx');
    expect(buyPart(s, 'potato')).not.toBeNull();
    expect(buyPart(s, 'potato')).toBeNull();
  });

  it('fits the three-plug CPU into three-sided pockets', () => {
    expect(validSpots(benchWith('breadboard'), 'trident')).toEqual([]);
    expect(validSpots(benchWith('eatx'), 'trident').length).toBeGreaterThan(0);
    expect(validSpots(benchWith('blade'), 'trident').length).toBeGreaterThan(0);
  });

  it('cooling boosts the CPUs it touches', () => {
    const s = benchWith('blade');
    s.currencies.bits = D(1e30);
    const cpu = buyPart(s, 'pentium')!;
    const fan = buyPart(s, 'fan')!;
    // The blade has a CPU+fan pocket: put the CPU in, then a fan touching it.
    const cpuSpot = validSpots(s, 'pentium').find((sp) => {
      placeItem(s, cpu.uid, sp.x, sp.y, sp.rot);
      const ok = validSpots(s, 'fan').some((f) => {
        placeItem(s, fan.uid, f.x, f.y, f.rot);
        const cooled = rigStats(s).cooled.has(cpu.uid);
        if (!cooled) unplug(s, fan.uid);
        return cooled;
      });
      if (!ok) unplug(s, cpu.uid);
      return ok;
    });
    expect(cpuSpot).toBeDefined();
    expect(rigStats(s).compute).toBeCloseTo(partDef('pentium').power * (1 + partDef('fan').power));
  });

  it('prices are fixed, whatever income the player arrives with', () => {
    const s = benchWith('atx');
    s.globals['otaku.waifu'] = 50;
    s.currencies.bits = D(partDef('floppy').price * BITS_UNIT);
    expect(buyPart(s, 'floppy')).not.toBeNull();
    expect(s.currencies.bits.toNumber()).toBe(0);
  });
});
