import type { JSX } from 'preact';
import type { OutfitId } from '../config';
import { CLOTH, CLOTH_DK, GOLD, GOLD_DK, MiniSticker, OUT, Pair, SKIN, SKIN_SH, STICKER_COLORS, Sparkle, type TalMood } from './palette';

/** Shoulders and chest, the same cut as the other friends' busts (60 wide, down to y = 80). */
export const TORSO = 'M2,80 C3,67 10,59.8 21.4,57.6 C24.8,60.8 35.2,60.8 38.6,57.6 C50,59.8 57,67 58,80 Z';

/** Where the torso's left edge is at height y (for scattering prints inside it). */
const EDGE: [number, number][] = [
  [57.6, 21.4],
  [59, 16],
  [60, 13.6],
  [62, 10],
  [64, 7.6],
  [66, 6],
  [68, 4.8],
  [70, 3.9],
  [72, 3.2],
  [75, 2.6],
  [80, 2],
];
function edgeX(y: number) {
  for (let i = 1; i < EDGE.length; i++) {
    const [y1, x1] = EDGE[i];
    if (y <= y1) {
      const [y0, x0] = EDGE[i - 1];
      return x0 + ((y - y0) / (y1 - y0)) * (x1 - x0);
    }
  }
  return 2;
}

/** Tiny circles as one path (cheap: one node for many dots). */
function dots(pts: [number, number][], r: number) {
  return pts.map(([x, y]) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`).join('');
}

/** The sequin grid on the jacket, split into three colours, with the open front left clear. */
const SEQUINS: [string, string, string] = (() => {
  const groups: [number, number][][] = [[], [], []];
  let row = 0;
  for (let y = 60.6; y < 80; y += 2.3, row++) {
    const left = edgeX(y) + 1.4;
    for (let x = left + (row % 2) * 1.2; x < 60 - left; x += 2.5) {
      const vHalf = y < 74 ? ((74 - y) / 15.6) * 6.6 + 1 : 0;
      if (Math.abs(x - 30) < vHalf) continue;
      groups[(Math.round(x * 3) + row) % 3].push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    }
  }
  return [dots(groups[0], 0.55), dots(groups[1], 0.55), dots(groups[2], 0.55)];
})();

/** One leopard rosette. */
export function Spot({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <ellipse rx="1.25" ry="0.95" fill="#a8641f" />
      <path
        d="M-1.7,-0.2 C-1.6,-1.2 -0.6,-1.7 0.4,-1.6 M1.4,-1 C1.9,-0.3 1.8,0.7 1.1,1.2 M0.2,1.5 C-0.6,1.6 -1.4,1.2 -1.7,0.5"
        stroke="#2b1a0e"
        stroke-width="0.75"
        fill="none"
        stroke-linecap="round"
      />
    </g>
  );
}

/** Rosettes on the leopard shirt: [x, y, scale, rotation]. */
const LEO_SPOTS: [number, number, number, number][] = [
  [6.8, 71.6, 1, 10],
  [12.4, 67.6, 0.9, -30],
  [16.4, 75.4, 1.1, 40],
  [20.6, 70, 0.85, 0],
  [9.6, 78, 1, -15],
  [23.4, 78.6, 0.9, 60],
  [27.4, 75.2, 0.8, 20],
  [33, 76.4, 0.95, -40],
  [38.2, 79.2, 0.9, 15],
  [42.6, 74.6, 1.1, -20],
  [48, 70.8, 0.95, 35],
  [51.8, 77.4, 1, -5],
  [45.4, 65.6, 0.85, 70],
  [53.4, 67.4, 0.8, -50],
  [38, 69.2, 0.8, 10],
  [5, 66.4, 0.8, 25],
  [13.6, 61.6, 0.8, 5],
  [47.2, 61.4, 0.75, -10],
];

/** Stickers on the robe: [x, y, size, rotation, colour, kind]. */
const ROBE_STICKERS: [number, number, number, number, number, number][] = [
  [8.2, 70.4, 4.4, -12, 0, 1],
  [13.8, 64.4, 3.8, 10, 1, 0],
  [12.6, 76.4, 4.4, 6, 2, 2],
  [19.4, 71.2, 3.8, -20, 3, 0],
  [21.6, 78.2, 3.6, 14, 4, 1],
  [5.6, 77.4, 3.4, 20, 5, 0],
  [17.8, 60.8, 3.2, -8, 4, 2],
  [42.2, 61.4, 3.4, 12, 0, 2],
  [47.4, 66.4, 4.2, -10, 2, 1],
  [52.6, 72.4, 4, 8, 1, 0],
  [44.4, 74.6, 4, -16, 5, 2],
  [54.2, 78.4, 3.4, 10, 3, 0],
  [39.2, 70.6, 3.4, 20, 4, 0],
  [47.6, 79.2, 3.4, -6, 0, 1],
  [8.6, 64.8, 3, 18, 3, 1],
];

/** The neck, mostly under the beard. */
function Neck() {
  return (
    <>
      <path d="M24.6,45 H35.4 V60.4 H24.6 Z" fill={SKIN} />
      <path d="M24.6,49 C27,54.6 33,54.6 35.4,49 V55.6 C33,58.4 27,58.4 24.6,55.6 Z" fill={SKIN_SH} opacity="0.6" />
      <path d="M24.6,46 V59.6 M35.4,46 V59.6" stroke={OUT} stroke-width="1" />
    </>
  );
}

/** Outfit 0: his real grey tee with the black face print. */
function Tee({ full }: { full: boolean }) {
  return (
    <>
      <path d={TORSO} fill={CLOTH.tee} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <path d="M21.4,57.6 C24.8,60.8 35.2,60.8 38.6,57.6" stroke={CLOTH_DK.tee} stroke-width="1.9" fill="none" />
      {full && (
        <>
          <path d="M10.2,64.6 C11.2,69.4 11.4,74.6 11,80 M49.8,64.6 C48.8,69.4 48.6,74.6 49,80" stroke={CLOTH_DK.tee} stroke-width="0.9" fill="none" />
          {/* the print: a bold black graphic face */}
          <path
            d="M24.2,68.6 C23.6,66 26.2,64 30,64 C33.8,64 36.4,66 35.8,68.6 C37,69.6 37.2,71 37,72.2 C36.6,75.6 33.8,78.2 30,78.2 C26.2,78.2 23.4,75.6 23,72.2 C22.8,71 23,69.6 24.2,68.6 Z"
            fill="#141416"
          />
          <circle cx="27.2" cy="71" r="1.6" fill={CLOTH.tee} />
          <circle cx="32.8" cy="71" r="1.6" fill={CLOTH.tee} />
          <circle cx="27.5" cy="71.3" r="0.65" fill="#141416" />
          <circle cx="33.1" cy="71.3" r="0.65" fill="#141416" />
          <path d="M26.4,74.4 C28,76.2 32,76.2 33.6,74.4" stroke={CLOTH.tee} stroke-width="1.1" fill="none" stroke-linecap="round" />
          <path
            d="M24.8,67.8 l1.3,-1.4 l1.3,1.2 l1.3,-1.5 l1.3,1.4 l1.3,-1.5 l1.3,1.2 l1.3,-1.4 l0.8,0.8"
            stroke={CLOTH.tee}
            stroke-width="0.6"
            fill="none"
            stroke-linejoin="round"
          />
          <path d="M34.8,77 l-0.5,-0.5 M24.4,74.6 l0.4,0.5" stroke={CLOTH.tee} stroke-width="0.5" stroke-linecap="round" opacity="0.7" />
        </>
      )}
    </>
  );
}

/** Outfit 1: a light-brown air-force-style shirt with plain epaulettes and a generic shield patch. */
function IronDome({ full }: { full: boolean }) {
  const k = CLOTH.irondome;
  const kd = CLOTH_DK.irondome;
  return (
    <>
      <path d={TORSO} fill={k} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <path d="M25,58.4 L35,58.4 L30,63.2 Z" fill={SKIN} />
      {full && (
        <>
          <path d="M30,63.2 V80" stroke={kd} stroke-width="1" />
          <g fill={kd}>
            <circle cx="30.9" cy="67.6" r="0.6" />
            <circle cx="30.9" cy="73" r="0.6" />
            <circle cx="30.9" cy="78.4" r="0.6" />
          </g>
          <Pair>
            <path d="M13,68.6 H21.4 V77.2 Q21.4,78.4 20.2,78.4 H14.2 Q13,78.4 13,77.2 Z" fill="none" stroke={kd} stroke-width="0.9" />
            <path d="M12.6,67.4 H21.8 V70 L17.2,71.8 L12.6,70 Z" fill="#c1a97b" stroke={OUT} stroke-width="0.7" stroke-linejoin="round" />
            <circle cx="17.2" cy="70.4" r="0.55" fill={kd} />
          </Pair>
          {/* a generic round patch: a shield with a little dome on it */}
          <g transform="translate(51.4 71.4)">
            <circle r="3.3" fill="#3f5e8c" stroke={OUT} stroke-width="0.7" />
            <circle r="2.6" fill="none" stroke="#e8dcb4" stroke-width="0.45" />
            <path d="M-1.6,-1.4 H1.6 V0.2 C1.6,1.3 0.8,1.9 0,2.3 C-0.8,1.9 -1.6,1.3 -1.6,0.2 Z" fill="#f3ecd6" />
            <path d="M-1.05,0.5 A1.05,1.05 0 0 1 1.05,0.5 Z" fill="#3f5e8c" />
          </g>
        </>
      )}
      {/* plain epaulettes, then the pointed collar */}
      <Pair>
        <path d="M9.2,64.6 L20.4,58.8 L21.6,60.6 L10.4,66.6 Z" fill="#d7c39b" stroke={OUT} stroke-width="0.7" stroke-linejoin="round" />
        <circle cx="19.8" cy="60.2" r="0.6" fill={kd} />
        <path
          d="M21,57 C22.6,57.6 24,58 24.8,58.6 L29.8,62.8 L25.2,66 C23.4,63.4 22,60.4 21,57 Z"
          fill={k}
          stroke={OUT}
          stroke-width="0.9"
          stroke-linejoin="round"
        />
      </Pair>
    </>
  );
}

/** Outfit 2: an open-collar leopard shirt and a chunky gold chain. */
function Leopard({ full }: { full: boolean }) {
  const chain = 'M23.4,57.4 C24,61.6 26.6,64 30,64.1 C33.4,64 36,61.6 36.6,57.4';
  return (
    <>
      <path d={TORSO} fill={CLOTH.leopard} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      {LEO_SPOTS.filter(([, y]) => full || y < 66).map(([x, y, s, r]) => (
        <Spot key={`${x},${y}`} x={x} y={y} s={s} r={r} />
      ))}
      <path d="M23.2,58.2 L36.8,58.2 L30,71.8 Z" fill={SKIN} />
      <path d="M23.2,58.2 L30,71.8 L36.8,58.2" stroke={OUT} stroke-width="0.8" fill="none" stroke-linejoin="round" />
      <Pair>
        <path
          d="M21.4,57.2 C18.4,59.4 14.6,62.4 11.2,65.2 L18.8,66.2 L25.8,63.4 L23.2,58.2 Z"
          fill="#d6973c"
          stroke={OUT}
          stroke-width="0.9"
          stroke-linejoin="round"
        />
        <Spot x={16.6} y={63} s={0.7} r={20} />
      </Pair>
      <path d={chain} stroke="#6e510d" stroke-width="3.4" fill="none" stroke-linecap="round" />
      <path d={chain} stroke={GOLD} stroke-width="2.4" fill="none" stroke-linecap="round" />
      <path d={chain} stroke={GOLD_DK} stroke-width="2.4" fill="none" stroke-dasharray="0.6 1.4" />
      <circle cx="30" cy="65.4" r="1.7" fill={GOLD} stroke="#6e510d" stroke-width="0.7" />
      <Sparkle x={34.6} y={60.6} r={1.7} />
    </>
  );
}

/** Outfit 3: a hot-pink suit over a black shirt (the shades are on his face). */
function Pink({ full }: { full: boolean }) {
  return (
    <>
      <path d={TORSO} fill={CLOTH.pink} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <path d="M23.4,58.2 L36.6,58.2 L30,77 Z" fill="#1d1b22" />
      <Pair>
        <path
          d="M21.4,57.2 C22.4,57.6 23.2,58 23.6,58.4 L30,77 L18,66.2 L20.8,64.6 L17,62 C18.4,60 19.8,58.4 21.4,57.2 Z"
          fill="#ec3d93"
          stroke={OUT}
          stroke-width="0.9"
          stroke-linejoin="round"
        />
        <path d="M20.4,63.6 L23.4,70.6" stroke={CLOTH_DK.pink} stroke-width="0.6" />
      </Pair>
      {full && (
        <>
          <path d="M40.8,69.8 l6.4,-0.8" stroke={CLOTH_DK.pink} stroke-width="1" stroke-linecap="round" />
          <path d="M41.8,69.6 l1,-2.6 l1.2,1.6 l1.2,-2 l0.9,2.6 Z" fill="#fff" stroke={OUT} stroke-width="0.5" stroke-linejoin="round" />
          <path d="M10.6,66 C11.6,70.4 11.8,75 11.4,80 M49.4,66 C48.4,70.4 48.2,75 48.6,80" stroke={CLOTH_DK.pink} stroke-width="0.8" fill="none" />
        </>
      )}
    </>
  );
}

/** A fluffy pom-pom: a circle with feathery tips, as path data. */
function puff(x: number, y: number, r: number, turn = 0) {
  const n = 9;
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = turn + (i * Math.PI) / n;
    const rr = i % 2 ? r * 0.74 : r;
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(2)},${(y + Math.sin(a) * rr).toFixed(2)}`;
  }
  return d + 'Z';
}

