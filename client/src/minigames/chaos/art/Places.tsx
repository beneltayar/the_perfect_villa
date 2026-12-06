import type { ComponentChildren, JSX } from 'preact';
import { PLACE_H, PLACE_W, PLACES, slotBox, type PlaceId } from '../places';

const OUT = '#1f1a17';

/**
 * The places an item is hunted through, each a flat drawing behind its products (which are real
 * buttons laid over it, see `PLACES[id].slots`): a fridge wall, a supermarket, a pitzutziya, a
 * health shop, a web shop's page and a delivery app. The kind of place is in its colours and its
 * fixtures: no logos, and a real name only as words in the game's own lettering.
 *
 * `front` is the little that goes over the products: the shine on a fridge's glass, a door handle.
 * Whatever is drawn here and isn't a product to tap is small, pale and has no dark outline
 * (`Stock`), or is plainly not food on a shelf. No ids or defs, like the cartoons. The small moving
 * parts (`chs-a-…`) are CSS animations, all off under reduced motion.
 */
export function PlaceArt({ place, front = false }: { place: PlaceId; front?: boolean }) {
  const draw = front ? FRONTS[place] : SCENES[place];
  if (!draw) return null;
  return (
    <svg class={'chs-place-art' + (front ? ' chs-place-front' : '')} viewBox={`0 0 ${PLACE_W} ${PLACE_H}`} aria-hidden="true">
      {draw()}
    </svg>
  );
}

function Words({ x, y, size = 13, fill = OUT, anchor = 'middle', children }: { x: number; y: number; size?: number; fill?: string; anchor?: string; children: ComponentChildren }) {
  return (
    <text x={x} y={y} text-anchor={anchor} font-size={size} font-weight="900" fill={fill} font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif">
      {children}
    </text>
  );
}

type Box = ReturnType<typeof slotBox>;
const boxes = (id: PlaceId): Box[] => PLACES[id].slots.map((_, i) => slotBox(id, i));
/** What a standing product's feet are on: its shelf, or the top of the box under it. */
const foot = (b: Box): number => b.y + b.h - Math.round(b.h * 0.07);
/** The shelf itself. */
const shelfOf = (b: Box): number => foot(b) + b.lift;

/** The stretches of a shelf, between `from` and `to`, that no product stands in. */
function gaps(from: number, to: number, taken: Box[]): [number, number][] {
  const out: [number, number][] = [];
  let x = from;
  for (const b of [...taken].sort((a, c) => a.x - c.x)) {
    if (b.x - 2 > x) out.push([x, b.x - 2]);
    x = Math.max(x, b.x + b.w + 2);
  }
  if (to > x) out.push([x, to]);
  return out;
}

type StockKind = 'can' | 'bottle' | 'box' | 'jar';

/**
 * What else is on a shelf, at the back: small, pale and without an outline, so it's never taken for
 * something to tap. It fills the stretch from `from` to `to`, standing on `y`.
 */
function Stock({ from, to, y, tones, kinds, seed = 0 }: { from: number; to: number; y: number; tones: string[]; kinds: StockKind[]; seed?: number }) {
  const step = 10.5;
  const n = Math.floor((to - from) / step);
  const pad = (to - from - n * step) / 2;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = from + pad + i * step + 1.2;
        const w = step - 2.4;
        const fill = tones[(i * 2 + seed) % tones.length];
        const kind = kinds[(i + seed) % kinds.length];
        const h = (kind === 'bottle' ? 21 : kind === 'jar' ? 13 : 16) + ((i * 7 + seed * 3) % 3) * 2;
        if (kind === 'bottle')
          return (
            <g key={i}>
              <path d={`M${x},${y} v${-(h - 8)} c0,-2.4 ${w * 0.28},-3 ${w * 0.28},-5 v-3 h${w * 0.44} v3 c0,2 ${w * 0.28},2.6 ${w * 0.28},5 v${h - 8} Z`} fill={fill} />
              <rect x={x} y={y - (h - 8) * 0.72} width={w} height="4.4" fill="#ffffff" opacity="0.5" />
            </g>
          );
        if (kind === 'jar')
          return (
            <g key={i}>
              <rect x={x} y={y - h + 3} width={w} height={h - 3} rx="1.8" fill={fill} />
              <rect x={x + 0.8} y={y - h} width={w - 1.6} height="3.6" rx="1" fill={fill} />
              <rect x={x + 0.8} y={y - h} width={w - 1.6} height="3.6" rx="1" fill={OUT} opacity="0.16" />
              <rect x={x + 1.4} y={y - h + 6} width={w - 2.8} height="4" fill="#ffffff" opacity="0.55" />
            </g>
          );
        return (
          <g key={i}>
            <rect x={x} y={y - h} width={w} height={h} rx={kind === 'can' ? 1.8 : 0.6} fill={fill} />
            <rect x={x} y={kind === 'can' ? y - h + 1.2 : y - h * 0.62} width={w} height={kind === 'can' ? 2 : 4.6} fill="#ffffff" opacity="0.5" />
          </g>
        );
      })}
    </g>
  );
}

/** A price tag on a shelf's edge. */
function Tag({ x, y, h = 7, sale = false }: { x: number; y: number; h?: number; sale?: boolean }) {
  return (
    <g>
      <rect x={x - 11} y={y} width="22" height={h} rx="1.2" fill={sale ? '#fde047' : '#ffffff'} stroke={OUT} stroke-width="0.8" />
      <path d={`M${x - 7},${y + h / 2} h5 M${x + 1},${y + h / 2} h6`} stroke={sale ? '#b91c1c' : '#475569'} stroke-width="1.4" stroke-linecap="round" />
    </g>
  );
}

/** The box a product stands on, where it has one. */
function Riser({ b, fill, line }: { b: Box; fill: string; line: string }) {
  if (!b.lift) return null;
  const y = foot(b);
  return (
    <g>
      <rect x={b.x + 3} y={y} width={b.w - 6} height={b.lift} rx="1" fill={fill} stroke={OUT} stroke-width="1.2" />
      <path d={`M${b.x + b.w / 2},${y + 0.6} v${b.lift - 1.2} M${b.x + 7},${y + b.lift / 2} h6 M${b.x + b.w - 13},${y + b.lift / 2} h6`} stroke={line} stroke-width="1.3" stroke-linecap="round" />
    </g>
  );
}

