import type { JSX } from 'preact';
import type { OutfitId } from '../config';

/**
 * The backdrop behind Tal: every suit comes with its own place. The sky is a CSS gradient on the
 * card (`.scene-<outfit>`); this draws what stands in front of it. No ids or defs, like the cartoons.
 */
export function Scene({ outfit }: { outfit: OutfitId }) {
  return (
    <svg class="stk-scene" viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {SCENES[outfit]()}
    </svg>
  );
}

const windows = (x: number, y: number, cols: number, rows: number, lit: number[]) =>
  Array.from({ length: cols * rows }, (_, i) => (
    <rect key={i} x={x + (i % cols) * 7} y={y + Math.floor(i / cols) * 8} width="3.5" height="4.5" fill={lit.includes(i) ? '#fde68a' : '#ffffff14'} />
  ));

/** Band tee: the city at dusk, seen from his room. */
function City() {
  const towers: [x: number, w: number, h: number, lit: number[]][] = [
    [0, 30, 52, [1, 6, 8, 13]],
    [34, 22, 78, [0, 5, 7, 12, 16]],
    [60, 34, 44, [2, 3, 9]],
    [98, 20, 92, [1, 4, 9, 12, 15, 18]],
    [122, 40, 60, [0, 7, 11, 17, 21]],
    [166, 26, 84, [2, 5, 10, 13]],
    [196, 38, 50, [1, 8, 12]],
    [238, 24, 96, [0, 3, 8, 11, 16, 19]],
    [266, 44, 64, [4, 6, 13, 20]],
    [314, 46, 80, [1, 9, 12, 22, 25]],
  ];
  return (
    <>
      <circle cx="292" cy="24" r="11" fill="#fef3c7" opacity="0.9" />
      <circle cx="288" cy="21" r="11" fill="#4c2a85" opacity="0.35" />
      {[40, 90, 150, 215, 330].map((x, i) => (
        <circle key={x} cx={x} cy={10 + ((i * 13) % 22)} r="0.9" fill="#fff" opacity="0.7" />
      ))}
      {towers.map(([x, w, h, lit]) => (
        <g key={x}>
          <rect x={x} y={120 - h} width={w} height={h} fill="#1a1433" />
          {windows(x + 4, 126 - h, Math.max(2, Math.floor((w - 6) / 7)), Math.floor((h - 10) / 8), lit)}
        </g>
      ))}
    </>
  );
}

/** Iron Dome uniform: the base. Sand, a tent and the radar dish. */
function Base() {
  return (
    <>
      <circle cx="300" cy="26" r="13" fill="#fff7d6" />
      <path d="M0 92 Q60 70 130 88 T260 84 T360 90 V120 H0Z" fill="#d9a55b" />
      <path d="M0 104 Q90 90 180 102 T360 98 V120 H0Z" fill="#c28a43" />
      <path d="M196 96 L226 66 L256 96Z" fill="#7a8450" stroke="#4d5533" stroke-width="1.5" />
      <path d="M226 66 V96" stroke="#4d5533" stroke-width="1.5" />
      <path d="M219 96 L226 82 L233 96Z" fill="#3f4628" />
      <path d="M300 100 V70" stroke="#5b6168" stroke-width="3" />
      <path d="M292 100 H308" stroke="#5b6168" stroke-width="4" stroke-linecap="round" />
      <path d="M282 58 Q300 84 322 62 Q300 66 282 58Z" fill="#cbd5e1" stroke="#5b6168" stroke-width="1.5" />
      <path d="M302 68 L312 52" stroke="#5b6168" stroke-width="1.5" />
      <circle cx="312" cy="52" r="2.2" fill="#4ade80" />
      <path d="M318 46 q6 4 2 11 M324 41 q10 8 3 20" fill="none" stroke="#4ade80" stroke-width="1.4" stroke-linecap="round" opacity="0.8" />
      {[150, 170, 338].map((x) => (
        <path key={x} d={`M${x} 104 v-9 m-3 3 h6`} stroke="#8a6a35" stroke-width="1.5" />
      ))}
    </>
  );
}

