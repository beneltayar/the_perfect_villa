import type { ComponentChildren } from 'preact';
import { CropSvg } from '../../farm/CropSvg';
import { ArtSvg } from '../../gallery/ArtSvg';
import { HookahSvg } from '../../shisha/HookahSvg';
import { RocketSvg } from '../../space/RocketSvg';

/**
 * Sticker props and scenes, drawn in the 512 frame in the villa's house style (dark outline, flat
 * fills). Each pack has its own world: ☀️ boomer "good morning" (sunrise, coffee, flowers,
 * sparkles), 🌶️ chilies, flames and sweat, 🔥 a roast show (stage, spotlight, mic, fire), ⚖️
 * Daniella said no (court papers, gavel, DENIED stamp, censor bars). Each friend brings props
 * from their own game.
 */

const OUT = '#1f1a17';
const T = (x: number, y: number, s = 1, r = 0): string => `translate(${x} ${y})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}`;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

interface At {
  x: number;
  y: number;
  s?: number;
  r?: number;
}

// ---------- ☀️ good morning ----------

/** A sunrise disc with alternating rays. */
export function Sunburst({
  x,
  y,
  r,
  n = 18,
  c1 = '#fde68a',
  c2 = '#fbbf24',
  ring = '#f59e0b',
}: {
  x: number;
  y: number;
  r: number;
  n?: number;
  c1?: string;
  c2?: string;
  ring?: string;
}) {
  const p = (a: number) => `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  const wedges: string[] = [];
  for (let i = 0; i < n; i += 2) {
    const a0 = (i * 2 * Math.PI) / n;
    const a1 = ((i + 1) * 2 * Math.PI) / n;
    wedges.push(`M${x},${y} L${p(a0)} A${r},${r} 0 0 1 ${p(a1)} Z`);
  }
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={c1} stroke={OUT} stroke-width="6" />
      <path d={wedges.join(' ')} fill={c2} />
      <circle cx={x} cy={y} r={r * 0.42} fill="#fff7d6" opacity="0.85" />
      <circle cx={x} cy={y} r={r - 9} fill="none" stroke={ring} stroke-width="5" opacity="0.6" />
      <circle cx={x} cy={y} r={r} fill="none" stroke={OUT} stroke-width="6" />
    </g>
  );
}

/** A rainbow sunrise: every ray a different colour. */
export function RainbowBurst({ x, y, r, n = 14 }: { x: number; y: number; r: number; n?: number }) {
  const p = (a: number, rr: number) => `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a0 = (i * 2 * Math.PI) / n;
        const a1 = ((i + 1) * 2 * Math.PI) / n;
        return <path key={i} d={`M${x},${y} L${p(a0, r)} A${r},${r} 0 0 1 ${p(a1, r)} Z`} fill={`hsl(${Math.round((i * 360) / n)} 85% 62%)`} />;
      })}
      <circle cx={x} cy={y} r={r * 0.4} fill="#fff" opacity="0.75" />
      <circle cx={x} cy={y} r={r} fill="none" stroke={OUT} stroke-width="6" />
    </g>
  );
}

/** A four-point sparkle. */
export function Sparkle({ x, y, s = 1, fill = '#fff6b0', r = 0 }: At & { fill?: string }) {
  return (
    <path
      transform={T(x, y, s, r)}
      d="M0,-24 C3,-6 6,-3 24,0 C6,3 3,6 0,24 C-3,6 -6,3 -24,0 C-6,-3 -3,-6 0,-24 Z"
      fill={fill}
      stroke={OUT}
      stroke-width="3.6"
      stroke-linejoin="round"
    />
  );
}

/** A white daisy with a yellow heart. */
export function Daisy({ x, y, s = 1, r = 0, petal = '#ffffff', heart = '#facc15' }: At & { petal?: string; heart?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse key={i} cx="0" cy="-19" rx="8.5" ry="17" fill={petal} stroke={OUT} stroke-width="3.4" transform={`rotate(${i * 40})`} />
      ))}
      <circle r="12" fill={heart} stroke={OUT} stroke-width="3.4" />
      <circle cx="-3.5" cy="-3.5" r="3.5" fill="#fff" opacity="0.6" />
    </g>
  );
}

/** A rose, the way boomer good-morning cards draw them. */
export function Rose({ x, y, s = 1, r = 0, c = '#f43f5e', dark = '#be123c' }: At & { c?: string; dark?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M-6,22 C-30,30 -46,22 -50,10 C-34,6 -18,10 -6,22 Z" fill="#4ade80" stroke={OUT} stroke-width="3.4" stroke-linejoin="round" />
      <path d="M6,22 C30,32 46,24 50,12 C34,8 18,12 6,22 Z" fill="#22c55e" stroke={OUT} stroke-width="3.4" stroke-linejoin="round" />
      <circle r="27" fill={c} stroke={OUT} stroke-width="4" />
      <path d="M-14,-6 C-12,-18 10,-20 14,-6 C16,6 2,12 -4,4 C-8,-2 0,-8 4,-4" fill="none" stroke={dark} stroke-width="4" stroke-linecap="round" />
      <path d="M-22,6 C-20,18 -6,24 6,22 M18,10 C14,18 6,22 0,22" fill="none" stroke={dark} stroke-width="3.4" stroke-linecap="round" />
      <ellipse cx="-12" cy="-14" rx="5" ry="3" fill="#fff" opacity="0.45" transform="rotate(-30 -12 -14)" />
    </g>
  );
}

/** A mug of morning coffee with curly steam (a heart in it, of course). */
export function Mug({ x, y, s = 1, r = 0, body = '#ffffff', band = '#f472b6', heart = true }: At & { body?: string; band?: string; heart?: boolean }) {
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M-14,-46 C-24,-58 -4,-66 -14,-80 M10,-46 C0,-60 22,-66 10,-82" fill="none" stroke={OUT} stroke-width="10" stroke-linecap="round" />
      <path d="M-14,-46 C-24,-58 -4,-66 -14,-80 M10,-46 C0,-60 22,-66 10,-82" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" />
      <path d="M34,-18 C58,-20 60,20 30,20" fill="none" stroke={OUT} stroke-width="15" stroke-linecap="round" />
      <path d="M34,-18 C58,-20 60,20 30,20" fill="none" stroke={body} stroke-width="8" stroke-linecap="round" />
      <path d="M-38,-34 L38,-34 L34,30 C33,40 26,44 18,44 L-18,44 C-26,44 -33,40 -34,30 Z" fill={body} stroke={OUT} stroke-width="5" stroke-linejoin="round" />
      <ellipse cx="0" cy="-34" rx="38" ry="9" fill="#7c4a2d" stroke={OUT} stroke-width="5" />
      <ellipse cx="-8" cy="-35" rx="14" ry="3" fill="#a0673f" />
      <path d="M-36,-6 L36,-6 L35.4,6 L-35.4,6 Z" fill={band} />
      {heart && <path d="M0,30 C-16,20 -16,8 -8,8 C-4,8 -1,11 0,14 C1,11 4,8 8,8 C16,8 16,20 0,30 Z" fill="#ef4444" stroke={OUT} stroke-width="3" />}
      <path d="M-28,-24 L-26,24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.6" />
    </g>
  );
}

/** A cursive, glittery "Good Morning" the way the family group sends it. */
export function GoodMorning({ x, y, s = 1, r = 0, text = 'Good Morning' }: At & { text?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <text
        text-anchor="middle"
        font-family={`"Segoe Script", "Brush Script MT", "Snell Roundhand", "Apple Chancery", cursive`}
        font-size="40"
        font-weight="700"
        font-style="italic"
        fill="#fde047"
        stroke={OUT}
        stroke-width="7"
        paint-order="stroke"
        stroke-linejoin="round"
      >
        {text}
      </text>
      <Sparkle x={-118} y={-30} s={0.5} />
      <Sparkle x={122} y={-8} s={0.42} fill="#fff" />
    </g>
  );
}

/** A heart. */
export function Heart({ x, y, s = 1, r = 0, fill = '#f43f5e' }: At & { fill?: string }) {
  return (
    <path
      transform={T(x, y, s, r)}
      d="M0,22 C-28,4 -26,-18 -12,-20 C-6,-21 -2,-16 0,-12 C2,-16 6,-21 12,-20 C26,-18 28,4 0,22 Z"
      fill={fill}
      stroke={OUT}
      stroke-width="3.6"
      stroke-linejoin="round"
    />
  );
}

// ---------- Iftach: sakura and figurines ----------