/** The shine on a pane of glass, over whatever is behind it. */
function Sheen({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#bfe8fb" opacity="0.1" />
      <path
        d={`M${x + w * 0.2},${y} L${x + w * 0.36},${y} L${x},${y + h * 0.5} L${x},${y + h * 0.28} Z M${x + w * 0.46},${y} L${x + w * 0.52},${y} L${x},${y + h * 0.72} L${x},${y + h * 0.64} Z M${x + w},${y + h * 0.6} L${x + w},${y + h * 0.7} L${x + w * 0.74},${y + h} L${x + w * 0.66},${y + h} Z`}
        fill="#ffffff"
        opacity="0.2"
      />
    </g>
  );
}

const snow = (x: number, y: number): string => `M${x - 4},${y} h8 M${x},${y - 4} v8 M${x - 2.8},${y - 2.8} l5.6,5.6 M${x + 2.8},${y - 2.8} l-5.6,5.6`;

/** The three doors of the fridge wall: where each starts and ends. */
const DOORS: [number, number][] = [
  [6, 114],
  [114, 222],
  [222, 330],
];
const CHILLED = ['#a9d8ea', '#f2c1bd', '#bfe3c1', '#f3dcae', '#c3cdee'];

/** AM:PM: the fridge wall of a round-the-clock shop, white light on turquoise. */
function AmPm() {
  const bs = boxes('ampm');
  return (
    <>
      <rect width="336" height="216" fill="#dfeef2" />
      <rect y="210" width="336" height="6" fill="#b9c7cf" />
      {/* the sign: its name, its hours, day and night */}
      <rect width="336" height="25" fill="#12b0c6" />
      <rect y="21" width="336" height="4" fill="#0b8fa3" />
      <Words x={13} y={17.4} size={14.5} anchor="start" fill="#ffffff">
        AM:PM
      </Words>
      <rect x="80" y="5" width="40" height="13" rx="6.5" fill="#ffffff" />
      <Words x={100} y={15.2} size={9} fill="#0b8fa3">
        24/7
      </Words>
      <path d="M270,2.4 v2.4 M270,16.8 v2.4 M261.4,10.8 h2.4 M276.2,10.8 h2.4 M264,4.8 l1.7,1.7 M274.3,15.1 l1.7,1.7 M276,4.8 l-1.7,1.7 M265.7,15.1 l-1.7,1.7" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" />
      <circle cx="270" cy="10.8" r="4.4" fill="#fde047" stroke={OUT} stroke-width="1" />
      <circle cx="288" cy="8" r="1.5" fill="#ffffff" />
      <circle cx="288" cy="14" r="1.5" fill="#ffffff" />
      <circle cx="306" cy="10.8" r="6" fill="#ffffff" stroke={OUT} stroke-width="1" />
      <circle cx="309.4" cy="8.6" r="5.4" fill="#12b0c6" />
      <circle class="chs-a-twinkle" cx="324" cy="6" r="1.2" fill="#ffffff" />
      <circle class="chs-a-twinkle" style={{ animationDelay: '-0.5s' }} cx="320" cy="16" r="1" fill="#ffffff" />
      {/* the cabinet: dark frames, a cold white light in every door */}
      <rect x="3" y="25" width="330" height="186" fill="#1e293b" stroke={OUT} stroke-width="2" />
      {DOORS.map(([x0, x1], d) => (
        <g key={d}>
          <rect x={x0 + 5} y="31" width={x1 - x0 - 10} height="175" fill="#d6f1fa" />
          <rect x={x0 + 5} y="34" width="3.4" height="172" fill="#f2fcff" />
          <rect x={x1 - 8.4} y="34" width="3.4" height="172" fill="#f2fcff" />
          <rect class={d === 1 ? 'chs-a-flicker' : undefined} x={x0 + 5} y="31" width={x1 - x0 - 10} height="3.6" fill="#ffffff" />
          {bs
            .filter((b) => b.x >= x0 && b.x < x1)
            .map((b, r) => {
              const y = shelfOf(b);
              return (
                <g key={r}>
                  {gaps(x0 + 10, x1 - 10, [b]).map(([from, to]) => (
                    <Stock key={from} from={from} to={to} y={y} tones={CHILLED} kinds={(d + r) % 2 ? ['bottle', 'can', 'bottle'] : ['can', 'can', 'bottle']} seed={d * 3 + r} />
                  ))}
                  <rect x={x0 + 5} y={y} width={x1 - x0 - 10} height="2.6" fill="#f8fafc" stroke={OUT} stroke-width="0.9" />
                  <rect x={x0 + 5.5} y={y + 2.6} width={x1 - x0 - 11} height="6.2" fill="#b7cfdb" />
                  <Tag x={b.x + b.w / 2} y={y + 3} h={5.4} sale={(d + r) % 3 === 0} />
                </g>
              );
            })}
        </g>
      ))}
      {/* snowflakes drifting down */}
      {[
        [98, 50, 0],
        [130, 62, 1],
        [312, 60, 2],
        [96, 170, 3],
      ].map(([x, y, i]) => (
        <path key={i} class="chs-a-snow" style={{ animationDelay: `${-i * 0.9}s` }} d={snow(x, y)} stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" />
      ))}
    </>
  );
}

/** Over the products: the glass of each door, and its handle. */
function AmPmFront() {
  return (
    <>
      {DOORS.map(([x0, x1], d) => (
        <g key={d}>
          <Sheen x={x0 + 5} y={31} w={x1 - x0 - 10} h={175} />
          <rect x={x1 - 9.6} y="100" width="4.8" height="40" rx="2.4" fill="#e2e8f0" stroke={OUT} stroke-width="1.1" />
        </g>
      ))}
    </>
  );
}