/** The boa, draped behind his neck with both ends hanging down his chest (the right one swings out). [x, y, r]. */
const BOA: [number, number, number][] = [
  [24.6, 57.2, 3.3],
  [22.6, 59.6, 3.4],
  [21.4, 62.4, 3.2],
  [20.8, 65.4, 3.4],
  [20.8, 68.4, 3.2],
  [21.4, 71.4, 3.4],
  [21.2, 74.4, 3.2],
  [20.6, 77.4, 3.4],
  [21, 80.4, 3.2],
  [35.4, 57.2, 3.3],
  [37.4, 59.6, 3.4],
  [38.8, 62.4, 3.2],
  [39.8, 65.3, 3.4],
  [41.2, 68, 3.2],
  [42.8, 70.4, 3.3],
  [44.6, 72.4, 3.0],
];
const BOA_D = BOA.map(([x, y, r], i) => puff(x, y, r, i * 0.7)).join('');
const BOA_TOP = BOA.filter(([, y]) => y < 68)
  .map(([x, y, r], i) => puff(x, y, r, i * 0.7))
  .join('');
const BOA_HI = BOA.map(([x, y, r]) => `M${x - r * 0.55},${y - r * 0.1} q${r * 0.4},${-r * 0.55} ${r * 0.95},${-r * 0.3}`).join('');