/** A five-petal cherry blossom. */
export function Blossom({ x, y, s = 1, r = 0, fill = '#fbcfe8' }: At & { fill?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d="M0,0 C-11,-8 -11,-22 -4,-26 L0,-21 L4,-26 C11,-22 11,-8 0,0 Z"
          fill={fill}
          stroke={OUT}
          stroke-width="3"
          stroke-linejoin="round"
          transform={`rotate(${i * 72})`}
        />
      ))}
      <circle r="5" fill="#f472b6" stroke={OUT} stroke-width="2" />
      <path d="M0,-5 L0,-11 M4.8,-1.6 L10,-3.4 M-4.8,-1.6 L-10,-3.4" stroke="#be185d" stroke-width="2" stroke-linecap="round" />
    </g>
  );
}

/** A falling sakura petal. */
export function Petal({ x, y, s = 1, r = 0 }: At) {
  return (
    <path
      transform={T(x, y, s, r)}
      d="M0,-12 C9,-8 10,6 0,12 C-10,6 -9,-8 0,-12 Z M0,-12 L-2,-6 L2,-6 Z"
      fill="#f9a8d4"
      stroke={OUT}
      stroke-width="2.6"
      stroke-linejoin="round"
    />
  );
}

/** A sakura branch in bloom. */
export function SakuraBranch({ x, y, s = 1, r = 0 }: At) {
  const twig = 'M0,0 C40,-6 80,-2 120,-22 M60,-4 C76,-24 84,-40 104,-50 M100,-14 C120,-6 136,4 150,2';
  return (
    <g transform={T(x, y, s, r)}>
      <path d={twig} fill="none" stroke={OUT} stroke-width="14" stroke-linecap="round" />
      <path d={twig} fill="none" stroke="#7c4a2d" stroke-width="7" stroke-linecap="round" />
      <Blossom x={120} y={-22} s={1.05} r={10} />
      <Blossom x={104} y={-52} s={0.85} r={-20} />
      <Blossom x={150} y={2} s={0.9} r={30} />
      <Blossom x={56} y={-8} s={0.8} r={45} fill="#fce7f3" />
      <Blossom x={80} y={-30} s={0.62} r={15} fill="#fce7f3" />
    </g>
  );
}

/** A collectible figure, mint in box. */
export function FigurineBox({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-58" y="-82" width="116" height="164" rx="10" fill="#ec4899" stroke={OUT} stroke-width="5" />
      <rect x="-46" y="-54" width="92" height="110" rx="14" fill="#e0f2fe" stroke={OUT} stroke-width="4" />
      {/* the figure: a chibi hero with spiky hair and a tiny sword */}
      <path
        d="M-14,-6 L-24,-30 L-10,-20 L-6,-40 L4,-22 L14,-38 L14,-18 L28,-26 L16,-4 Z"
        fill="#fbbf24"
        stroke={OUT}
        stroke-width="3"
        stroke-linejoin="round"
      />
      <circle cx="0" cy="-8" r="15" fill="#fde2cf" stroke={OUT} stroke-width="3" />
      <ellipse cx="-6" cy="-7" rx="3" ry="4.5" fill="#1e3a8a" />
      <ellipse cx="6" cy="-7" rx="3" ry="4.5" fill="#1e3a8a" />
      <circle cx="-5" cy="-9" r="1.3" fill="#fff" />
      <circle cx="7" cy="-9" r="1.3" fill="#fff" />
      <path d="M-12,8 L12,8 L16,36 L-16,36 Z" fill="#3b82f6" stroke={OUT} stroke-width="3" stroke-linejoin="round" />
      <path d="M16,14 L34,-14" stroke={OUT} stroke-width="7" stroke-linecap="round" />
      <path d="M16,14 L34,-14" stroke="#e5e7eb" stroke-width="3.4" stroke-linecap="round" />
      <ellipse cx="0" cy="44" rx="24" ry="6" fill="#94a3b8" stroke={OUT} stroke-width="3" />
      <path d="M-40,-48 L-30,-48 L-38,40" stroke="#fff" stroke-width="5" opacity="0.7" fill="none" stroke-linecap="round" />
      <text
        x="0"
        y="-62"
        text-anchor="middle"
        font-family={FONT}
        font-size="18"
        font-weight="900"
        fill="#fff"
        stroke={OUT}
        stroke-width="4"
        paint-order="stroke"
      >
        LIMITED
      </text>
      <text x="0" y="74" text-anchor="middle" font-family={FONT} font-size="13" font-weight="900" fill="#fde68a">
        1/1 · MINT
      </text>
    </g>
  );
}

// ---------- Skuchi: chips, cards, dice, a cigar ----------

const CHIP = {
  red: ['#dc2626', '#991b1b'],
  blue: ['#2563eb', '#1e3a8a'],
  green: ['#16a34a', '#14532d'],
  black: ['#27272a', '#09090b'],
  gold: ['#eab308', '#a16207'],
} as const;
type ChipColor = keyof typeof CHIP;

/** A stack of casino chips seen from the side. */
export function ChipStack({ x, y, s = 1, r = 0, colors = ['red', 'blue', 'green', 'black', 'red'] }: At & { colors?: ChipColor[] }) {
  return (
    <g transform={T(x, y, s, r)}>
      {colors.map((c, i) => {
        const cy = -i * 13;
        const [fill, dark] = CHIP[c];
        return (
          <g key={i}>
            <path
              d={`M-36,${cy} L-36,${cy + 10} C-36,${cy + 20} 36,${cy + 20} 36,${cy + 10} L36,${cy} Z`}
              fill={dark}
              stroke={OUT}
              stroke-width="4"
              stroke-linejoin="round"
            />
            <path d={`M-24,${cy + 13} L-24,${cy + 17} M0,${cy + 15} L0,${cy + 19.5} M24,${cy + 13} L24,${cy + 17}`} stroke="#fff" stroke-width="5" />
            <ellipse cx="0" cy={cy} rx="36" ry="11" fill={fill} stroke={OUT} stroke-width="4" />
          </g>
        );
      })}
      <ellipse cx="0" cy={-(colors.length - 1) * 13} rx="24" ry="7" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" />
    </g>
  );
}

/** One chip, face on. */
export function Chip({ x, y, s = 1, r = 0, color = 'gold' }: At & { color?: ChipColor }) {
  const [fill, dark] = CHIP[color];
  return (
    <g transform={T(x, y, s, r)}>
      <circle r="28" fill={fill} stroke={OUT} stroke-width="4.5" />
      <circle r="28" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="9 13.5" />
      <circle r="17" fill={dark} stroke="#fff" stroke-width="2.5" />
      <text y="6" text-anchor="middle" font-family={FONT} font-size="17" font-weight="900" fill="#fff">
        $
      </text>
    </g>
  );
}

/** A playing card. */
export function Card({ x, y, s = 1, r = 0, rank = 'A', suit = '♠', red = false }: At & { rank?: string; suit?: string; red?: boolean }) {
  const ink = red ? '#dc2626' : '#111827';
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-34" y="-48" width="68" height="96" rx="8" fill="#fff" stroke={OUT} stroke-width="4.5" />
      <text x="-24" y="-24" font-family={FONT} font-size="22" font-weight="900" fill={ink}>
        {rank}
      </text>
      <text x="0" y="22" text-anchor="middle" font-family={FONT} font-size="46" font-weight="900" fill={ink}>
        {suit}
      </text>
    </g>
  );
}

/** A die. */
export function Die({ x, y, s = 1, r = 0, n = 6, fill = '#ffffff', pip = '#111827' }: At & { n?: number; fill?: string; pip?: string }) {
  const P: Record<number, [number, number][]> = {
    1: [[0, 0]],
    2: [
      [-12, -12],
      [12, 12],
    ],
    3: [
      [-12, -12],
      [0, 0],
      [12, 12],
    ],
    4: [
      [-12, -12],
      [12, -12],
      [-12, 12],
      [12, 12],
    ],
    5: [
      [-12, -12],
      [12, -12],
      [0, 0],
      [-12, 12],
      [12, 12],
    ],
    6: [
      [-12, -13],
      [12, -13],
      [-12, 0],
      [12, 0],
      [-12, 13],
      [12, 13],
    ],
  };
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-27" y="-27" width="54" height="54" rx="11" fill={fill} stroke={OUT} stroke-width="4.5" />
      {P[n].map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r="5" fill={pip} />
      ))}
    </g>
  );
}

