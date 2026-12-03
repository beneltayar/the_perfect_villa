import { ENGINES, FINS } from './config';

const OUT = '#1f1a17';

interface Props {
  engine: number;
  fins: number;
  boosters: number;
  nose: number;
  payload: boolean;
  /** 0..1; draws the flame when burning. */
  thr: number;
  burning: boolean;
  cls?: string;
}

function Flame({ x, y, w, len, colors, small = false }: { x: number; y: number; w: number; len: number; colors: [string, string]; small?: boolean }) {
  return (
    <g class={'flame' + (small ? ' small' : '')} style={{ transformOrigin: `${x}px ${y}px` }}>
      <path d={`M${x - w},${y} Q${x - w * 0.9},${y + len * 0.6} ${x},${y + len} Q${x + w * 0.9},${y + len * 0.6} ${x + w},${y} Z`} fill={colors[0]} opacity="0.92" />
      <path d={`M${x - w * 0.5},${y} Q${x - w * 0.45},${y + len * 0.4} ${x},${y + len * 0.62} Q${x + w * 0.45},${y + len * 0.4} ${x + w * 0.5},${y} Z`} fill={colors[1]} />
    </g>
  );
}

function Booster({ x, burning, len, colors }: { x: number; burning: boolean; len: number; colors: [string, string] }) {
  return (
    <g>
      {burning && <Flame x={x} y={147} w={3.6} len={len * 0.6} colors={colors} small />}
      <path d={`M${x - 3},147 L${x + 3},147 L${x + 4.2},151 L${x - 4.2},151 Z`} fill="#475569" stroke={OUT} stroke-width="0.8" transform="translate(0,-4)" />
      <rect x={x - 4.5} y={98} width={9} height={46} rx={2} fill="#e2e8f0" stroke={OUT} stroke-width="1" />
      <path d={`M${x - 4.5},99 Q${x},84 ${x + 4.5},99 Z`} fill="#f97316" stroke={OUT} stroke-width="1" />
      <rect x={x - 4.5} y={128} width={9} height={4} fill="#f97316" />
    </g>
  );
}

/** Avramoon's rocket. Every part you buy shows up on it. */
export function RocketSvg({ engine, fins, boosters, nose, payload, thr, burning, cls = '' }: Props) {
  const e = ENGINES[engine] ?? ENGINES[0];
  const f = FINS[fins] ?? FINS[0];
  const len = 16 + 58 * thr;
  const bell = 2 + Math.min(engine, 9) * 0.6;
  const tip = 20 - Math.min(nose, 10) * 1.1;
  const pairs = Math.min(2, Math.ceil(boosters / 2));
  const shown = Math.min(4, boosters);
  const xs = [33, 67, 24, 76].slice(0, shown);
  return (
    <svg class={'rocket-svg ' + cls} viewBox="0 0 100 230" aria-label="Avramoon's rocket">
      {burning && <Flame x={50} y={152} w={8 + bell} len={len} colors={e.flame} />}
      {xs.map((x, i) => (
        <Booster key={i} x={x} burning={burning} len={len} colors={e.flame} />
      ))}
      {pairs > 0 && boosters > 4 && (
        <text x="50" y="226" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" stroke={OUT} stroke-width="2" paint-order="stroke">
          ×{boosters}
        </text>
      )}
      <path d={`M${42 - bell},152 L${58 + bell},152 L56,142 L44,142 Z`} fill="#475569" stroke={OUT} stroke-width="1.1" />
      <path d="M39,116 L20,148 L22,151 L39,142 Z" fill={f.color} stroke={f.edge} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M61,116 L80,148 L78,151 L61,142 Z" fill={f.color} stroke={f.edge} stroke-width="1.4" stroke-linejoin="round" />
      <rect x="38" y="56" width="24" height="88" rx="5" fill="#f8fafc" stroke={OUT} stroke-width="1.3" />
      <rect x="39" y="57" width="6" height="86" rx="3" fill="#ffffff" opacity="0.7" />
      <rect x="38" y="70" width="24" height="9" fill={payload ? '#f5c542' : '#cbd5e1'} stroke={OUT} stroke-width="1" />
      {payload && <text x="50" y="77.5" text-anchor="middle" font-size="7">🛰️</text>}
      <circle cx="50" cy="96" r="7.5" fill="#7dd3fc" stroke={OUT} stroke-width="1.3" />
      <circle cx="47.5" cy="95" r="1" fill={OUT} />
      <circle cx="52.5" cy="95" r="1" fill={OUT} />
      <path d="M47.5,98 q2.5,2 5,0" stroke={OUT} stroke-width="0.9" fill="none" stroke-linecap="round" />
      <circle cx="47" cy="93" r="2.2" fill="#fff" opacity="0.6" />
      <rect x="48.5" y="126" width="3" height="24" rx="1.2" fill={f.color} stroke={f.edge} stroke-width="1" />
      <path d={`M38,58 C38,42 46,${tip + 10} 50,${tip} C54,${tip + 10} 62,42 62,58 Z`} fill="#ef4444" stroke={OUT} stroke-width="1.3" />
      <path d={`M43,54 C43,44 47,${tip + 14} 49,${tip + 6}`} stroke="#fff" stroke-width="1.6" fill="none" opacity="0.55" stroke-linecap="round" />
    </svg>
  );
}

export function ParachuteSvg() {
  return (
    <svg class="chute-svg" viewBox="0 0 100 70" aria-hidden="true">
      <path d="M8,34 Q50,-14 92,34 Q81,27 71,34 Q60,27 50,34 Q40,27 29,34 Q19,27 8,34 Z" fill="#f43f5e" stroke={OUT} stroke-width="1.4" />
      <path d="M29,34 Q50,-4 71,34" fill="#fde68a" opacity="0.85" />
      <path d="M8,34 L46,70 M29,34 L48,70 M50,34 L50,70 M71,34 L52,70 M92,34 L54,70" stroke={OUT} stroke-width="0.8" />
    </svg>
  );
}