/** A fluffy pink feather boa round his neck (`.tal-boa`). */
export function Boa({ full = true }: { full?: boolean }) {
  const d = full ? BOA_D : BOA_TOP;
  return (
    <g class="tal-boa">
      <path d={d} fill="#ec4899" stroke={OUT} stroke-width="1.4" stroke-linejoin="round" />
      <path d={d} fill="#ec4899" />
      <path d={BOA_HI} stroke="#f9a8d4" stroke-width="0.9" fill="none" stroke-linecap="round" />
    </g>
  );
}

/** Outfit 4: a sparkly sequin jacket with a feather boa (the crown is on his head). */
function Sequin({ full }: { full: boolean }) {
  return (
    <>
      <path d={TORSO} fill={CLOTH.sequin} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <path d="M23.4,58.2 L36.6,58.2 L30,74 Z" fill="#1d1b22" />
      <g class="tal-sequins">
        <path d={SEQUINS[0]} fill="#a78bfa" />
        <path d={SEQUINS[1]} fill="#ddd6fe" />
        <path d={SEQUINS[2]} fill="#fde68a" />
      </g>
      <path d="M23.4,58.2 L30,74 L36.6,58.2" stroke="#3b1680" stroke-width="0.9" fill="none" stroke-linejoin="round" />
      {full && (
        <g class="tal-sequins">
          <Sparkle x={9} y={70} r={2} />
          <Sparkle x={50.6} y={66.4} r={1.6} />
          <Sparkle x={45} y={77} r={1.8} />
          <Sparkle x={14} y={78.4} r={1.4} />
        </g>
      )}
      <Boa full={full} />
    </>
  );
}