/** A fat cigar with a glowing tip. */
export function Cigar({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M78,-10 C88,-22 76,-34 88,-46 M92,-12 C104,-26 92,-40 104,-54" fill="none" stroke={OUT} stroke-width="9" stroke-linecap="round" opacity="0.9" />
      <path d="M78,-10 C88,-22 76,-34 88,-46 M92,-12 C104,-26 92,-40 104,-54" fill="none" stroke="#e5e7eb" stroke-width="4.5" stroke-linecap="round" />
      <rect x="-6" y="-11" width="86" height="22" rx="10" fill="#8b5a2b" stroke={OUT} stroke-width="4.5" />
      <rect x="12" y="-11" width="16" height="22" fill="#dc2626" stroke={OUT} stroke-width="3" />
      <rect x="16" y="-11" width="8" height="22" fill="#facc15" />
      <path d="M64,-11 L74,-11 C80,-11 82,-6 82,0 C82,6 80,11 74,11 L64,11 Z" fill="#9ca3af" stroke={OUT} stroke-width="4" />
      <path d="M80,-6 C84,-3 84,3 80,6" fill="none" stroke="#f97316" stroke-width="5" stroke-linecap="round" />
      <path d="M36,-4 L58,-4" stroke="#b07a45" stroke-width="4" stroke-linecap="round" />
    </g>
  );
}

// ---------- Benel: RGB, grass, lag ----------

/** An RGB keyboard, lit up like a fairground. */
export function Keyboard({ x, y, s = 1, r = 0 }: At) {
  const keys = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 11; col++) {
      const hue = Math.round(((col + row * 1.5) * 360) / 13) % 360;
      keys.push(
        <rect
          key={`${row}-${col}`}
          x={-121 + col * 22 + (row === 1 ? 5 : row === 2 ? 10 : 0)}
          y={-26 + row * 18}
          width="17"
          height="14"
          rx="3.5"
          fill={`hsl(${hue} 90% 62%)`}
          stroke="#0b0b10"
          stroke-width="2"
        />,
      );
    }
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-134" y="-38" width="268" height="82" rx="14" fill="#1f2230" stroke={OUT} stroke-width="5.5" />
      <rect x="-128" y="-33" width="256" height="72" rx="10" fill="#11131c" />
      {keys}
      <rect x="-60" y="28" width="110" height="9" rx="3.5" fill="#e5e7eb" stroke="#0b0b10" stroke-width="2" />
    </g>
  );
}

/** A clump of grass, freshly touched. */
export function Grass({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M-70,30 C-60,6 -30,0 0,0 C30,0 60,6 70,30 Z" fill="#7c4a2d" stroke={OUT} stroke-width="5" stroke-linejoin="round" />
      <path
        d="M-62,14 L-74,-40 L-48,4 L-44,-62 L-28,0 L-14,-74 L-4,-4 L10,-66 L16,-2 L34,-58 L34,2 L58,-44 L50,10 L76,-20 L62,18 Z"
        fill="#4ade80"
        stroke={OUT}
        stroke-width="5"
        stroke-linejoin="round"
      />
      <path d="M-44,-4 L-40,-38 M-6,-8 L-8,-46 M30,-4 L32,-34" stroke="#16a34a" stroke-width="4" stroke-linecap="round" />
    </g>
  );
}

/** A loading wheel that never finishes. */
export function Spinner({ x, y, s = 1 }: At) {
  return (
    <g transform={T(x, y, s)}>
      <circle r="40" fill="#ffffff" stroke={OUT} stroke-width="5" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d="M0,-28 L0,-16"
          stroke="#374151"
          stroke-width="7"
          stroke-linecap="round"
          opacity={0.15 + (i * 0.85) / 7}
          transform={`rotate(${i * 45})`}
        />
      ))}
    </g>
  );
}

/** A ping meter in the red. */
export function Ping({ x, y, s = 1, r = 0, text = '999 ms' }: At & { text?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-62" y="-22" width="124" height="44" rx="12" fill="#111827" stroke={OUT} stroke-width="4.5" />
      <rect x="-50" y="2" width="8" height="10" rx="2" fill="#ef4444" />
      <rect x="-38" y="-4" width="8" height="16" rx="2" fill="#4b5563" />
      <rect x="-26" y="-10" width="8" height="22" rx="2" fill="#4b5563" />
      <text x="20" y="9" text-anchor="middle" font-family={FONT} font-size="22" font-weight="900" fill="#f87171">
        {text}
      </text>
    </g>
  );
}

// ---------- Irit: ring light, phone, fame ----------

/** A ring light: the influencer's halo. */
export function RingLight({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r - 16} fill="#fff7d6" opacity="0.7" />
      <circle cx={x} cy={y} r={r} fill="none" stroke={OUT} stroke-width="34" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#fffbea" stroke-width="24" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#fde68a" stroke-width="5" stroke-dasharray="3 15" />
      <path d={`M${x - 8},${y + r + 16} L${x - 10},${y + r + 120} M${x + 8},${y + r + 16} L${x + 10},${y + r + 120}`} stroke={OUT} stroke-width="5" />
    </g>
  );
}

/** A phone. Its screen shows hearts, a chat, or nothing. */
export function Phone({ x, y, s = 1, r = 0, screen = 'hearts', body = '#f9a8d4' }: At & { screen?: 'hearts' | 'chat' | 'live' | 'blank'; body?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-40" y="-72" width="80" height="144" rx="16" fill={body} stroke={OUT} stroke-width="5" />
      <rect x="-32" y="-60" width="64" height="118" rx="8" fill="#111827" />
      <rect x="-10" y="-67" width="20" height="4" rx="2" fill={OUT} />
      {screen === 'hearts' && (
        <>
          <Heart x={-6} y={6} s={0.95} />
          <Heart x={14} y={-24} s={0.55} fill="#f472b6" />
          <Heart x={-16} y={-34} s={0.42} fill="#fb7185" />
          <text x="0" y="46" text-anchor="middle" font-family={FONT} font-size="15" font-weight="900" fill="#fff">
            +12.4K
          </text>
        </>
      )}
      {screen === 'live' && (
        <>
          <rect x="-26" y="-52" width="34" height="16" rx="4" fill="#ef4444" />
          <text x="-9" y="-39.5" text-anchor="middle" font-family={FONT} font-size="12" font-weight="900" fill="#fff">
            LIVE
          </text>
          <circle cx="0" cy="2" r="18" fill="#fda4af" />
          <path d="M-26,40 C-20,24 20,24 26,40 Z" fill="#fda4af" />
        </>
      )}
      {screen === 'chat' && (
        <>
          <rect x="-26" y="-50" width="40" height="14" rx="5" fill="#1d2830" />
          <rect x="-12" y="-30" width="38" height="14" rx="5" fill="#15402a" />
          <rect x="-26" y="-10" width="46" height="14" rx="5" fill="#1d2830" />
          <rect x="-8" y="10" width="34" height="14" rx="5" fill="#15402a" />
          <rect x="-26" y="30" width="30" height="14" rx="5" fill="#1d2830" />
        </>
      )}
    </g>
  );
}

/** A stopwatch with fifteen minutes on it, and they're running out. */
export function Stopwatch({ x, y, s = 1, r = 0, text = '15:00' }: At & { text?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-12" y="-74" width="24" height="16" rx="4" fill="#9ca3af" stroke={OUT} stroke-width="4.5" />
      <path d="M36,-44 L48,-56" stroke={OUT} stroke-width="11" stroke-linecap="round" />
      <path d="M36,-44 L48,-56" stroke="#9ca3af" stroke-width="5" stroke-linecap="round" />
      <circle r="58" fill="#ef4444" stroke={OUT} stroke-width="5" />
      <circle r="46" fill="#fff" stroke={OUT} stroke-width="4" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0,-41 L0,-35" stroke={OUT} stroke-width="3.5" stroke-linecap="round" transform={`rotate(${i * 30})`} />
      ))}
      <path d="M0,0 L0,-34" stroke="#ef4444" stroke-width="5" stroke-linecap="round" transform="rotate(-50)" />
      <rect x="-30" y="8" width="60" height="22" rx="5" fill="#111827" />
      <text x="0" y="25" text-anchor="middle" font-family={FONT} font-size="19" font-weight="900" fill="#4ade80">
        {text}
      </text>
      <circle r="5" fill={OUT} />
    </g>
  );
}

// ---------- Amit: paintings ----------

