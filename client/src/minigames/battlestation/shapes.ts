/**
 * Polyomino shapes with typed edge ports, authored as ASCII art.
 *
 *   '#'  a cell of the piece
 *   a port letter in an empty cell: every '#' orthogonally next to it gets a port of that
 *        type on the side facing the letter (boards: sockets, parts: plugs)
 *   '.'  or ' ' nothing
 */

/** 0 = north, 1 = east, 2 = south, 3 = west. */
export type Dir = 0 | 1 | 2 | 3;
export const DX = [0, 1, 0, -1] as const;
export const DY = [-1, 0, 1, 0] as const;
export const opposite = (d: Dir): Dir => ((d + 2) % 4) as Dir;

export type PortType = 'cpu' | 'ram' | 'pcie' | 'ide' | 'm2' | 'fan';

export const PORT_LETTERS: Record<string, PortType> = { c: 'cpu', r: 'ram', p: 'pcie', i: 'ide', m: 'm2', f: 'fan' };

export interface Port {
  x: number;
  y: number;
  d: Dir;
  t: PortType;
}

export interface Shape {
  cells: [number, number][];
  ports: Port[];
  w: number;
  h: number;
}

export function parseShape(art: string[]): Shape {
  const at = (x: number, y: number) => art[y]?.[x] ?? '.';
  const cells: [number, number][] = [];
  const ports: Port[] = [];
  for (let y = 0; y < art.length; y++) {
    for (let x = 0; x < art[y].length; x++) {
      const ch = at(x, y);
      if (ch === '#') cells.push([x, y]);
      else if (PORT_LETTERS[ch]) {
        let n = 0;
        for (let d = 0 as Dir; d < 4; d = (d + 1) as Dir) {
          const nx = x + DX[d];
          const ny = y + DY[d];
          if (at(nx, ny) === '#') {
            ports.push({ x: nx, y: ny, d: opposite(d), t: PORT_LETTERS[ch] });
            n++;
          }
        }
        if (!n) throw new Error(`Port '${ch}' at ${x},${y} touches no cell:\n${art.join('\n')}`);
      } else if (ch !== '.' && ch !== ' ') throw new Error(`Unknown shape char '${ch}'`);
    }
  }
  if (!cells.length) throw new Error('Empty shape');
  return normalize(cells, ports);
}

function normalize(cells: [number, number][], ports: Port[]): Shape {
  const minX = Math.min(...cells.map((c) => c[0]));
  const minY = Math.min(...cells.map((c) => c[1]));
  const out = cells.map(([x, y]) => [x - minX, y - minY] as [number, number]);
  return {
    cells: out,
    ports: ports.map((p) => ({ ...p, x: p.x - minX, y: p.y - minY })),
    w: Math.max(...out.map((c) => c[0])) + 1,
    h: Math.max(...out.map((c) => c[1])) + 1,
  };
}

/** Rotate 90° clockwise. */
export function rotate(s: Shape): Shape {
  const rx = (x: number, y: number): [number, number] => [s.h - 1 - y, x];
  return normalize(
    s.cells.map(([x, y]) => rx(x, y)),
    s.ports.map((p) => {
      const [x, y] = rx(p.x, p.y);
      return { x, y, d: ((p.d + 1) % 4) as Dir, t: p.t };
    }),
  );
}

/** The four rotations, index = number of clockwise quarter turns. */
export function rotations(s: Shape): Shape[] {
  const out = [s];
  for (let i = 1; i < 4; i++) out.push(rotate(out[i - 1]));
  return out;
}