/** Outfit 5: a robe made of stickers, with a green shawl collar. */
function Robe({ full }: { full: boolean }) {
  const trim = '#22c55e';
  return (
    <>
      <path d={TORSO} fill={CLOTH.robe} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <path d="M23.4,58.2 L36.6,58.2 L31.4,69 Z" fill={SKIN} />
      {ROBE_STICKERS.filter(([, y]) => full || y < 66).map(([x, y, s, r, c, k]) => (
        <MiniSticker key={`${x},${y}`} x={x} y={y} s={s} r={r} color={STICKER_COLORS[c]} kind={k} />
      ))}
      {/* the shawl collar: his right lapel tucks under the left one */}
      <path
        d="M38.6,57.2 C37.6,61 35,65.4 31.6,69.4 L29.2,67.6 C32.2,64.2 34.4,60.6 35.4,57.6 Z"
        fill={trim}
        stroke={OUT}
        stroke-width="0.8"
        stroke-linejoin="round"
      />
      <path
        d="M21.4,57.2 C23.6,63.6 28.6,72 34.6,80 L39.4,80 C32.8,71.6 27.8,63 25,57.6 Z"
        fill={trim}
        stroke={OUT}
        stroke-width="0.8"
        stroke-linejoin="round"
      />
      <path d="M23.6,60.4 C26.2,66.6 30.6,73.6 35.8,80" stroke="#86efac" stroke-width="0.6" fill="none" />
    </>
  );
}