/** One of Amit's paintings in a gold frame (his own gallery's art), with an optional SOLD tag. */
export function Painting({ x, y, s = 1, r = 0, art = 'mochi', sold = false, unfinished = false }: At & { art?: string; sold?: boolean; unfinished?: boolean }) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-80" y="-80" width="160" height="160" rx="6" fill="#d4a017" stroke={OUT} stroke-width="5" />
      <rect x="-70" y="-70" width="140" height="140" fill="#b45309" opacity="0.4" />
      <svg x="-64" y="-64" width="128" height="128" overflow="hidden">
        <ArtSvg id={art} />
      </svg>
      {unfinished && <path d="M-64,20 L-20,64 L-64,64 Z M64,-64 L64,-10 L20,-64 Z" fill="#fefce8" />}
      <rect x="-64" y="-64" width="128" height="128" fill="none" stroke={OUT} stroke-width="3.5" />
      <rect x="-80" y="-80" width="160" height="160" rx="6" fill="none" stroke={OUT} stroke-width="5" />
      {sold && (
        <g transform="translate(58 62) rotate(-12)">
          <path d="M-40,-20 L30,-20 L44,0 L30,20 L-40,20 Z" fill="#ef4444" stroke={OUT} stroke-width="4.5" stroke-linejoin="round" />
          <circle cx="30" cy="0" r="4" fill="#fff" stroke={OUT} stroke-width="2" />
          <text x="-6" y="9" text-anchor="middle" font-family={FONT} font-size="25" font-weight="900" fill="#fff">
            SOLD
          </text>
        </g>
      )}
    </g>
  );
}

/** A paintbrush with a wet tip. */
export function Brush({ x, y, s = 1, r = 0, tip = '#38bdf8' }: At & { tip?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-6" y="-70" width="12" height="80" rx="6" fill="#c2410c" stroke={OUT} stroke-width="4" />
      <rect x="-8" y="6" width="16" height="18" fill="#cbd5e1" stroke={OUT} stroke-width="4" />
      <path d="M-8,24 C-10,40 -4,52 0,58 C4,52 10,40 8,24 Z" fill={tip} stroke={OUT} stroke-width="4" stroke-linejoin="round" />
    </g>
  );
}

// ---------- 🌶️ spicy ----------

/** One flame: orange outside, yellow inside. */
export function Flame({ x, y, s = 1, r = 0, c1 = '#f97316', c2 = '#fde047' }: At & { c1?: string; c2?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <path
        d="M0,-70 C10,-44 40,-34 36,0 C34,24 18,40 0,40 C-20,40 -36,24 -36,2 C-36,-16 -24,-24 -20,-40 C-10,-28 -8,-22 -6,-16 C-4,-36 -8,-54 0,-70 Z"
        fill={c1}
        stroke={OUT}
        stroke-width="5"
        stroke-linejoin="round"
      />
      <path d="M2,-22 C10,-6 20,2 18,16 C16,28 8,34 0,34 C-10,34 -18,26 -18,14 C-18,4 -12,-2 -10,-10 C-6,-4 -4,0 -2,4 C-2,-8 -4,-14 2,-22 Z" fill={c2} />
    </g>
  );
}

/** A wall of fire along a line: peaks of different heights, red-orange with a yellow core. */
export function FireWall({ x0, x1, y, h = 90, seed = 1 }: { x0: number; x1: number; y: number; h?: number; seed?: number }) {
  const n = Math.max(3, Math.round((x1 - x0) / 46));
  const step = (x1 - x0) / n;
  const hs = Array.from({ length: n }, (_, i) => h * (0.62 + 0.38 * Math.abs(Math.sin(seed * 12.9898 + i * 78.233))));
  const outer = [`M${x0},${y}`];
  const inner = [`M${x0 + step * 0.4},${y}`];
  for (let i = 0; i < n; i++) {
    const a = x0 + i * step;
    const tip = a + step * 0.55;
    outer.push(`C${a + step * 0.1},${y - hs[i] * 0.5} ${tip - step * 0.35},${y - hs[i] * 0.7} ${tip},${y - hs[i]}`);
    outer.push(`C${tip + step * 0.1},${y - hs[i] * 0.6} ${a + step * 0.95},${y - hs[i] * 0.35} ${a + step},${y - hs[i] * 0.22}`);
    if (i > 0 && i < n) {
      inner.push(`C${a},${y - hs[i] * 0.3} ${tip - step * 0.2},${y - hs[i] * 0.45} ${tip},${y - hs[i] * 0.6}`);
      inner.push(`C${tip + step * 0.1},${y - hs[i] * 0.4} ${a + step * 0.8},${y - hs[i] * 0.2} ${a + step * 0.9},${y - 6}`);
    }
  }
  outer.push(`L${x1},${y + 20} L${x0},${y + 20} Z`);
  inner.push(`L${x1 - step * 0.4},${y + 20} L${x0 + step * 0.4},${y + 20} Z`);
  return (
    <g>
      <path d={outer.join(' ')} fill="#ef4444" stroke={OUT} stroke-width="5.5" stroke-linejoin="round" />
      <path d={outer.join(' ')} fill="#f97316" transform={`translate(0 ${y + 20}) scale(1 0.8) translate(0 ${-(y + 20)})`} />
      <path d={inner.join(' ')} fill="#fde047" />
    </g>
  );
}

/** A crown of flames fanning out behind something. */
export function FlameCrown({ x, y, r = 150, n = 7, spread = 150, s = 1 }: { x: number; y: number; r?: number; n?: number; spread?: number; s?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = -spread / 2 + (spread * i) / (n - 1);
        const rad = ((a - 90) * Math.PI) / 180;
        const big = 1 - 0.28 * Math.abs(a / (spread / 2));
        return <Flame key={i} x={x + r * Math.cos(rad)} y={y + r * Math.sin(rad)} s={s * big * 1.25} r={a} c1={i % 2 ? '#f97316' : '#ef4444'} />;
      })}
    </g>
  );
}

/** A red chili. */
export function Chili({ x, y, s = 1, r = 0, fill = '#ef4444' }: At & { fill?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <path
        d="M-30,-14 C-4,-24 28,-12 44,22 C46,30 38,32 34,26 C18,8 -6,2 -30,8 C-42,10 -44,-10 -30,-14 Z"
        fill={fill}
        stroke={OUT}
        stroke-width="4.5"
        stroke-linejoin="round"
      />
      <path d="M-18,-10 C0,-14 20,-6 32,10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.55" />
      <path
        d="M-30,-14 C-40,-16 -46,-8 -44,0 C-42,8 -36,10 -30,8 C-34,2 -34,-8 -30,-14 Z"
        fill="#22c55e"
        stroke={OUT}
        stroke-width="4"
        stroke-linejoin="round"
      />
      <path d="M-42,-4 C-52,-6 -56,-16 -50,-26" fill="none" stroke={OUT} stroke-width="9" stroke-linecap="round" />
      <path d="M-42,-4 C-52,-6 -56,-16 -50,-26" fill="none" stroke="#16a34a" stroke-width="4.5" stroke-linecap="round" />
    </g>
  );
}

/** A sweat drop. */
export function Sweat({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path
        d="M0,-24 C8,-10 15,-1 15,8 C15,17 8,23 0,23 C-8,23 -15,17 -15,8 C-15,-1 -8,-10 0,-24 Z"
        fill="#7dd3fc"
        stroke={OUT}
        stroke-width="3.6"
        stroke-linejoin="round"
      />
      <path d="M-6,6 C-6,1 -4,-3 -1,-7" stroke="#fff" stroke-width="3.6" stroke-linecap="round" fill="none" />
    </g>
  );
}

/** A puffy cloud of smoke (one outline round all its bumps). */
export function Smoke({
  x,
  y,
  s = 1,
  r = 0,
  fill = '#eef2f7',
  bumps = [
    [0, 0, 30],
    [-30, 8, 22],
    [30, 6, 24],
    [-12, -22, 22],
    [16, -20, 20],
  ],
}: At & { fill?: string; bumps?: number[][] }) {
  return (
    <g transform={T(x, y, s, r)}>
      {bumps.map(([cx, cy, rr], i) => (
        <circle key={`o${i}`} cx={cx} cy={cy} r={rr} fill={OUT} stroke={OUT} stroke-width="9" />
      ))}
      {bumps.map(([cx, cy, rr], i) => (
        <circle key={`f${i}`} cx={cx} cy={cy} r={rr} fill={fill} />
      ))}
      <circle cx={-8} cy={-24} r="7" fill="#fff" opacity="0.8" />
    </g>
  );
}

/** A comic shout burst. */
export function Burst({ x, y, s = 1, r = 0, n = 12, fill = '#fde047', inner = 0.66 }: At & { n?: number; fill?: string; inner?: number }) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n;
    const rr = i % 2 ? 70 * inner : 70 * (0.92 + 0.08 * Math.sin(i * 1.7));
    pts.push(`${(rr * Math.cos(a)).toFixed(1)},${(rr * Math.sin(a)).toFixed(1)}`);
  }
  return <path transform={T(x, y, s, r)} d={`M${pts.join(' L')} Z`} fill={fill} stroke={OUT} stroke-width="5" stroke-linejoin="round" />;
}