const DRY = ['#d9c59c', '#d0b084', '#c3cba6', '#d8b09c', '#c5b9a0'];

/** Tiv Taam: a big supermarket. A tall shelf under a red sign, and the deli counter with its sausages. */
function TivTaam() {
  const bs = boxes('tivtaam');
  const shelf = bs.filter((b) => b.x < 200);
  const levels = [...new Set(shelf.map(shelfOf))];
  return (
    <>
      <rect width="336" height="216" fill="#f5ecd9" />
      <rect width="336" height="6" fill="#d9ccb0" />
      {/* a chequered floor */}
      <rect y="202" width="336" height="14" fill="#ece5d6" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={i * 28} y={i % 2 ? 202 : 209} width="28" height="7" fill="#cfc6b3" />
      ))}
      {/* the signs overhead */}
      <g class="chs-a-swing">
        <path d="M44,0 v9 M160,0 v9" stroke={OUT} stroke-width="1.4" />
        <rect x="28" y="8" width="148" height="22" rx="4" fill="#d92d27" stroke={OUT} stroke-width="1.8" />
        <Words x={102} y={24.2} fill="#ffffff">
          Tiv Taam
        </Words>
      </g>
      <g class="chs-a-swing" style={{ animationDelay: '-1.1s' }}>
        <path d="M201,0 v9" stroke={OUT} stroke-width="1.2" />
        <circle cx="201" cy="19.4" r="11" fill="#fde047" stroke={OUT} stroke-width="1.6" />
        <Words x={201} y={22.8} size={9} fill="#b91c1c">
          1+1
        </Words>
      </g>
      <path d="M240,0 v9 M296,0 v9" stroke={OUT} stroke-width="1.4" />
      <rect x="226" y="8" width="84" height="19" rx="3" fill="#fffdf5" stroke={OUT} stroke-width="1.6" />
      <Words x={268} y={21.8} size={10.5} fill="#b91c1c">
        DELI
      </Words>
      {/* the tall shelf */}
      <rect x="6" y="34" width="192" height="168" fill="#eadcbf" stroke={OUT} stroke-width="2" />
      {[48, 60, 126, 138].map((y, r) => Array.from({ length: 11 }, (_, i) => <circle key={`${y}-${i}`} cx={22 + i * 16 + (r % 2 ? 8 : 0)} cy={y} r="1.2" fill="#d6c59f" />))}
      {levels.map((y, r) => {
        const here = shelf.filter((b) => shelfOf(b) === y);
        return (
          <g key={y}>
            {gaps(14, 190, here).map(([from, to]) => (
              <Stock key={from} from={from} to={to} y={y} tones={DRY} kinds={['box', 'jar', 'can']} seed={r * 2 + Math.round(from)} />
            ))}
            {here.map((b, i) => (
              <Riser key={i} b={b} fill="#d6a96a" line="#b08040" />
            ))}
            <rect x="6" y={y} width="192" height="4.4" fill="#f8fafc" stroke={OUT} stroke-width="1.2" />
            <rect x="6.6" y={y + 4.4} width="190.8" height="8" fill="#d92d27" />
            {here.map((b, i) => (
              <Tag key={i} x={b.x + b.w / 2} y={y + 5} sale={(r + i) % 2 === 0} />
            ))}
          </g>
        );
      })}
      <rect x="12" y="192.4" width="180" height="9.6" fill="#cdbf9f" />
      <rect x="6" y="34" width="6" height="168" fill="#9aa4b2" stroke={OUT} stroke-width="1.3" />
      <rect x="192" y="34" width="6" height="168" fill="#9aa4b2" stroke={OUT} stroke-width="1.3" />
      {/* the deli: white tiles, a rail of sausages */}
      <rect x="204" y="34" width="132" height="96" fill="#fbf7ee" />
      <path d="M204,58 h132 M204,82 h132 M204,106 h132 M230,34 v96 M256,34 v96 M282,34 v96 M308,34 v96" stroke="#e7decb" stroke-width="1.2" />
      <path d="M206,37 H336" stroke={OUT} stroke-width="3" stroke-linecap="round" />
      <path d="M206,37 H336" stroke="#cbd5e1" stroke-width="1.3" stroke-linecap="round" />
      {(
        [
          [216, 21, '#9f2d20'],
          [234, 28, '#7c2d12'],
          [253, 18, '#b4533a'],
          [277, 26, '#9f2d20'],
          [299, 20, '#7c2d12'],
          [320, 25, '#b4533a'],
        ] as [number, number, string][]
      ).map(([x, len, fill], i) => (
        <g key={x} class="chs-a-swing" style={{ animationDelay: `${-i * 0.7}s` }}>
          <path d={`M${x},37 v7`} stroke={OUT} stroke-width="1.1" />
          <rect x={x - 4.6} y="43" width="9.2" height={len} rx="4.6" fill={fill} stroke={OUT} stroke-width="1.1" />
          <path d={`M${x - 4.6},47 h9.2 M${x - 4.6},${39 + len} h9.2`} stroke="#fde9b8" stroke-width="1.3" />
        </g>
      ))}
      {/* its counter, and what's laid out behind the glass */}
      <rect x="205" y="133" width="126" height="56" fill="#e3f1f3" stroke={OUT} stroke-width="1.6" />
      <rect x="206" y="185.6" width="124" height="3" fill="#f8fafc" />
      <path d="M211,185.6 v-13 l27,-5 v18 Z" fill="#edd27c" />
      <circle cx="220" cy="179" r="2" fill="#d8b858" />
      <circle cx="230" cy="174.6" r="1.5" fill="#d8b858" />
      <rect x="216" y="156" width="9" height="6" fill="#ffffff" stroke="#94a3b8" stroke-width="0.7" />
      <path d="M220.5,162 v8" stroke="#94a3b8" stroke-width="0.9" />
      <rect x="296" y="171.6" width="30" height="14" rx="5" fill="#e3a29b" />
      <rect x="296" y="171.6" width="30" height="4.6" rx="2.3" fill="#f3d2cc" />
      <circle cx="301" cy="164" r="4.4" fill="#c9806c" />
      <circle cx="310" cy="164" r="4.4" fill="#c9806c" />
      <circle cx="319" cy="164" r="4.4" fill="#c9806c" />
      <rect x="202" y="128" width="134" height="5" fill="#f8fafc" stroke={OUT} stroke-width="1.4" />
      <rect x="203" y="189" width="133" height="13" fill="#d92d27" stroke={OUT} stroke-width="1.6" />
      <path d="M204,195.5 h132" stroke="#ffffff" stroke-width="1.6" opacity="0.85" />
      <path d="M0,202 h336" stroke={OUT} stroke-width="2" />
    </>
  );
}