const BODIES: Record<OutfitId, (p: { full: boolean }) => JSX.Element> = {
  tee: Tee,
  irondome: IronDome,
  leopard: Leopard,
  pink: Pink,
  sequin: Sequin,
  robe: Robe,
};

/** Neck, shoulders and chest in the outfit. `full` = false skips what the head pose crops away. */
export function Torso({ outfit, full }: { outfit: OutfitId; full: boolean }) {
  const Body = BODIES[outfit];
  return (
    <g class="tal-body">
      {/* the back of the collar, behind his neck */}
      {outfit === 'irondome' && (
        <path d="M20.4,58.6 C22,55.2 26,54.4 30,54.6 C34,54.4 38,55.2 39.6,58.6 Z" fill={CLOTH_DK.irondome} stroke={OUT} stroke-width="0.9" />
      )}
      <Neck />
      <Body full={full} />
    </g>
  );
}

/** A plain, slanted beret (no badge). */
function Beret({ mood }: { mood: TalMood }) {
  const lift = mood === 'shock' ? 'translate(0 -2.6) rotate(-4 30 10)' : mood === 'frenzy' ? 'rotate(6 30 10)' : '';
  return (
    <g transform={lift}>
      <path
        d="M12.6,15.6 C11.4,9 18.4,2.6 29,1.6 C39.6,0.8 49.4,4 52,9.8 C53.4,13 51.6,15.4 48.4,15 C41,14 25,13.8 16.8,16.4 C14.6,17 12.8,17 12.6,15.6 Z"
        fill="#4b5875"
        stroke={OUT}
        stroke-width="1.1"
        stroke-linejoin="round"
      />
      <path d="M13.6,15.8 C21,13.2 38.4,12.6 47.6,14.4" stroke="#323c55" stroke-width="1.9" fill="none" stroke-linecap="round" />
      <path d="M20.2,6.4 C26,3.6 36,3.2 43,5.2" stroke="#6d7b9a" stroke-width="0.9" fill="none" stroke-linecap="round" />
    </g>
  );
}

/** Black shades with a pink glint. They slide down his nose when he's shocked and over his eyes when smug. */
function Shades({ mood }: { mood: TalMood }) {
  const t = {
    neutral: '',
    laugh: 'translate(0 -0.8)',
    smug: 'translate(0 4.4)',
    shock: 'translate(0 6.2)',
    frenzy: 'rotate(-10 30 28) translate(0 1.6)',
  }[mood];
  return (
    <g transform={t}>
      <Pair>
        <path d="M14.8,25.8 L12.4,26.8" stroke={OUT} stroke-width="1.1" stroke-linecap="round" />
        <path
          d="M15.2,25.6 C19,24.6 24.8,24.6 28,25.4 C28.2,29.4 26.8,32.2 22.6,32.2 C18.4,32.2 15.8,29.8 15.2,25.6 Z"
          fill="#121216"
          stroke={OUT}
          stroke-width="0.9"
        />
        <path d="M17.6,27.6 L21.6,26.8 M18.6,30.2 L24.2,27.4" stroke="#ff7ac0" stroke-width="0.9" stroke-linecap="round" opacity="0.9" />
        <path d="M15.4,25.4 L13.6,24" stroke={OUT} stroke-width="1.6" stroke-linecap="round" />
      </Pair>
      <path
        d="M14.4,25.4 C18.6,23.8 25,23.8 28.4,25 L31.6,25 C35,23.8 41.4,23.8 45.6,25.4"
        stroke={OUT}
        stroke-width="1.8"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M28,26 q2,-1.2 4,0" stroke={OUT} stroke-width="1.1" fill="none" />
    </g>
  );
}