// ---------- Avramoon: space ----------

/** A crescent moon. */
export function Moon({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path
        d="M10,-56 C-26,-50 -46,-20 -44,10 C-42,40 -14,60 18,56 C-6,44 -18,20 -14,-6 C-10,-30 6,-48 10,-56 Z"
        fill="#fde68a"
        stroke={OUT}
        stroke-width="5"
        stroke-linejoin="round"
      />
      <circle cx="-26" cy="16" r="6" fill="#facc15" />
      <circle cx="-22" cy="-16" r="4" fill="#facc15" />
    </g>
  );
}

/** A five-point star. */
export function Star({ x, y, s = 1, r = 0, fill = '#fde047' }: At & { fill?: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? 11 : 26;
    pts.push(`${(rr * Math.cos(a)).toFixed(1)},${(rr * Math.sin(a)).toFixed(1)}`);
  }
  return <path transform={T(x, y, s, r)} d={`M${pts.join(' L')} Z`} fill={fill} stroke={OUT} stroke-width="4" stroke-linejoin="round" />;
}

/** Avramoon's own rocket from his launch pad (cardboard fins, engine lit). */
export function Rocket({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <svg x="-60" y="-138" width="120" height="276" overflow="visible">
        <RocketSvg engine={0} fins={0} boosters={0} nose={2} payload={false} thr={0.8} burning />
      </svg>
    </g>
  );
}

/** "Deal with it" shades (124 wide at s = 1). */
export function Shades({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path
        d="M-62,-8 L62,-8 L62,4 L52,4 L50,18 L40,24 L16,24 L8,16 L6,4 L-6,4 L-8,16 L-16,24 L-40,24 L-50,18 L-52,4 L-62,4 Z"
        fill="#111827"
        stroke={OUT}
        stroke-width="4"
        stroke-linejoin="round"
      />
      <path d="M-44,2 L-36,2 M-44,8 L-30,8 M18,2 L26,2 M18,8 L32,8" stroke="#fff" stroke-width="4" stroke-linecap="square" />
    </g>
  );
}

// ---------- Ido: the party ----------

/** A disco ball on its string. */
export function DiscoBall({ x, y, s = 1 }: At) {
  const tiles = [];
  for (let row = -3; row <= 3; row++)
    for (let col = -3; col <= 3; col++) {
      const cx = col * 13 + (row % 2 ? 6 : 0);
      const cy = row * 13;
      if (cx * cx + cy * cy > 40 * 40) continue;
      const lit = (row * 7 + col * 3 + 21) % 5;
      tiles.push(
        <rect
          key={`${row}${col}`}
          x={cx - 5.5}
          y={cy - 5.5}
          width="11"
          height="11"
          rx="1.5"
          fill={['#e5e7eb', '#c4b5fd', '#f9a8d4', '#a5f3fc', '#94a3b8'][lit]}
        />,
      );
    }
  return (
    <g transform={T(x, y, s)}>
      <path d="M0,-46 L0,-110" stroke={OUT} stroke-width="4" />
      <circle r="46" fill="#64748b" stroke={OUT} stroke-width="5" />
      {tiles}
      <circle r="46" fill="none" stroke={OUT} stroke-width="5" />
      <Sparkle x={-22} y={-22} s={0.55} fill="#fff" />
    </g>
  );
}

/** A music note. */
export function Note({ x, y, s = 1, r = 0, fill = '#a78bfa' }: At & { fill?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M8,14 L8,-36 C18,-30 30,-26 32,-12" fill="none" stroke={OUT} stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M8,14 L8,-36 C18,-30 30,-26 32,-12" fill="none" stroke={fill} stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="-4" cy="16" rx="15" ry="11" fill={fill} stroke={OUT} stroke-width="4.5" transform="rotate(-20 -4 16)" />
    </g>
  );
}

/** A "no requests" sign. */
export function NoSign({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <circle r="40" fill="#fff" stroke={OUT} stroke-width="5" />
      <text y="15" text-anchor="middle" font-family={FONT} font-size="40" font-weight="900" fill="#111827">
        ♫
      </text>
      <circle r="31" fill="none" stroke="#ef4444" stroke-width="10" />
      <path d="M-22,-22 L22,22" stroke="#ef4444" stroke-width="10" />
    </g>
  );
}

/** A group-chat bubble. */
export function Bubble({
  x,
  y,
  s = 1,
  r = 0,
  w = 120,
  h = 44,
  fill = '#15402a',
  text = '',
  ink = '#e7fff0',
  tail = 'left',
}: At & { w?: number; h?: number; fill?: string; text?: string; ink?: string; tail?: 'left' | 'right' }) {
  const tx = tail === 'left' ? -w / 2 + 6 : w / 2 - 6;
  const td = tail === 'left' ? -14 : 14;
  return (
    <g transform={T(x, y, s, r)}>
      <path
        d={`M${tx},${h / 2 - 8} L${tx + td},${h / 2 + 10} L${tx + td * -1.2},${h / 2 - 2} Z`}
        fill={fill}
        stroke={OUT}
        stroke-width="4"
        stroke-linejoin="round"
      />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="14" fill={fill} stroke={OUT} stroke-width="4.5" />
      <path d={`M${tx},${h / 2 - 9} L${tx + td * -1.1},${h / 2 - 3}`} stroke={fill} stroke-width="6" />
      {text && (
        <text y="8" text-anchor="middle" font-family={FONT} font-size="22" font-weight="900" fill={ink}>
          {text}
        </text>
      )}
    </g>
  );
}

// ---------- 🔥 roast night ----------

/** A handheld mic. */
export function Mic({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M-12,22 L12,22 L7,96 C6,102 -6,102 -7,96 Z" fill="#1f2937" stroke={OUT} stroke-width="5" stroke-linejoin="round" />
      <rect x="-15" y="12" width="30" height="14" rx="3" fill="#facc15" stroke={OUT} stroke-width="4" />
      <circle cx="0" cy="-12" r="28" fill="#9ca3af" stroke={OUT} stroke-width="5" />
      <path d="M-24,-20 L24,-20 M-27,-8 L27,-8 M-24,4 L24,4 M-12,-37 L-12,14 M0,-40 L0,16 M12,-37 L12,14" stroke="#4b5563" stroke-width="2.6" />
      <circle cx="0" cy="-12" r="28" fill="none" stroke={OUT} stroke-width="5" />
      <ellipse cx="-10" cy="-24" rx="7" ry="5" fill="#fff" opacity="0.6" />
    </g>
  );
}

/** A mic on a stand, front and centre on the roast stage. */
export function MicStand({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M0,0 L0,150 M-40,168 L0,150 L40,168" fill="none" stroke={OUT} stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M0,0 L0,150 M-40,168 L0,150 L40,168" fill="none" stroke="#6b7280" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      <Mic x={0} y={-10} s={0.85} r={18} />
    </g>
  );
}

/** The roast stage: a dark disc, a spotlight, marquee bulbs round the rim. */
export function RoastStage({ x, y, r }: { x: number; y: number; r: number }) {
  const bulbs = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    bulbs.push(
      <circle
        key={i}
        cx={x + (r - 14) * Math.cos(a)}
        cy={y + (r - 14) * Math.sin(a)}
        r="6"
        fill={i % 2 ? '#fde047' : '#fff7d6'}
        stroke={OUT}
        stroke-width="2"
      />,
    );
  }
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#3b0764" stroke={OUT} stroke-width="6" />
      <path
        d={`M${x - 40},${y - r + 10} L${x + 40},${y - r + 10} L${x + r * 0.78},${y + r * 0.62} L${x - r * 0.78},${y + r * 0.62} Z`}
        fill="#c084fc"
        opacity="0.35"
      />
      <circle cx={x} cy={y} r={r - 28} fill="none" stroke="#7e22ce" stroke-width="4" />
      {bulbs}
    </g>
  );
}