/** Leopard shirt and gold chain: the club. */
function Club() {
  const tiles = ['#f472b6', '#22d3ee', '#a78bfa', '#facc15'];
  return (
    <>
      <path d="M70 0 L20 120 H110Z" fill="#f472b6" opacity="0.22" />
      <path d="M180 0 L130 120 H240Z" fill="#22d3ee" opacity="0.2" />
      <path d="M300 0 L250 120 H340Z" fill="#facc15" opacity="0.2" />
      <path d="M240 0 V14" stroke="#94a3b8" stroke-width="1.5" />
      <circle cx="240" cy="26" r="12" fill="#cbd5e1" stroke="#64748b" stroke-width="1" />
      <path d="M229 22 H251 M228 28 H252 M234 15 V37 M240 14 V38 M246 15 V37" stroke="#64748b" stroke-width="0.8" />
      <circle cx="236" cy="21" r="2" fill="#fff" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${i * 32 - 12} 120 L${i * 32 + 2} 102 H${i * 32 + 30} L${i * 32 + 20} 120Z`} fill={tiles[i % 4]} opacity={i % 2 ? 0.75 : 0.45} />
      ))}
      <path d="M0 102 H360" stroke="#0b0614" stroke-width="2" />
    </>
  );
}

/** Pink suit and shades: the beach at sunset. */
function Beach() {
  const palm = (x: number, h: number, flip = 1) => (
    <g transform={`translate(${x} 120) scale(${flip} 1)`} fill="none" stroke="#2a0f2e" stroke-linecap="round">
      <path d={`M0 0 Q6 ${-h / 2} 2 ${-h}`} stroke-width="4" />
      <path d={`M2 ${-h} q-16 -8 -26 4 M2 ${-h} q-10 -16 -24 -10 M2 ${-h} q4 -18 20 -14 M2 ${-h} q16 -8 26 6 M2 ${-h} q14 2 18 16`} stroke-width="3" />
    </g>
  );
  return (
    <>
      <circle cx="200" cy="84" r="26" fill="#fff1a8" />
      <rect x="0" y="84" width="360" height="36" fill="#7c2d6b" />
      {[90, 96, 103, 111].map((y, i) => (
        <path key={y} d={`M${170 - i * 12} ${y} H${230 + i * 12}`} stroke="#fdba74" stroke-width="2" stroke-linecap="round" opacity={0.8 - i * 0.15} />
      ))}
      <path d="M0 110 Q120 100 360 112 V120 H0Z" fill="#3b1240" />
      {palm(120, 62)}
      {palm(300, 76, -1)}
      {palm(338, 50)}
    </>
  );
}

/** Sequins, boa and crown: the red carpet. */
function Carpet() {
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M${i * 30} 0 q8 50 0 96`} stroke="#4a0612" stroke-width="7" fill="none" opacity="0.7" />
      ))}
      <path d="M100 0 L60 120 H170Z" fill="#fff" opacity="0.1" />
      <path d="M270 0 L210 120 H330Z" fill="#fff" opacity="0.1" />
      {[
        [150, 22, 5],
        [208, 40, 3.5],
        [250, 18, 4],
        [318, 34, 5],
        [338, 66, 3],
      ].map(([x, y, r]) => (
        <path key={x} d={`M${x} ${y - r} l${r * 0.3} ${r * 0.7} l${r * 0.7} ${r * 0.3} l-${r * 0.7} ${r * 0.3} l-${r * 0.3} ${r * 0.7} l-${r * 0.3} -${r * 0.7} l-${r * 0.7} -${r * 0.3} l${r * 0.7} -${r * 0.3}Z`} fill="#fde68a" />
      ))}
      <path d="M0 96 H360 V120 H0Z" fill="#b91c1c" />
      <path d="M0 96 H360" stroke="#facc15" stroke-width="2.5" />
      {[130, 200, 270, 340].map((x) => (
        <g key={x}>
          <path d={`M${x} 96 V76`} stroke="#facc15" stroke-width="2.5" />
          <circle cx={x} cy="74" r="3" fill="#fde68a" />
        </g>
      ))}
      <path d="M130 78 Q165 94 200 78 Q235 94 270 78 Q305 94 340 78" fill="none" stroke="#7f1d1d" stroke-width="3" />
    </>
  );
}

/** A robe made of stickers: a wall of them. */
function Wall() {
  const fills = ['#f472b6', '#facc15', '#4ade80', '#38bdf8', '#a78bfa', '#fb923c'];
  const marks = ['★', '♥', '☻', '✿', '♪', '✌'];
  return (
    <>
      {Array.from({ length: 33 }, (_, i) => {
        const x = (i % 11) * 34 + (Math.floor(i / 11) % 2) * 14 - 8;
        const y = Math.floor(i / 11) * 40 + 3;
        return (
          <g key={i} transform={`rotate(${((i * 37) % 25) - 12} ${x + 15} ${y + 15})`}>
            <rect x={x} y={y} width="30" height="30" rx="7" fill={fills[(i * 5) % 6]} stroke="#fff" stroke-width="2.5" />
            <text x={x + 15} y={y + 21} text-anchor="middle" font-size="16" fill="#ffffffd9">
              {marks[(i * 7) % 6]}
            </text>
          </g>
        );
      })}
    </>
  );
}

const SCENES: Record<OutfitId, () => JSX.Element> = {
  tee: City,
  irondome: Base,
  leopard: Club,
  pink: Beach,
  sequin: Carpet,
  robe: Wall,
};
