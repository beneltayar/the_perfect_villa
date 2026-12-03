import { variety } from './config';

/** Kawaii cabbages, drawn in a 40×40 box. Stage 0 = sprout, 1 = growing, 2 = ripe. */

const OUT = '#2c3a1f';

/** A circle whose edge wobbles: crinkly leaves, cauliflower bumps. */
function wobbly(cx: number, cy: number, r: number, amp: number, k: number): string {
  const pts: string[] = [];
  for (let a = 0; a <= 64; a++) {
    const t = (a / 64) * Math.PI * 2;
    const rr = r + amp * Math.sin(k * t);
    pts.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

function Face({ x, y, mood, s = 1 }: { x: number; y: number; mood: Mood; s?: number }) {
  const e = 4.2 * s;
  const sw = 1.3 * s;
  return (
    <g class="face" stroke={OUT} stroke-width={sw} stroke-linecap="round" fill="none">
      {mood === 'happy' ? (
        <>
          <path d={`M${x - e - 1.6 * s},${y + 0.6 * s} q${1.6 * s},${-2.2 * s} ${3.2 * s},0`} />
          <path d={`M${x + e - 1.6 * s},${y + 0.6 * s} q${1.6 * s},${-2.2 * s} ${3.2 * s},0`} />
          <path d={`M${x - 1.6 * s},${y + 2.4 * s} q${1.6 * s},${1.8 * s} ${3.2 * s},0`} />
        </>
      ) : mood === 'thirsty' ? (
        <>
          <path d={`M${x - e - 1.4 * s},${y - 0.6 * s} l${2.8 * s},${1 * s}`} />
          <path d={`M${x + e + 1.4 * s},${y - 0.6 * s} l${-2.8 * s},${1 * s}`} />
          <path d={`M${x - 1.4 * s},${y + 3.4 * s} q${1.4 * s},${-1.4 * s} ${2.8 * s},0`} />
        </>
      ) : (
        <>
          <circle cx={x - e} cy={y} r={0.9 * s} fill={OUT} stroke="none" />
          <circle cx={x + e} cy={y} r={0.9 * s} fill={OUT} stroke="none" />
          <path d={`M${x - 1.2 * s},${y + 2.2 * s} q${1.2 * s},${1 * s} ${2.4 * s},0`} />
        </>
      )}
      {mood !== 'thirsty' && (
        <>
          <ellipse cx={x - e - 1.2 * s} cy={y + 2.6 * s} rx={1.5 * s} ry={0.9 * s} fill="#ff8fab" opacity="0.7" stroke="none" />
          <ellipse cx={x + e + 1.2 * s} cy={y + 2.6 * s} rx={1.5 * s} ry={0.9 * s} fill="#ff8fab" opacity="0.7" stroke="none" />
        </>
      )}
    </g>
  );
}

export type Mood = 'happy' | 'calm' | 'thirsty';

function Head({ id, mood }: { id: string; mood: Mood }) {
  const { shape, fill, dark } = variety(id).look;
  const st = { stroke: OUT, 'stroke-width': 1.2, 'stroke-linejoin': 'round' } as const;
  switch (shape) {
    case 'tall':
      return (
        <g>
          <path d="M9,36 Q6,22 14,10 L20,22 Z" fill={dark} {...st} />
          <path d="M31,36 Q34,22 26,10 L20,22 Z" fill={dark} {...st} />
          <ellipse cx="20" cy="21" rx="10" ry="15" fill={fill} {...st} />
          <path d="M20,8 L20,34 M15,12 Q17,22 15,32 M25,12 Q23,22 25,32" stroke={dark} stroke-width="1" fill="none" opacity="0.6" />
          <Face x={20} y={24} mood={mood} s={0.85} />
        </g>
      );
    case 'crinkly':
      return (
        <g>
          <path d={wobbly(20, 25, 15, 1.6, 9)} fill={dark} {...st} />
          <path d={wobbly(20, 23, 11.5, 1.2, 11)} fill={fill} {...st} />
          <path d="M12,18 q3,-3 6,0 q3,3 6,0 q3,-3 5,0" stroke={dark} stroke-width="1" fill="none" opacity="0.7" />
          <Face x={20} y={25} mood={mood} />
        </g>
      );
    case 'bulb':
      return (
        <g>
          <path d="M14,16 Q10,4 6,6 M20,14 Q20,2 20,3 M26,16 Q30,4 34,6" stroke={dark} stroke-width="1.6" fill="none" stroke-linecap="round" />
          <ellipse cx="7" cy="6" rx="3" ry="2" fill="#7ed957" {...st} />
          <ellipse cx="20" cy="3.5" rx="2.4" ry="2" fill="#7ed957" {...st} />
          <ellipse cx="33" cy="6" rx="3" ry="2" fill="#7ed957" {...st} />
          <circle cx="20" cy="25" r="12" fill={fill} {...st} />
          <path d="M11,22 q9,4 18,0" stroke={dark} stroke-width="1" fill="none" opacity="0.6" />
          <Face x={20} y={27} mood={mood} />
        </g>
      );
    case 'sprouts':
      return (
        <g>
          <path d="M20,38 L20,10" stroke="#5a8f3a" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="11" cy="26" r="7.5" fill={fill} {...st} />
          <circle cx="29" cy="26" r="7.5" fill={fill} {...st} />
          <circle cx="20" cy="15" r="8.5" fill={fill} {...st} />
          <path d="M14,15 q6,-4 12,0 M6,26 q5,-3 10,0 M24,26 q5,-3 10,0" stroke={dark} stroke-width="1" fill="none" opacity="0.6" />
          <Face x={20} y={16} mood={mood} s={0.8} />
          <circle cx="9.5" cy="27" r="0.8" fill={OUT} />
          <circle cx="12.5" cy="27" r="0.8" fill={OUT} />
          <circle cx="27.5" cy="27" r="0.8" fill={OUT} />
          <circle cx="30.5" cy="27" r="0.8" fill={OUT} />
        </g>
      );
    case 'frilly':
      return (
        <g>
          <path d={wobbly(20, 22, 15, 3, 14)} fill={dark} {...st} />
          <path d={wobbly(20, 22, 11, 2.2, 12)} fill={fill} {...st} />
          <path d="M20,10 L20,34 M12,16 L20,26 L28,16" stroke={dark} stroke-width="1" fill="none" opacity="0.7" />
          <Face x={20} y={24} mood={mood} />
        </g>
      );
    case 'cauli':
      return (
        <g>
          <path d="M5,30 Q4,16 14,18 L20,30 Z M35,30 Q36,16 26,18 L20,30 Z" fill={dark} {...st} />
          <path d={wobbly(20, 21, 12, 1.8, 8)} fill={fill} {...st} />
          <circle cx="15" cy="15" r="1.2" fill="#ece0b8" />
          <circle cx="25" cy="14" r="1.2" fill="#ece0b8" />
          <circle cx="20" cy="12" r="1" fill="#ece0b8" />
          <path d="M8,32 Q20,40 32,32 Q20,36 8,32 Z" fill={dark} {...st} />
          <Face x={20} y={23} mood={mood} />
        </g>
      );
    case 'cone':
      return (
        <g>
          <path d="M20,3 L34,34 Q20,39 6,34 Z" fill={fill} {...st} />
          {[
            [20, 9],
            [16, 16],
            [24, 16],
            [12, 24],
            [28, 24],
            [20, 21],
          ].map(([x, y]) => (
            <path key={`${x},${y}`} d={`M${x - 2.5},${y + 2} L${x},${y - 2} L${x + 2.5},${y + 2} Z`} fill={dark} opacity="0.75" />
          ))}
          <Face x={20} y={29} mood={mood} s={0.85} />
        </g>
      );
    case 'crown':
      return (
        <g>
          <path d="M3,30 Q2,18 12,16 L20,30 Z M37,30 Q38,18 28,16 L20,30 Z" fill={dark} {...st} />
          <circle cx="20" cy="25" r="12" fill={fill} {...st} />
          <path d="M11,22 Q20,15 29,22" stroke={dark} stroke-width="1" fill="none" opacity="0.7" />
          <path d="M13,13 L13,6 L17,10 L20,4 L23,10 L27,6 L27,13 Z" fill="#ffe680" {...st} />
          <circle cx="20" cy="9" r="1.1" fill="#ff5d8f" />
          <Face x={20} y={26} mood={mood} />
        </g>
      );
    default:
      return (
        <g>
          <path d="M4,30 Q3,15 13,15 L20,31 Z M36,30 Q37,15 27,15 L20,31 Z" fill={dark} {...st} />
          <circle cx="20" cy="24" r="12.5" fill={fill} {...st} />
          <path d="M20,12 Q14,20 17,34 M20,12 Q26,20 23,34" stroke={dark} stroke-width="1" fill="none" opacity="0.6" />
          <Face x={20} y={25} mood={mood} />
        </g>
      );
  }
}

function Sprout({ id }: { id: string }) {
  const { dark, fill } = variety(id).look;
  return (
    <g stroke={OUT} stroke-width="1.1" stroke-linejoin="round">
      <path d="M20,36 L20,22" stroke="#5a8f3a" stroke-width="2" />
      <path d="M20,24 Q10,24 9,15 Q18,14 20,24 Z" fill={dark} />
      <path d="M20,22 Q30,22 31,13 Q22,12 20,22 Z" fill={fill} />
    </g>
  );
}

export function CropSvg({ id, stage = 2, mood = 'happy', cls = '' }: { id: string; stage?: 0 | 1 | 2; mood?: Mood; cls?: string }) {
  return (
    <svg class={'crop-svg ' + cls} viewBox="0 0 40 40" aria-label={variety(id).name}>
      {stage === 0 ? <Sprout id={id} /> : <Head id={id} mood={mood} />}
    </svg>
  );
}

export function SprinklerSvg() {
  return (
    <svg class="crop-svg sprinkler" viewBox="0 0 40 40" aria-label="Sprinkler">
      <g class="spray" stroke="#7dd3fc" stroke-width="1.6" fill="none" stroke-linecap="round">
        <path d="M20,14 Q8,6 2,16" />
        <path d="M20,14 Q32,6 38,16" />
        <path d="M20,14 Q12,2 6,6" />
        <path d="M20,14 Q28,2 34,6" />
      </g>
      <g class="drops" fill="#7dd3fc">
        <circle cx="4" cy="20" r="1.3" />
        <circle cx="36" cy="20" r="1.3" />
        <circle cx="9" cy="10" r="1.1" />
        <circle cx="31" cy="10" r="1.1" />
      </g>
      <rect x="17" y="16" width="6" height="16" rx="2" fill="#9aa4b2" stroke={OUT} stroke-width="1.1" />
      <ellipse cx="20" cy="15" rx="6" ry="3.2" fill="#38bdf8" stroke={OUT} stroke-width="1.1" />
      <ellipse cx="20" cy="34" rx="9" ry="3" fill="#6b7280" stroke={OUT} stroke-width="1.1" />
    </svg>
  );
}