/** A comedy-club brick wall with a spotlight on it. */
export function BrickWall({ x, y, w = 420, h = 380, r = 0 }: { x: number; y: number; w?: number; h?: number; r?: number }) {
  const bricks = [];
  const bw = 52;
  const bh = 26;
  for (let row = 0; row * bh < h; row++)
    for (let col = -1; col * bw < w + bw; col++) {
      const bx = -w / 2 + col * bw + (row % 2 ? bw / 2 : 0);
      const tone = ['#b4532a', '#a3461f', '#c2632f', '#9a3f1c'][(row * 3 + col * 5 + 16) % 4];
      bricks.push(<rect key={`${row}-${col}`} x={bx + 2} y={-h / 2 + row * bh + 2} width={bw - 4} height={bh - 4} rx="3" fill={tone} />);
    }
  return (
    <g transform={T(x, y, 1, r)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="34" fill="#6b2a12" />
      <svg x={-w / 2} y={-h / 2} width={w} height={h} overflow="hidden">
        <g transform={`translate(${w / 2} ${h / 2})`}>{bricks}</g>
      </svg>
      <ellipse cx="0" cy={-h * 0.06} rx={w * 0.36} ry={h * 0.38} fill="#fff3c4" opacity="0.45" />
      <ellipse cx="0" cy={-h * 0.06} rx={w * 0.24} ry={h * 0.26} fill="#fff8dc" opacity="0.4" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="34" fill="none" stroke={OUT} stroke-width="6" />
    </g>
  );
}

/** Red velvet stage curtains with a scalloped valance and gold fringe. */
export function Curtains({ x, y, w = 430, h = 390 }: { x: number; y: number; w?: number; h?: number }) {
  const l = x - w / 2;
  const t = y - h / 2;
  const folds = [];
  for (let i = 0; i < 9; i++)
    folds.push(<rect key={i} x={l + 18 + i * (w / 9)} y={t + 40} width={w / 22} height={h - 50} rx="8" fill="#7f1d1d" opacity="0.55" />);
  const scallops = Array.from({ length: 7 }, (_, i) => {
    const a = l + (i * w) / 7;
    return `Q${a + w / 14},${t + 92} ${a + w / 7},${t + 62}`;
  }).join(' ');
  return (
    <g>
      <rect x={l} y={t} width={w} height={h} rx="30" fill="#b91c1c" stroke={OUT} stroke-width="6" />
      <ellipse cx={x} cy={y + 10} rx={w * 0.3} ry={h * 0.36} fill="#fde68a" opacity="0.45" />
      {folds}
      <path
        d={`M${l},${t + 62} ${scallops} L${l + w},${t + 30} C${l + w},${t + 8} ${l + w - 12},${t} ${l + w - 30},${t} L${l + 30},${t} C${l + 12},${t} ${l},${t + 8} ${l},${t + 30} Z`}
        fill="#991b1b"
        stroke={OUT}
        stroke-width="5"
        stroke-linejoin="round"
      />
      <path d={`M${l},${t + 62} ${scallops}`} fill="none" stroke="#facc15" stroke-width="6" stroke-dasharray="3 6" transform="translate(0 6)" />
      <rect x={l} y={t} width={w} height={h} rx="30" fill="none" stroke={OUT} stroke-width="6" />
    </g>
  );
}

/** An EGO meter, needle well past the red. */
export function EgoGauge({ x, y, s = 1, r = 0 }: At) {
  const arc = (a0: number, a1: number, rr: number) => {
    const p = (a: number) => `${(rr * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(rr * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
    return `M${p(a0)} A${rr},${rr} 0 0 1 ${p(a1)}`;
  };
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M-86,12 A86,86 0 0 1 86,12 L86,26 L-86,26 Z" fill="#f8fafc" stroke={OUT} stroke-width="5.5" stroke-linejoin="round" />
      <path d={arc(180, 240, 66)} fill="none" stroke="#4ade80" stroke-width="18" />
      <path d={arc(240, 300, 66)} fill="none" stroke="#facc15" stroke-width="18" />
      <path d={arc(300, 360, 66)} fill="none" stroke="#ef4444" stroke-width="18" />
      <text x="0" y="-8" text-anchor="middle" font-family={FONT} font-size="26" font-weight="900" fill="#111827">
        EGO
      </text>
      <path d="M0,12 L104,38" stroke={OUT} stroke-width="11" stroke-linecap="round" />
      <path d="M0,12 L104,38" stroke="#ef4444" stroke-width="5" stroke-linecap="round" />
      <circle cx="0" cy="12" r="10" fill={OUT} />
      <path d="M112,20 l10,-12 M116,34 l16,-2 M110,48 l12,10" stroke={OUT} stroke-width="5" stroke-linecap="round" />
    </g>
  );
}

/** The ROAST marquee sign. */
export function RoastSign({ x, y, s = 1, r = 0, text = 'ROAST' }: At & { text?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-84" y="-28" width="168" height="56" rx="12" fill="#7f1d1d" stroke={OUT} stroke-width="5" />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={-72 + i * 16} cy="-20" r="3.2" fill="#fde047" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={`b${i}`} cx={-72 + i * 16} cy="20" r="3.2" fill="#fde047" />
      ))}
      <text
        y="11"
        text-anchor="middle"
        font-family={FONT}
        font-size="32"
        font-weight="900"
        letter-spacing="3"
        fill="#fde047"
        stroke={OUT}
        stroke-width="5"
        paint-order="stroke"
      >
        {text}
      </text>
    </g>
  );
}

// ---------- ⚖️ Daniella said no ----------

/** A sheet of court paper, slightly crooked. */
export function CourtPaper({ x, y, w = 300, h = 360, r = 0, title = 'NOTICE' }: { x: number; y: number; w?: number; h?: number; r?: number; title?: string }) {
  const lines = [];
  for (let i = 0; i < Math.floor((h - 110) / 26); i++)
    lines.push(<rect key={i} x={-w / 2 + 30} y={-h / 2 + 84 + i * 26} width={(w - 60) * (i % 3 === 2 ? 0.6 : 1)} height="8" rx="4" fill="#cbd5e1" />);
  return (
    <g transform={T(x, y, 1, r)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="8" fill="#fffbeb" stroke={OUT} stroke-width="6" />
      <path
        d={`M${w / 2 - 50},${-h / 2} L${w / 2},${-h / 2 + 50} L${w / 2 - 50},${-h / 2 + 50} Z`}
        fill="#e7e2cf"
        stroke={OUT}
        stroke-width="4"
        stroke-linejoin="round"
      />
      <text x={-w / 2 + 30} y={-h / 2 + 56} font-family={FONT} font-size="28" font-weight="900" fill="#1e3a8a">
        {title}
      </text>
      {lines}
    </g>
  );
}

/** A judge's gavel. */
export function Gavel({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-7" y="10" width="14" height="112" rx="6" fill="#92400e" stroke={OUT} stroke-width="4.5" />
      <rect x="-54" y="-24" width="108" height="44" rx="12" fill="#b45309" stroke={OUT} stroke-width="5" />
      <rect x="-40" y="-24" width="12" height="44" fill="#facc15" stroke={OUT} stroke-width="3" />
      <rect x="28" y="-24" width="12" height="44" fill="#facc15" stroke={OUT} stroke-width="3" />
      <rect x="-48" y="-18" width="96" height="8" rx="4" fill="#fff" opacity="0.25" />
    </g>
  );
}

/** The red rubber stamp. */
export function Stamp({ x, y, s = 1, r = -14, text = 'DENIED', color = '#dc2626' }: At & { text?: string; color?: string }) {
  const w = 30 + text.length * 27;
  return (
    <g transform={T(x, y, s, r)} opacity="0.94">
      <rect x={-w / 2} y="-36" width={w} height="72" rx="12" fill="#fff" fill-opacity="0.55" stroke={color} stroke-width="9" />
      <rect x={-w / 2 + 10} y="-26" width={w - 20} height="52" rx="6" fill="none" stroke={color} stroke-width="3.5" />
      <text y="15" text-anchor="middle" font-family={FONT} font-size="42" font-weight="900" letter-spacing="2" fill={color}>
        {text}
      </text>
      <path d={`M${-w / 2 + 20},-14 l14,3 M${w / 2 - 40},18 l18,-2 M-10,-30 l10,2`} stroke="#fff" stroke-width="3" opacity="0.8" />
    </g>
  );
}

/** A black censor bar. */
export function CensorBar({ x, y, w = 160, h = 34, r = 0 }: { x: number; y: number; w?: number; h?: number; r?: number }) {
  return (
    <g transform={T(x, y, 1, r)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3" fill="#0b0b0f" stroke={OUT} stroke-width="3" />
      <text y={h * 0.18} text-anchor="middle" font-family={FONT} font-size={h * 0.5} font-weight="900" letter-spacing="3" fill="#3f3f46">
        CENSORED
      </text>
    </g>
  );
}

/** Daniella's briefcase. */
export function Briefcase({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path d="M-24,-46 L-24,-58 C-24,-64 -20,-66 -14,-66 L14,-66 C20,-66 24,-64 24,-58 L24,-46" fill="none" stroke={OUT} stroke-width="13" />
      <path d="M-24,-46 L-24,-58 C-24,-64 -20,-66 -14,-66 L14,-66 C20,-66 24,-64 24,-58 L24,-46" fill="none" stroke="#7c2d12" stroke-width="6" />
      <rect x="-80" y="-48" width="160" height="104" rx="14" fill="#7c2d12" stroke={OUT} stroke-width="5.5" />
      <path d="M-80,-10 L80,-10" stroke={OUT} stroke-width="4" />
      <rect x="-14" y="-20" width="28" height="22" rx="4" fill="#facc15" stroke={OUT} stroke-width="4" />
      <rect x="-70" y="-42" width="140" height="10" rx="5" fill="#fff" opacity="0.18" />
    </g>
  );
}

/** An invoice with a total nobody can afford. */
export function Invoice({ x, y, s = 1, r = 0, total = '₪∞' }: At & { total?: string }) {
  const zig = Array.from({ length: 10 }, (_, i) => `L${60 - i * 15},88 L${52.5 - i * 15},96`).join(' ');
  return (
    <g transform={T(x, y, s, r)}>
      <path d={`M-75,-88 L75,-88 L75,88 L67.5,96 ${zig} L-75,88 Z`} fill="#fff" stroke={OUT} stroke-width="5" stroke-linejoin="round" />
      <text x="0" y="-56" text-anchor="middle" font-family={FONT} font-size="24" font-weight="900" fill="#1e3a8a">
        INVOICE
      </text>
      {[-34, -14, 6, 26].map((ly, i) => (
        <g key={i}>
          <rect x="-56" y={ly} width={i % 2 ? 56 : 70} height="8" rx="4" fill="#cbd5e1" />
          <rect x="30" y={ly} width="26" height="8" rx="4" fill="#94a3b8" />
        </g>
      ))}
      <path d="M-56,46 L56,46" stroke={OUT} stroke-width="3" />
      <text x="-56" y="76" font-family={FONT} font-size="20" font-weight="900" fill="#111827">
        TOTAL
      </text>
      <text x="58" y="78" text-anchor="end" font-family={FONT} font-size="30" font-weight="900" fill="#dc2626">
        {total}
      </text>
    </g>
  );
}

/** A diploma scroll. */
export function Diploma({ x, y, s = 1, r = 0, title = 'CHARM SCHOOL' }: At & { title?: string }) {
  return (
    <g transform={T(x, y, s, r)}>
      <rect x="-100" y="-62" width="200" height="124" fill="#fef3c7" stroke={OUT} stroke-width="5" />
      <ellipse cx="-100" cy="0" rx="14" ry="62" fill="#fde68a" stroke={OUT} stroke-width="5" />
      <ellipse cx="100" cy="0" rx="14" ry="62" fill="#fde68a" stroke={OUT} stroke-width="5" />
      <text y="-24" text-anchor="middle" font-family={FONT} font-size="22" font-weight="900" fill="#7c2d12">
        {title}
      </text>
      <rect x="-60" y="-6" width="120" height="7" rx="3.5" fill="#d6c79a" />
      <rect x="-60" y="10" width="90" height="7" rx="3.5" fill="#d6c79a" />
      <circle cx="56" cy="34" r="17" fill="#dc2626" stroke={OUT} stroke-width="4" />
      <path d="M48,48 L44,70 L54,62 L58,72 L62,50" fill="#dc2626" stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />
    </g>
  );
}

// ---------- friends' worlds, reused ----------

/** One of Eli's cabbages. */
export function Cabbage({ x, y, s = 1, r = 0, kind = 'green', mood = 'happy' }: At & { kind?: string; mood?: 'happy' | 'calm' | 'thirsty' }) {
  return (
    <g transform={T(x, y, s, r)}>
      <svg x="-60" y="-60" width="120" height="120" overflow="visible">
        <CropSvg id={kind} mood={mood} />
      </svg>
    </g>
  );
}

/** A cabbage core: what's left once Eli's done. */
export function Core({ x, y, s = 1, r = 0 }: At) {
  return (
    <g transform={T(x, y, s, r)}>
      <path
        d="M-12,22 C-18,0 -16,-18 -8,-28 C-2,-34 2,-34 8,-28 C16,-18 18,0 12,22 Z"
        fill="#d9f99d"
        stroke="#2c3a1f"
        stroke-width="4"
        stroke-linejoin="round"
      />
      <path d="M-8,-20 C-2,-12 2,-12 8,-20 M-10,0 C-4,6 4,6 10,0" stroke="#84cc16" stroke-width="3" fill="none" />
      <ellipse cx="0" cy="24" rx="18" ry="5" fill="#84cc16" stroke="#2c3a1f" stroke-width="3" />
    </g>
  );
}

/** Schneider's hookah, lit. */
export function Hookah({ x, y, s = 1, r = 0, pipe = 1 }: At & { pipe?: number }) {
  return (
    <g transform={T(x, y, s, r)}>
      <svg x="-80" y="-96" width="160" height="192" overflow="visible">
        <HookahSvg pipe={pipe} smoking />
      </svg>
    </g>
  );
}

// ---------- the 20 scenes ----------

/** What sits behind the friend and what sits in front, per sticker. */
export interface Scene {
  back?: ComponentChildren;
  front?: ComponentChildren;
}

export const SCENES: Record<string, Scene> = {
  // ☀️ Good Morning: sunrise, coffee, flowers, sparkles
  'p1-iftach': {
    back: (
      <>
        <Sunburst x={262} y={200} r={176} />
        <SakuraBranch x={300} y={98} s={1.08} r={-8} />
      </>
    ),
    front: (
      <>
        <Mug x={110} y={322} s={1.08} r={-8} band="#f9a8d4" />
        <Petal x={420} y={232} r={30} s={1.4} />
        <Petal x={440} y={300} r={-20} s={1.1} />
        <Petal x={78} y={176} r={60} s={1.2} />
        <Sparkle x={96} y={96} s={1.2} />
        <Sparkle x={436} y={378} s={0.8} fill="#fff" />
        <GoodMorning x={262} y={56} s={1.05} r={-4} text="Ohayō!" />
      </>
    ),
  },
  'p1-skuchi': {
    back: <Sunburst x={240} y={196} r={180} c1="#fed7aa" c2="#fb923c" ring="#ea580c" n={22} />,
    front: (
      <>
        <ChipStack x={406} y={350} s={1.1} colors={['red', 'black', 'blue', 'red', 'green', 'gold']} />
        <Card x={98} y={300} s={1.12} r={-18} rank="A" suit="♥" red />
        <Card x={140} y={316} s={1.12} r={4} rank="K" suit="♠" />
        <Rose x={408} y={252} s={0.9} r={14} />
        <Sparkle x={88} y={110} s={1.3} />
        <Sparkle x={428} y={96} s={0.9} fill="#fff" />
        <Chip x={440} y={170} s={0.9} r={20} />
      </>
    ),
  },
  'p1-benel': {
    back: <RainbowBurst x={256} y={190} r={186} n={16} />,
    front: (
      <>
        <Keyboard x={256} y={384} s={1.25} r={-3} />
        <Mug x={432} y={250} s={0.82} r={10} body="#d1fae5" band="#22d3ee" heart={false} />
        <Sparkle x={86} y={98} s={1.3} fill="#a5f3fc" />
        <Sparkle x={430} y={90} s={1} fill="#f0abfc" />
        <Daisy x={84} y={290} s={1} r={12} />
      </>
    ),
  },
  'p1-irit': {
    back: <RingLight x={244} y={192} r={146} />,
    front: (
      <>
        <Phone x={412} y={300} s={1.1} r={12} screen="hearts" />
        <Rose x={84} y={330} s={1.05} r={-12} c="#f472b6" dark="#be185d" />
        <Daisy x={112} y={392} s={0.75} r={20} />
        <Sparkle x={420} y={112} s={1.4} />
        <Sparkle x={74} y={130} s={1} fill="#fff" />
        <Sparkle x={460} y={196} s={0.7} fill="#f9a8d4" />
        <Heart x={86} y={226} s={0.8} r={-18} fill="#f472b6" />
      </>
    ),
  },
  'p1-amit': {
    back: <Sunburst x={300} y={212} r={170} c1="#fef9c3" c2="#fde047" ring="#eab308" />,
    front: (
      <>
        <Painting x={130} y={300} s={1.05} r={-10} art="mochi" />
        <Brush x={226} y={392} s={0.95} r={-48} tip="#f472b6" />
        <Daisy x={430} y={360} s={1} r={-8} />
        <Daisy x={400} y={414} s={0.7} r={30} heart="#fb923c" />
        <Sparkle x={436} y={96} s={1.3} />
        <Sparkle x={84} y={110} s={0.9} fill="#fff" />
        <GoodMorning x={150} y={62} s={0.95} r={-6} text="Good Morning" />
      </>
    ),
  },

  // 🌶️ Spicy: chilies, flames, sweat drops
  'p2-eli': {
    back: <FlameCrown x={262} y={250} r={150} n={7} spread={170} s={1.2} />,
    front: (
      <>
        <Cabbage x={112} y={332} s={1.2} r={-14} kind="green" />
        <Chili x={418} y={320} s={1.25} r={40} />
        <Chili x={402} y={402} s={0.95} r={10} fill="#dc2626" />
        <Sweat x={404} y={134} s={1.4} r={18} />
        <Sweat x={440} y={196} s={1} r={30} />
        <Sweat x={110} y={146} s={1.1} r={-24} />
      </>
    ),
  },
  'p2-schneider': {
    back: (
      <>
        <Smoke x={380} y={110} s={1.6} />
        <Smoke
          x={120}
          y={86}
          s={1.15}
          r={20}
          bumps={[
            [0, 0, 28],
            [-26, 8, 20],
            [26, 6, 22],
            [-8, -20, 20],
          ]}
        />
      </>
    ),
    front: (
      <>
        <Hookah x={410} y={330} s={1.6} pipe={1} />
        <Chili x={90} y={330} s={1.15} r={-30} />
        <Flame x={414} y={470} s={0.55} />
        <Sweat x={92} y={214} s={1.1} r={-20} />
        <Sweat x={330} y={70} s={0.9} r={20} />
      </>
    ),
  },
  'p2-avramoon': {
    back: (
      <>
        <Moon x={404} y={78} s={0.95} r={10} />
        <Star x={300} y={60} s={0.8} />
        <Star x={74} y={70} s={0.6} fill="#fff" />
        <Star x={470} y={230} s={0.55} fill="#fff" />
      </>
    ),
    front: (
      <>
        <Rocket x={392} y={262} s={1.4} r={20} />
        <Shades x={196} y={246} s={1.06} r={-6} />
        <Sweat x={104} y={170} s={1.2} r={-24} />
        <Chili x={92} y={384} s={1.05} r={-18} />
        <Flame x={160} y={420} s={0.5} r={-10} />
      </>
    ),
  },
  'p2-ido': {
    back: <FlameCrown x={272} y={290} r={190} n={9} spread={190} s={1.05} />,
    front: (
      <>
        <DiscoBall x={92} y={140} s={1.05} />
        <Note x={432} y={130} s={1.2} r={12} />
        <Note x={86} y={300} s={0.95} r={-16} fill="#f472b6" />
        <NoSign x={430} y={330} s={1.05} r={10} />
        <Chili x={140} y={410} s={0.9} r={-10} />
        <Sweat x={392} y={208} s={1} r={20} />
      </>
    ),
  },
  'p2-daniella': {
    back: (
      <>
        <Burst x={236} y={200} s={2.7} n={14} fill="#fb923c" inner={0.72} />
        <Burst x={236} y={200} s={2.1} n={14} fill="#fde047" inner={0.75} r={12} />
      </>
    ),
    front: (
      <>
        <Gavel x={412} y={290} s={1.3} r={34} />
        <Chili x={96} y={340} s={1.15} r={-28} />
        <Sweat x={340} y={110} s={1.15} r={22} />
        <Sweat x={110} y={150} s={0.95} r={-20} />
        <Flame x={430} y={440} s={0.55} r={10} />
      </>
    ),
  },

  // 🔥 Roast Night: the stage, the mic, the fire
  'p3-iftach': {
    back: <Curtains x={256} y={232} w={440} h={400} />,
    front: (
      <>
        <FireWall x0={40} x1={472} y={448} h={110} seed={3} />
        <FigurineBox x={392} y={270} s={1.1} r={10} />
        <Mic x={82} y={324} s={1} r={-30} />
        <Sparkle x={420} y={110} s={1} />
      </>
    ),
  },
  'p3-skuchi': {
    back: <RoastStage x={256} y={226} r={208} />,
    front: (
      <>
        <FireWall x0={40} x1={472} y={448} h={100} seed={7} />
        <Cigar x={286} y={258} s={1.05} r={-14} />
        <Die x={92} y={150} s={1.1} r={-20} n={1} fill="#ef4444" pip="#fff" />
        <Die x={420} y={116} s={0.95} r={18} n={1} fill="#ef4444" pip="#fff" />
        <Mic x={86} y={326} s={1} r={-24} />
        <Chip x={430} y={368} s={0.95} r={-14} color="black" />
      </>
    ),
  },
  'p3-benel': {
    back: <BrickWall x={256} y={232} w={440} h={400} />,
    front: (
      <>
        <FireWall x0={40} x1={472} y={448} h={104} seed={11} />
        <Grass x={140} y={372} s={1.2} r={-6} />
        <Spinner x={420} y={122} s={1.1} />
        <Ping x={396} y={318} s={1.05} r={8} />
        <Mic x={80} y={190} s={0.9} r={-34} />
      </>
    ),
  },
  'p3-irit': {
    back: <RoastStage x={256} y={226} r={208} />,
    front: (
      <>
        <FireWall x0={40} x1={472} y={448} h={100} seed={5} />
        <Stopwatch x={102} y={170} s={1.05} r={-14} />
        <Phone x={98} y={344} s={0.9} r={-14} screen="live" body="#c4b5fd" />
        <MicStand x={436} y={262} s={0.9} r={6} />
      </>
    ),
  },
  'p3-amit': {
    back: <BrickWall x={256} y={240} w={440} h={384} r={2} />,
    front: (
      <>
        <FireWall x0={40} x1={472} y={448} h={100} seed={13} />
        <Painting x={150} y={244} s={1.12} r={-8} art="onigiri" sold unfinished />
        <RoastSign x={160} y={74} s={1.05} r={-6} />
        <Mic x={440} y={168} s={0.85} r={26} />
      </>
    ),
  },

  // ⚖️ Daniella Said No: court papers, the gavel, DENIED, censor bars
  'p4-eli': {
    back: <CourtPaper x={256} y={230} w={380} h={400} r={-4} title="CEASE & DESIST" />,
    front: (
      <>
        <Core x={92} y={362} s={1.2} r={-10} />
        <Core x={152} y={398} s={0.95} r={12} />
        <Core x={412} y={392} s={1.05} r={8} />
        <Cabbage x={426} y={284} s={0.9} r={14} kind="red" mood="thirsty" />
        <Stamp x={330} y={300} s={1.05} r={-16} />
        <Gavel x={92} y={176} s={0.95} r={-30} />
      </>
    ),
  },
  'p4-schneider': {
    back: <CourtPaper x={256} y={222} w={370} h={390} r={5} title="EXPELLED" />,
    front: (
      <>
        <CensorBar x={262} y={186} w={250} h={44} r={4} />
        <Diploma x={112} y={318} s={0.78} r={-14} />
        <Stamp x={392} y={300} s={0.95} r={-18} />
        <Gavel x={434} y={150} s={0.9} r={30} />
      </>
    ),
  },
  'p4-avramoon': {
    back: (
      <>
        <CourtPaper x={256} y={240} w={390} h={390} r={-3} title="RULING" />
        <Moon x={434} y={78} s={0.9} r={12} />
      </>
    ),
    front: (
      <>
        <EgoGauge x={378} y={262} s={1.05} r={-6} />
        <Stamp x={130} y={108} s={0.8} r={-18} />
        <Gavel x={84} y={300} s={0.85} r={-28} />
        <Star x={336} y={48} s={0.6} />
      </>
    ),
  },
  'p4-ido': {
    back: <CourtPaper x={256} y={226} w={380} h={400} r={4} title="GROUP REMOVED" />,
    front: (
      <>
        <Phone x={404} y={240} s={1.4} r={10} screen="chat" body="#fde047" />
        <CensorBar x={404} y={226} w={110} h={26} r={10} />
        <Bubble x={380} y={104} w={130} h={46} r={6} fill="#1d2830" ink="#9fb3bf" text="+ 1 group" tail="left" />
        <Stamp x={404} y={322} s={0.88} r={-14} />
        <Gavel x={78} y={318} s={0.85} r={-36} />
      </>
    ),
  },
  'p4-daniella': {
    back: <CourtPaper x={256} y={226} w={380} h={400} r={-5} title="BILLABLE HOURS" />,
    front: (
      <>
        <Invoice x={404} y={252} s={1.05} r={10} />
        <Briefcase x={98} y={330} s={0.85} r={-8} />
        <Stamp x={404} y={318} s={0.9} r={-18} text="BILLED" />
        <Gavel x={96} y={176} s={0.9} r={-26} />
      </>
    ),
  },
};