/** A gold crown with gems; it tilts with his mood (`.tal-crown`). */
function Crown({ mood }: { mood: TalMood }) {
  const t = {
    neutral: 'translate(0 1) rotate(4 30 4)',
    laugh: 'translate(0 1) rotate(-7 30 4)',
    smug: 'translate(0 1) rotate(8 30 4)',
    shock: 'translate(0 -0.6) rotate(-3 30 4)',
    frenzy: 'translate(0 1) rotate(-12 30 4)',
  }[mood];
  return (
    <g transform={t}>
      <g class="tal-crown">
        <path
          d="M19,5.6 L17.6,-2.2 L21.8,1.4 L24,-4.4 L27.2,0.6 L30,-6.2 L32.8,0.6 L36,-4.4 L38.2,1.4 L42.4,-2.2 L41,5.6 C34,4.4 26,4.4 19,5.6 Z"
          fill={GOLD}
          stroke={OUT}
          stroke-width="1"
          stroke-linejoin="round"
        />
        <path d="M19.4,3.2 C26,2 34,2 40.6,3.2" stroke={GOLD_DK} stroke-width="0.8" fill="none" />
        <g fill={GOLD} stroke={OUT} stroke-width="0.6">
          <circle cx="17.6" cy="-2.6" r="0.95" />
          <circle cx="24" cy="-4.9" r="0.95" />
          <circle cx="30" cy="-6.7" r="1.05" />
          <circle cx="36" cy="-4.9" r="0.95" />
          <circle cx="42.4" cy="-2.6" r="0.95" />
        </g>
        <path d="M30,2.4 l1.3,1.2 l-1.3,1.2 l-1.3,-1.2 Z" fill="#ef4444" stroke={OUT} stroke-width="0.4" />
        <circle cx="24.4" cy="4" r="0.8" fill="#3b82f6" stroke={OUT} stroke-width="0.4" />
        <circle cx="35.6" cy="4" r="0.8" fill="#22c55e" stroke={OUT} stroke-width="0.4" />
        <path d="M21,0.8 L22,-1" stroke="#fff6c4" stroke-width="0.7" stroke-linecap="round" />
      </g>
    </g>
  );
}

/** A green sticker slapped on his cheek, one corner peeling. */
function CheekSticker() {
  return (
    <g transform="translate(41.2 34.6) rotate(12)">
      <path
        d="M-4,-2.4 Q-4,-4 -2.4,-4 L1.4,-4 L4,-1.4 L4,2.4 Q4,4 2.4,4 L-2.4,4 Q-4,4 -4,2.4 Z"
        fill="#fff"
        stroke={OUT}
        stroke-width="0.6"
        stroke-linejoin="round"
      />
      <path d="M-3.1,-2 Q-3.1,-3.1 -2,-3.1 L1,-3.1 L3.1,-1 L3.1,2 Q3.1,3.1 2,3.1 L-2,3.1 Q-3.1,3.1 -3.1,2 Z" fill="#4ade80" />
      <path d="M-1.3,-0.7 v0.01 M1.1,-0.7 v0.01 M-1.6,0.9 q1.4,1.3 2.8,0" stroke="#14532d" stroke-width="0.75" stroke-linecap="round" fill="none" />
      <path d="M1.4,-4 L4,-1.4 L1.6,-1.6 Z" fill="#dfe3e8" stroke={OUT} stroke-width="0.45" stroke-linejoin="round" />
    </g>
  );
}

/** The outfit's cue on his head: beret, shades, crown or cheek sticker (tee and leopard have none up here). */
export function HeadWear({ outfit, mood }: { outfit: OutfitId; mood: TalMood }) {
  switch (outfit) {
    case 'irondome':
      return <Beret mood={mood} />;
    case 'pink':
      return <Shades mood={mood} />;
    case 'sequin':
      return <Crown mood={mood} />;
    case 'robe':
      return <CheekSticker />;
    default:
      return null;
  }
}