function TivTaamFront() {
  return (
    <>
      <Sheen x={206} y={134} w={124} h={51} />
      <path d="M209,137 h118" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.6" />
    </>
  );
}

const SNACK = ['#f2c94c', '#e2695a', '#7fb86a', '#ee9b4a', '#6aa9d8', '#d67fb0'];
const PACKS = ['#8f6f4c', '#a3825c', '#7b6a58', '#a98b6a', '#93604a', '#73806a'];
const SEEDS = ['#3b3430', '#ece3cf', '#d9a45f', '#a9c47a', '#b9773a'];

/** A pitzutziya: crammed. A drinks fridge, bags of snacks on hooks, and a counter over bins of seeds and nuts. */
function Kiosk() {
  const bs = boxes('kiosk');
  const cold = bs.filter((b) => b.x < 108);
  const hung = bs.filter((b) => b.as === 'hang');
  const counter = bs.filter((b) => b.x >= 108 && b.as !== 'hang');
  return (
    <>
      <rect width="336" height="216" fill="#6b4a2f" />
      {[136, 164, 192, 220, 248, 276, 304].map((x) => (
        <path key={x} d={`M${x},32 V176`} stroke="#5c3f27" stroke-width="1.4" />
      ))}
      {/* shelves of small packs behind the counter */}
      {[101, 117].map((y, r) => (
        <g key={y}>
          {Array.from({ length: 21 }, (_, i) => (
            <rect key={i} x={112 + i * 10.6} y={y} width="8.6" height="11" rx="0.8" fill={PACKS[(i * 5 + r * 2) % PACKS.length]} />
          ))}
          <rect x="108" y={y + 11} width="228" height="2.4" fill="#4a321f" />
        </g>
      ))}
      {/* the lit sign, and the edge of the awning */}
      <rect width="336" height="23" fill="#fde047" />
      <Words x={168} y={18.4} size={15.5} fill="#b91c1c">
        Kiosk
      </Words>
      <circle cx="24" cy="11.4" r="9" fill="#dc2626" stroke={OUT} stroke-width="1.4" />
      <Words x={24} y={14.8} size={9.4} fill="#ffffff">
        24
      </Words>
      <rect x="274" y="4" width="54" height="15.4" rx="3" fill="#1f2937" stroke={OUT} stroke-width="1.2" />
      <g class="chs-a-twinkle">
        <Words x={301} y={15.4} size={9.4} fill="#4ade80">
          OPEN
        </Words>
      </g>
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${i * 24},23 h24 v2 a12,6.4 0 0 1 -24,0 Z`} fill={i % 2 ? '#fff7ed' : '#dc2626'} stroke={OUT} stroke-width="1.1" stroke-linejoin="round" />
      ))}
      {/* the drinks fridge */}
      <rect x="4" y="32" width="104" height="182" rx="4" fill="#dc2626" stroke={OUT} stroke-width="2" />
      <rect x="9" y="35" width="94" height="11" rx="2" fill="#fff7ed" stroke={OUT} stroke-width="1.1" />
      <Words x={62} y={43.8} size={8.4} fill="#b91c1c">
        COLD
      </Words>
      <path d={snow(31, 40.5)} stroke="#38bdf8" stroke-width="1.3" stroke-linecap="round" />
      <rect x="10" y="49" width="92" height="159" fill="#d6f1fa" stroke={OUT} stroke-width="1.4" />
      <rect class="chs-a-flicker" x="11" y="50" width="90" height="3.4" fill="#ffffff" />
      {cold.map((b, r) => {
        const y = shelfOf(b);
        return (
          <g key={r}>
            {gaps(14, 98, [b]).map(([from, to]) => (
              <Stock key={from} from={from} to={to} y={y} tones={CHILLED} kinds={r % 2 ? ['bottle', 'can'] : ['can', 'bottle', 'can']} seed={r + 1} />
            ))}
            <rect x="10" y={y} width="92" height="2.6" fill="#f8fafc" stroke={OUT} stroke-width="0.9" />
          </g>
        );
      })}
      <path d="M16,211 h80" stroke="#7f1d1d" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="5 3" />
      {/* the rail: strips of small snack bags, and the bags the products hang in */}
      <path d="M110,34 H336" stroke={OUT} stroke-width="3" stroke-linecap="round" />
      <path d="M110,34 H336" stroke="#cbd5e1" stroke-width="1.3" stroke-linecap="round" />
      {[
        [176, 4, 0],
        [251, 3, 2],
        [325, 4, 3],
      ].map(([x, n, k]) => (
        <g key={x} class="chs-a-swing" style={{ animationDelay: `${-k * 0.6}s` }}>
          <path d={`M${x},34 v${6 + n * 15}`} stroke={OUT} stroke-width="1.1" />
          {Array.from({ length: n }, (_, i) => (
            <g key={i}>
              <rect x={x - 6.5} y={39 + i * 15} width="13" height="12.4" rx="2" fill={SNACK[(i + k) % SNACK.length]} stroke={OUT} stroke-width="0.8" />
              <path d={`M${x - 4},${41.4 + i * 15} h8 M${x - 4},${49 + i * 15} h8`} stroke="#ffffff" stroke-width="0.9" opacity="0.7" />
            </g>
          ))}
        </g>
      ))}
      {hung.map((b, i) => {
        const cx = b.x + b.w / 2;
        return (
          <g key={i}>
            <path d={`M${cx},34 v${b.y - 30}`} stroke={OUT} stroke-width="1.6" />
            <rect x={b.x + 1.5} y={b.y + 2} width={b.w - 3} height={b.h - 3} rx="4" fill="#ffffff" fill-opacity="0.17" stroke="#fff7ed" stroke-opacity="0.8" stroke-width="1.1" />
            <rect x={b.x + 1.5} y={b.y + 2} width={b.w - 3} height="10.4" rx="2" fill={SNACK[(i * 2 + 1) % SNACK.length]} stroke={OUT} stroke-width="1.2" />
            <circle cx={cx} cy={b.y + 7.2} r="2" fill="#3a2a1e" />
          </g>
        );
      })}
      {/* the counter: sweets boxes on top, bins of seeds and nuts in its front */}
      {counter.map((b, i) => (
        <Riser key={i} b={b} fill={i % 2 ? '#f9a8d4' : '#fde047'} line="#b91c1c" />
      ))}
      <rect x="108" y="176" width="228" height="5" fill="#e0b070" stroke={OUT} stroke-width="1.4" />
      <rect x="108" y="181" width="228" height="35" fill="#8a5a2b" />
      {SEEDS.map((fill, k) => {
        const x = 113 + k * 44.4;
        return (
          <g key={k}>
            <rect x={x} y="185" width="40" height="29" rx="2" fill="#fdf6e3" fill-opacity="0.2" stroke={OUT} stroke-width="1.2" />
            <path d={`M${x + 1},213.4 v-12 q19,${-9 - (k % 2) * 3} 38,0 v12 Z`} fill={fill} />
            <path d={`M${x + 26},197 l8,-9`} stroke={OUT} stroke-width="3" stroke-linecap="round" />
            <path d={`M${x + 26},197 l8,-9`} stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round" />
            <rect x={x + 3} y="187.4" width="11" height="6.4" fill="#ffffff" stroke={OUT} stroke-width="0.7" />
            <path d={`M${x + 5.4},190.6 h6`} stroke="#b91c1c" stroke-width="1.2" stroke-linecap="round" />
          </g>
        );
      })}
    </>
  );
}

function KioskFront() {
  return (
    <>
      <Sheen x={10.7} y={49.7} w={90.6} h={157.6} />
      <rect x="96.4" y="108" width="4.8" height="40" rx="2.4" fill="#e2e8f0" stroke={OUT} stroke-width="1.1" />
    </>
  );
}

const PILLS = ['#cfe6d6', '#f1d9b5', '#cfdcf0', '#ecc9c9', '#ddd3ee'];

/** The health shop: a white shelf unit under a green cross, and a bargain basket. */
function Pharm() {
  const bs = boxes('pharm');
  const shelf = bs.filter((b) => b.x >= 98);
  const bin = bs.filter((b) => b.x < 98);
  const levels = [...new Set(shelf.map(shelfOf))];
  return (
    <>
      <rect width="336" height="216" fill="#e6f5ec" />
      {/* a shiny tiled floor */}
      <rect y="202" width="336" height="14" fill="#f4f8f6" />
      <path d="M0,209 h336 M40,202 l-8,14 M104,202 l-4,14 M168,202 v14 M232,202 l4,14 M296,202 l8,14" stroke="#d3e2d9" stroke-width="1.2" />
      {/* the sign, and the green cross on its bracket */}
      <rect x="92" y="4" width="184" height="23" rx="11.5" fill="#ffffff" stroke={OUT} stroke-width="1.8" />
      <path d="M106,22 c-2,-8 2,-14 11,-15 c1,9 -3,14 -11,15 Z" fill="#22c55e" stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <path d="M107,21 l7,-9" stroke={OUT} stroke-width="1" stroke-linecap="round" />
      <Words x={192} y={20.4} fill="#166534">
        Health shop
      </Words>
      <path d="M312,0 v4" stroke={OUT} stroke-width="1.6" />
      <rect x="298" y="3" width="28" height="24" rx="3" fill="#14532d" stroke={OUT} stroke-width="1.6" />
      <path class="chs-a-twinkle" d="M309,7 h6 v5 h5 v6 h-5 v5 h-6 v-5 h-5 v-6 h5 Z" fill="#4ade80" />
      {/* a poster */}
      <rect x="12" y="36" width="72" height="62" rx="3" fill="#ffffff" stroke={OUT} stroke-width="1.6" />
      <path class="chs-a-beat" d="M48,84 c-13,-9 -19,-16 -19,-24 c0,-10 13,-12 19,-3 c6,-9 19,-7 19,3 c0,8 -6,15 -19,24 Z" fill="#f87171" stroke={OUT} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M32,66 h9 l3,-7 l6,14 l3,-7 h11" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" />
      <path d="M22,91 h52" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round" />
      {/* the bargain basket, and what's piled in it */}
      <path d="M22,196 l-4,8 M76,196 l4,8" stroke={OUT} stroke-width="2.4" stroke-linecap="round" />
      {bin.map((b, i) => (
        <g key={i}>
          <rect x={b.x - 12} y={foot(b) - 13} width="13" height="15" rx="1" fill={PILLS[1]} transform={`rotate(-14 ${b.x - 6} ${foot(b)})`} />
          <rect x={b.x + b.w - 2} y={foot(b) - 15} width="14" height="17" rx="1" fill={PILLS[2]} transform={`rotate(12 ${b.x + b.w + 5} ${foot(b)})`} />
          <rect x={b.x + b.w - 16} y={foot(b) - 9} width="14" height="11" rx="1" fill={PILLS[3]} transform={`rotate(-8 ${b.x + b.w - 9} ${foot(b)})`} />
        </g>
      ))}
      <path d="M6,160 h86 l-8,37 h-70 Z" fill="#e2e8f0" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
      <path d="M8.6,172 h80.8 M11.4,184 h75.2 M24,160 l4,37 M42,160 l2,37 M58,160 l-2,37 M76,160 l-4,37" stroke="#94a3b8" stroke-width="1.3" />
      <rect x="4" y="157" width="90" height="5" rx="2.5" fill="#cbd5e1" stroke={OUT} stroke-width="1.4" />
      <g class="chs-a-sway">
        <path d="M84,158 v-26" stroke={OUT} stroke-width="1.4" />
        <circle cx="84" cy="124" r="10" fill="#fde047" stroke={OUT} stroke-width="1.5" />
        <Words x={84} y={127.2} size={7.6} fill="#b91c1c">
          -50%
        </Words>
      </g>
      {/* the shelf unit */}
      <rect x="98" y="30" width="232" height="172" rx="3" fill="#ffffff" stroke={OUT} stroke-width="2" />
      <rect x="104" y="42" width="220" height="136" fill="#eef7f1" />
      <path d="M99,30.6 h230 v10.4 h-230 Z" fill="#16a34a" />
      <Words x={214} y={39.4} size={8} fill="#ffffff">
        VITAMINS
      </Words>
      {levels.map((y, r) => {
        const here = shelf.filter((b) => shelfOf(b) === y);
        return (
          <g key={y}>
            {gaps(108, 320, here).map(([from, to]) => (
              <Stock key={from} from={from} to={to} y={y} tones={PILLS} kinds={['jar', 'bottle', 'jar', 'box']} seed={r * 3 + Math.round(from)} />
            ))}
            {here.map((b, i) =>
              b.lift ? (
                <g key={i}>
                  <rect x={b.x + 2} y={foot(b)} width={b.w - 4} height={b.lift} fill="#dbeafe" stroke={OUT} stroke-width="1.1" />
                  <path d={`M${b.x + 5},${foot(b) + 3} h${b.w - 10}`} stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" />
                </g>
              ) : null,
            )}
            <rect x="98" y={y} width="232" height="4.4" fill="#f8fafc" stroke={OUT} stroke-width="1.2" />
            <rect x="99" y={y + 4.4} width="230" height="7.6" fill="#d7f0df" />
            {here.map((b, i) => {
              const x = b.x + b.w / 2;
              return (
                <g key={i}>
                  <rect x={x - 10} y={y + 4.8} width="20" height="6.8" rx="1.4" fill="#ffffff" stroke={OUT} stroke-width="0.8" />
                  <circle cx={x - 5.4} cy={y + 8.2} r="1.9" fill={(r + i) % 2 ? '#22c55e' : '#f59e0b'} />
                  <path d={`M${x - 1},${y + 8.2} h7`} stroke="#475569" stroke-width="1.3" stroke-linecap="round" />
                </g>
              );
            })}
          </g>
        );
      })}
      <path d="M104,190 h220 M214,180 v20" stroke="#cbd5e1" stroke-width="1.4" />
      <rect x="150" y="184" width="18" height="3" rx="1.5" fill="#94a3b8" />
      <rect x="260" y="184" width="18" height="3" rx="1.5" fill="#94a3b8" />
      <path d="M0,202 h98 M330,202 h6" stroke={OUT} stroke-width="1.6" />
    </>
  );
}

const star = (x: number, y: number): string => `M${x},${y - 3.2} l1,2 l2.2,0.3 l-1.6,1.5 l0.4,2.2 l-2,-1.1 l-2,1.1 l0.4,-2.2 l-1.6,-1.5 l2.2,-0.3 Z`;

/** iHerb: a supplements web shop. A green bar with a search box, and a grid of product cards. */
function IHerb() {
  const bs = boxes('iherb');
  return (
    <>
      <rect width="336" height="216" fill="#f1f4ee" />
      {/* the browser's own strip */}
      <rect width="336" height="14" fill="#cbd5e1" />
      {['#f87171', '#fbbf24', '#4ade80'].map((fill, i) => (
        <circle key={fill} cx={11 + i * 10} cy="7" r="2.8" fill={fill} stroke={OUT} stroke-width="0.8" />
      ))}
      <rect x="46" y="2.6" width="200" height="8.8" rx="4.4" fill="#ffffff" stroke="#64748b" stroke-width="0.8" />
      <rect x="52" y="5.6" width="4" height="3.4" rx="0.6" fill="#64748b" />
      <rect x="60" y="5.8" width="46" height="2.6" rx="1.3" fill="#94a3b8" />
      {/* the shop's green bar: its name, the search box, the cart */}
      <rect y="14" width="336" height="22" fill="#4a8a1c" />
      <rect y="34" width="336" height="2.4" fill="#3a6e14" />
      <Words x={10} y={30} size={13.5} anchor="start" fill="#ffffff">
        iHerb
      </Words>
      <rect x="62" y="18" width="196" height="14" rx="7" fill="#ffffff" stroke={OUT} stroke-width="1.1" />
      <rect class="chs-a-blink" x="70" y="20.6" width="1.5" height="8.8" fill="#1f2937" />
      <rect x="240" y="18" width="18" height="14" rx="7" fill="#f59e0b" stroke={OUT} stroke-width="1.1" />
      <circle cx="248.2" cy="24.2" r="2.8" fill="none" stroke="#ffffff" stroke-width="1.4" />
      <path d="M250.3,26.4 l2.4,2.4" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" />
      <g class="chs-a-beat">
        <path d="M272,19.4 h3.4 l3,8.6 h10.4 l2.2,-6 h-14" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" />
        <circle cx="280.4" cy="31" r="1.5" fill="#ffffff" />
        <circle cx="287.6" cy="31" r="1.5" fill="#ffffff" />
        <circle cx="292" cy="19.6" r="4.6" fill="#ef4444" stroke={OUT} stroke-width="0.9" />
        <Words x={292} y={22} size={6.4} fill="#ffffff">
          3
        </Words>
      </g>
      <path d="M310,20 h14 M310,25 h14 M310,30 h14" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
      {/* the product cards */}
      {bs.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="5" fill="#ffffff" stroke="#9aa894" stroke-width="1.2" />
          <rect x={b.x + 3.5} y={b.y + 3.5} width={b.w - 7} height="43.6" rx="3.5" fill="#eef2ea" />
          <rect x={b.x + 6} y={b.y + 50.2} width={44 + ((i * 7) % 20)} height="2.6" rx="1.3" fill="#475569" />
          <rect x={b.x + 6} y={b.y + 54.6} width={30 + ((i * 11) % 18)} height="2.6" rx="1.3" fill="#94a3b8" />
          {[0, 1, 2, 3, 4].map((n) => (
            <path key={n} d={star(b.x + 9.4 + n * 7.4, b.y + 62.8)} fill={n < 3 + ((i * 7) % 3) ? '#f59e0b' : '#e2e8f0'} />
          ))}
          <rect x={b.x + 47} y={b.y + 61} width={12 + ((i * 5) % 9)} height="2.6" rx="1.3" fill="#94a3b8" />
          <rect x={b.x + 5} y={b.y + 67.4} width={b.w - 10} height="11.6" rx="5.8" fill="#f97316" stroke={OUT} stroke-width="1.1" />
          <Words x={b.x + b.w / 2} y={b.y + 76} size={7.2} fill="#ffffff">
            Add to cart
          </Words>
          {i % 5 === 2 && (
            <g class="chs-a-beat">
              <circle cx={b.x + b.w - 9.4} cy={b.y + 10} r="8" fill="#ef4444" stroke={OUT} stroke-width="1.1" />
              <Words x={b.x + b.w - 9.4} y={b.y + 12.4} size={6.4} fill="#ffffff">
                -20%
              </Words>
            </g>
          )}
          {i === 5 && (
            <g>
              <path d={`M${b.x},${b.y + 6} h22 l-3,4.4 l3,4.4 h-22 Z`} fill="#4a8a1c" stroke={OUT} stroke-width="1" stroke-linejoin="round" />
              <Words x={b.x + 9.6} y={b.y + 12.8} size={6.2} fill="#ffffff">
                NEW
              </Words>
            </g>
          )}
        </g>
      ))}
    </>
  );
}

const BLUE = '#0ea5e9';

/** Wolt: a delivery app on a phone, all light blue, and the courier with the blue box outside. */
function Wolt() {
  const bs = boxes('wolt');
  return (
    <>
      <rect width="336" height="216" fill="#1b2a44" />
      {/* the street at night */}
      <circle cx="318" cy="22" r="10" fill="#fde68a" />
      <circle cx="313.6" cy="18.6" r="9" fill="#1b2a44" />
      {[
        [262, 40],
        [284, 14],
        [300, 52],
        [330, 62],
      ].map(([x, y], i) => (
        <circle key={i} class="chs-a-twinkle" style={{ animationDelay: `${-i * 0.6}s` }} cx={x} cy={y} r="1.2" fill="#ffffff" />
      ))}
      <rect x="252" y="84" width="34" height="104" fill="#14203a" />
      <rect x="290" y="66" width="30" height="122" fill="#101a30" />
      <rect x="322" y="100" width="14" height="88" fill="#14203a" />
      {[
        [258, 92],
        [272, 108],
        [296, 76],
        [308, 76],
        [296, 94],
        [326, 110],
        [308, 112],
      ].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="6.4" height="7.4" fill="#fde68a" opacity="0.85" />
      ))}
      <rect x="0" y="186" width="336" height="30" fill="#39475f" />
      <path d="M246,186 h90" stroke={OUT} stroke-width="1.6" />
      <path class="chs-a-road" d="M252,204 h14 M280,204 h14 M308,204 h14 M336,204 h14" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round" />
      {/* the courier: a blue jacket, and the blue box on the back */}
      <g transform="translate(252 122) scale(0.8)">
        <path class="chs-a-zip" d="M-8,44 h9 M-11,54 h10 M-6,64 h7" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7" />
        <g class="chs-a-ride">
          <circle cx="18" cy="68" r="11" fill="#1f2937" stroke={OUT} stroke-width="1.6" />
          <circle cx="18" cy="68" r="4" fill="#94a3b8" />
          <circle cx="82" cy="68" r="11" fill="#1f2937" stroke={OUT} stroke-width="1.6" />
          <circle cx="82" cy="68" r="4" fill="#94a3b8" />
          <path d="M6,60 c0,-12 8,-19 20,-19 h16 v17 h24 c3,0 5,-2 6,-6 l5,-26 h6 l-4,28 c-1,8 -6,14 -14,14 h-58 c-4,0 -7,-3 -7,-8 Z" fill="#f8fafc" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
          <rect x="18" y="35" width="28" height="7" rx="3.5" fill="#1f2937" />
          <path d="M72,24 h13" stroke={OUT} stroke-width="3.4" stroke-linecap="round" />
          <circle cx="86" cy="36" r="3.2" fill="#fde68a" stroke={OUT} stroke-width="1" />
          {/* the box */}
          <rect x="-6" y="4" width="31" height="31" rx="3" fill={BLUE} stroke={OUT} stroke-width="1.6" />
          <path d="M-6,13 h31" stroke="#0369a1" stroke-width="1.4" />
          <path d="M5,19 v5 c0,2 3,2 3,0 v-5 M6.5,24 v7 M14,19 c-3,3 -3,6 0,7 v5" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          {/* the rider: a helmet, a jacket, a glove */}
          <path d="M33,37 h15 l9,19 h-8 l-7,-11 h-9 Z" fill="#334155" stroke={OUT} stroke-width="1.4" stroke-linejoin="round" />
          <rect x="47" y="54" width="13" height="5.4" rx="2.7" fill="#1f2937" />
          <path d="M29,37 c0,-15 6,-23 15,-23 c6,0 9,4 9,10 l-3,13 Z" fill="#38bdf8" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
          <path d="M45,17 l26,5.6 l-1.2,5 l-26,-5 Z" fill="#38bdf8" stroke={OUT} stroke-width="1.3" stroke-linejoin="round" />
          <circle cx="72" cy="25.4" r="3" fill="#1f2937" />
          <circle cx="46" cy="5" r="9.4" fill="#f8fafc" stroke={OUT} stroke-width="1.6" />
          <path d="M47,2 h8 c0.8,3 0.2,5.4 -1.6,6.6 h-6.4 Z" fill="#1f2937" />
        </g>
      </g>
      {/* the phone */}
      <rect x="4" y="2" width="244" height="236" rx="17" fill="#111827" stroke={OUT} stroke-width="2" />
      <rect x="9" y="7" width="234" height="230" rx="12" fill="#f3f5f8" />
      <path d="M9,35 V19 a12,12 0 0 1 12,-12 h210 a12,12 0 0 1 12,12 V35 Z" fill={BLUE} />
      <rect x="104" y="8.6" width="44" height="6" rx="3" fill="#111827" />
      <Words x={18} y={30.4} size={13.5} anchor="start" fill="#ffffff">
        Wolt
      </Words>
      <rect x="150" y="19.4" width="62" height="12.4" rx="6.2" fill="#0369a1" />
      <circle cx="158.4" cy="25.6" r="3.2" fill="none" stroke="#ffffff" stroke-width="1.2" />
      <path d="M158.4,23.8 v1.8 h1.6" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" />
      <Words x={186.6} y={28.4} size={7.4} fill="#ffffff">
        25-35 min
      </Words>
      <circle cx="229" cy="25.6" r="3.4" fill="none" stroke="#ffffff" stroke-width="1.6" />
      <path d="M231.6,28.2 l3,3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" />
      {bs.map((b, i) =>
        b.as === 'tile' ? (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="6" fill="#ffffff" stroke="#b6c0cd" stroke-width="1.1" />
            <rect x={b.x + 2.5} y={b.y + 2.5} width={b.w - 5} height="41" rx="4.5" fill="#e9eef4" />
            <rect x={b.x + 5} y={b.y + 46} width={22 + ((i * 7) % 10)} height="2.6" rx="1.3" fill="#475569" />
            <rect x={b.x + 5} y={b.y + 50.2} width="15" height="3.4" rx="1.7" fill={BLUE} />
            <circle cx={b.x + b.w - 8} cy={b.y + 49.2} r="5" fill={BLUE} stroke={OUT} stroke-width="1" />
            <path d={`M${b.x + b.w - 10.4},${b.y + 49.2} h4.8 M${b.x + b.w - 8},${b.y + 46.8} v4.8`} stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" />
          </g>
        ) : (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="6" fill="#ffffff" stroke="#b6c0cd" stroke-width="1.1" />
            <rect x={b.x + b.w - 41.5} y={b.y + 2.5} width="39" height={b.h - 5} rx="4.5" fill="#e9eef4" />
            <rect x={b.x + 6} y={b.y + 7} width={36 + ((i * 5) % 16)} height="4.2" rx="2.1" fill="#334155" />
            <rect x={b.x + 6} y={b.y + 15} width={48 + ((i * 7) % 12)} height="2.8" rx="1.4" fill="#b6c0cd" />
            <rect x={b.x + 6} y={b.y + 20} width={30 + ((i * 3) % 14)} height="2.8" rx="1.4" fill="#b6c0cd" />
            <rect x={b.x + 6} y={b.y + 31.6} width="18" height="4.6" rx="2.3" fill={BLUE} />
            <circle cx={b.x + 58} cy={b.y + 33} r="6" fill={BLUE} stroke={OUT} stroke-width="1" />
            <path d={`M${b.x + 55.2},${b.y + 33} h5.6 M${b.x + 58},${b.y + 30.2} v5.6`} stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" />
          </g>
        ),
      )}
      {/* the bar at the bottom */}
      <g class="chs-a-beat">
        <rect x="19" y="190" width="214" height="20" rx="10" fill={BLUE} stroke={OUT} stroke-width="1.4" />
        <circle cx="32" cy="200" r="6" fill="#ffffff" />
        <Words x={32} y={203} size={8} fill="#0369a1">
          1
        </Words>
        <Words x={126} y={203.6} size={9.6} fill="#ffffff">
          View order
        </Words>
        <rect x="200" y="197.6" width="24" height="4.8" rx="2.4" fill="#ffffff" />
      </g>
    </>
  );
}

const SCENES: Record<PlaceId, () => JSX.Element> = { ampm: AmPm, tivtaam: TivTaam, kiosk: Kiosk, pharm: Pharm, iherb: IHerb, wolt: Wolt };
const FRONTS: Partial<Record<PlaceId, () => JSX.Element>> = { ampm: AmPmFront, tivtaam: TivTaamFront, kiosk: KioskFront };

/** The basket in the corner: the handle goes behind what's in it, the wicker in front. */
export function BasketBack() {
  return (
    <svg class="chs-basket-back" viewBox="0 0 44 40" aria-hidden="true">
      <path d="M9,19 C9,3 35,3 35,19" fill="none" stroke={OUT} stroke-width="4.6" stroke-linecap="round" />
      <path d="M9,19 C9,3 35,3 35,19" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" />
      <path d="M5.4,18.4 h33.2 l-0.8,4 h-31.6 Z" fill="#92400e" />
    </svg>
  );
}
export function BasketFront() {
  return (
    <svg class="chs-basket-front" viewBox="0 0 44 40" aria-hidden="true">
      <path d="M4,18 h36 l-3.6,17.4 c-0.4,1.8 -1.4,2.6 -3.2,2.6 h-22.4 c-1.8,0 -2.8,-0.8 -3.2,-2.6 Z" fill="#f59e0b" stroke={OUT} stroke-width="1.8" stroke-linejoin="round" />
      <path d="M5.4,24 h33.2 M6.6,30 h30.8 M13,18.6 l2,19 M22,18.6 v19 M31,18.6 l-2,19" stroke="#b45309" stroke-width="1.3" stroke-linecap="round" />
      <rect x="2.6" y="16" width="38.8" height="4.6" rx="2.3" fill="#fbbf24" stroke={OUT} stroke-width="1.5" />
    </svg>
  );
}
