import type { JSX } from 'preact';

const OUT = '#1f1a17';

/**
 * A hummus tub: lid, body and a plain label. `gold` is the last one in the fridge, and it burns:
 * golden flames behind it, each tongue flickering on its own (`.chs-gflame` in the CSS).
 */
function Tub({ gold = false }: { gold?: boolean }) {
  const body = gold ? '#f5c518' : '#e9dcc0';
  const lid = gold ? '#fde68a' : '#c2410c';
  const band = gold ? '#b98a0b' : '#f59e0b';
  return (
    <>
      {gold && (
        <>
          <path class="chs-gflame g1" d="M20,-5 C23,2 31,4 32,12 C35,10 35,7 34,4 C40,10 41,19 37,25 H3 C-1,19 0,10 6,4 C5,7 5,10 8,12 C9,4 17,2 20,-5 Z" fill="#f59e0b" stroke="#7c4a03" stroke-width="1.4" stroke-linejoin="round" />
          <path class="chs-gflame g2" d="M20,1 C22,6 28,8 28,14 C30,13 31,11 30,9 C34,14 34,20 32,25 H8 C6,20 6,14 10,9 C9,11 10,13 12,14 C12,8 18,6 20,1 Z" fill="#fde047" />
          <path class="chs-gflame g3" d="M20,7 C21,11 25,12 25,16 C27,18 27,22 26,25 H14 C13,22 13,18 15,16 C15,12 19,11 20,7 Z" fill="#fffbe0" />
        </>
      )}
      <path d="M7,17 h26 l-3,17 c-0.3,1.6 -1.4,2.4 -3,2.4 h-14 c-1.6,0 -2.7,-0.8 -3,-2.4 Z" fill={body} stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
      <rect x="4.6" y="11.6" width="30.8" height="6.4" rx="2.4" fill={lid} stroke={OUT} stroke-width="1.6" />
      <path d="M9.4,22 h21.2 l-1.2,7.6 h-18.8 Z" fill={band} />
      <ellipse cx="20" cy="25.8" rx="5.4" ry="2.6" fill={gold ? '#fff7cc' : '#fde9b8'} />
      {gold && <path d="M20,19.2 l1.5,3.6 l3.8,0.3 l-2.9,2.5 l0.9,3.7 l-3.3,-2 l-3.3,2 l0.9,-3.7 l-2.9,-2.5 l3.8,-0.3 Z" fill="#fffbe0" stroke={OUT} stroke-width="0.9" stroke-linejoin="round" />}
    </>
  );
}

/**
 * A protein milk drink as the supermarket fridge has them: a plastic bottle with a wide ribbed cap,
 * round shoulders, a waist to hold it by, and a sleeve all the way round with the grams printed
 * huge. The small one is a white bottle in a chocolate sleeve, the big one black and yellow.
 */
function Bottle({ grams, big = false }: { grams: string; big?: boolean }) {
  const bottle = big ? '#111827' : '#fdfaf3';
  const sleeve = big ? '#facc15' : '#5b3a1e';
  const ink = big ? '#111827' : '#fff7e6';
  return (
    <g transform={big ? 'translate(-2.4 -3.2) scale(1.12)' : 'translate(2.2 4.4) scale(0.89)'}>
      <path
        d="M15.5,9.5 h9 c0.4,3 4.5,3.4 4.5,7 v4 c0,1.6 -1,2 -1,3.6 c0,1.6 1,2 1,3.6 V34.6 c0,1.6 -1,2.6 -2.6,2.6 h-12.8 c-1.6,0 -2.6,-1 -2.6,-2.6 V28.7 c0,-1.6 1,-2 1,-3.6 c0,-1.6 -1,-2 -1,-3.6 v-4 c0,-3.600 4.100,-4 4.500,-7 Z"
        fill={bottle}
        stroke={OUT}
        stroke-width="1.5"
        stroke-linejoin="round"
      />
      <path d="M11.7,16.6 h16.6 v3.900 c0,1.600 -1,2 -1,3.600 c0,1.600 1,2 1,3.600 v5.100 h-16.6 v-5.100 c0,-1.600 1,-2 1,-3.600 c0,-1.600 -1,-2 -1,-3.600 Z" fill={sleeve} />
      <path d="M12.6,31.2 c2.400,-2.200 4.600,1 7.400,-0.600 c2.600,-1.500 4.800,0.600 7.400,-0.800 v3 h-14.8 Z" fill={big ? '#111827' : '#f6c453'} opacity="0.9" />
      <text x="20" y="27.6" text-anchor="middle" font-size="9.6" font-weight="900" fill={ink} font-family="system-ui, sans-serif" letter-spacing="-0.4">
        {grams}
      </text>
      <rect x="14.4" y="3.2" width="11.2" height="5.2" rx="1.3" fill={big ? '#facc15' : '#5b3a1e'} stroke={OUT} stroke-width="1.4" />
      <path d="M17,4.4 v2.800 M20,4.4 v2.800 M23,4.4 v2.800" stroke={big ? '#a16207' : '#8a6a45'} stroke-width="0.9" stroke-linecap="round" />
      <rect x="15.2" y="8.4" width="9.6" height="1.6" rx="0.8" fill={big ? '#374151' : '#e7dfcf'} stroke={OUT} stroke-width="0.9" />
      <path d="M13.6,18.4 v8" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity={big ? 0.35 : 0.5} />
    </g>
  );
}

const ART: Record<string, () => JSX.Element> = {
  achla: () => <Tub />,
  pro25: () => <Bottle grams="25" />,
  /** A braided challah roll, cut open, with egg and mayo. */
  challah: () => (
    <>
      <path d="M4.6,24 C4.6,15 11,10.4 20,10.4 C29,10.4 35.4,15 35.4,24 Z" fill="#d98a2b" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
      <path d="M11,22 C11.6,17 14,14 16.6,12.4 M19.6,22.6 C19.4,17 20,13.6 21,11.6 M28.4,22 C28,17 26.4,14 24.4,12.4" stroke="#a15c12" stroke-width="1.4" fill="none" stroke-linecap="round" />
      <path d="M4,25 C8,22.4 12,27.6 16,25 C20,22.4 24,27.6 28,25 C31,23.4 33.6,24 36,25 V28 H4 Z" fill="#fff8dc" stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <ellipse cx="14" cy="26.4" rx="3" ry="1.8" fill="#fbbf24" />
      <ellipse cx="26" cy="26.6" rx="3" ry="1.8" fill="#fbbf24" />
      <path d="M5.4,28 h29.2 c0,4.6 -3.4,7.6 -8,7.6 h-13.2 c-4.6,0 -8,-3 -8,-7.6 Z" fill="#c97a22" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
    </>
  ),
  pro40: () => <Bottle grams="40" big />,
  /** A tall white energy-drink can. No logo: a plain claw-free zigzag. */
  monster: () => (
    <>
      <path d="M12.6,6.4 h14.8 l1.6,3 V34 c0,1.6 -1,2.6 -2.6,2.6 h-12.8 c-1.6,0 -2.6,-1 -2.6,-2.6 V9.4 Z" fill="#f8fafc" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
      <path d="M12.6,6.4 h14.8 l1.6,3 h-18 Z" fill="#cbd5e1" stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <ellipse cx="20" cy="5.8" rx="3" ry="1" fill="#94a3b8" />
      <path d="M15,29 l3.4,-10 l1.6,5.4 l1.6,-5.4 L25,29" stroke="#94a3b8" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round" />
    </>
  ),
  /** A box of halva, a block showing over the rim. */
  halva: () => (
    <>
      <path d="M8,13 h24 v8 h-24 Z" fill="#e7cf9c" stroke={OUT} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M10,15 l4,4 M16,14 l5,5 M23,14 l5,5 M29,16 l2,2" stroke="#b8935a" stroke-width="1.1" stroke-linecap="round" />
      <circle cx="13.6" cy="16" r="1" fill="#6f8f3a" />
      <circle cx="24.6" cy="18" r="1" fill="#6f8f3a" />
      <path d="M4.6,20 h30.8 l-1.6,15 c-0.2,1.4 -1.2,2 -2.6,2 h-22.4 c-1.4,0 -2.4,-0.6 -2.6,-2 Z" fill="#b45309" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
      <rect x="10" y="24.6" width="20" height="7.4" rx="1.4" fill="#fde9b8" />
      <path d="M13,28.4 h14" stroke="#b45309" stroke-width="1.6" stroke-linecap="round" />
    </>
  ),
  /** A big supplement jar with a scoop of pills beside it. */
  supps: () => (
    <>
      <rect x="9" y="5" width="17" height="6" rx="1.6" fill="#111827" stroke={OUT} stroke-width="1.4" />
      <path d="M8,11 h19 c1.6,1 2.4,2.4 2.4,4.2 V34 c0,1.6 -1,2.6 -2.6,2.6 h-18.6 c-1.6,0 -2.6,-1 -2.6,-2.6 V15.2 c0,-1.8 0.8,-3.2 2.4,-4.2 Z" fill="#7c3aed" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
      <rect x="7.4" y="18" width="20.2" height="11" fill="#f8fafc" />
      <path d="M17.5,20 v7 M14,23.5 h7" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round" />
      <rect x="28.6" y="27.6" width="9" height="4.4" rx="2.2" fill="#fde047" stroke={OUT} stroke-width="1.1" transform="rotate(-28 33 30)" />
      <rect x="29.6" y="33" width="8" height="4" rx="2" fill="#f87171" stroke={OUT} stroke-width="1.1" />
    </>
  ),
  /** A slice of cheesecake with a strawberry. */
  cheesecake: () => (
    <>
      <path d="M4,26 L33,14 c2,0.6 3,2 3,4 v14 H4 Z" fill="#fde9a8" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
      <path d="M4,26 L33,14 c2,0.6 3,2 3,4 L4,29 Z" fill="#fff7d6" stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
      <path d="M4,32 h32 v3 c0,1.4 -0.8,2 -2.2,2 h-27.6 c-1.4,0 -2.2,-0.6 -2.2,-2 Z" fill="#b7791f" stroke={OUT} stroke-width="1.6" stroke-linejoin="round" />
      <path d="M22,8.4 c2.6,-2.4 7,-1.4 7,2.2 c0,3 -3.2,5.6 -5,6.2 c-2.4,-0.8 -4.4,-3.4 -4.2,-6 c0,-1.2 1,-2.2 2.2,-2.4 Z" fill="#ef4444" stroke={OUT} stroke-width="1.3" stroke-linejoin="round" />
      <path d="M22.4,8.2 l2,-2.6 l1.4,2.6 l2.6,-1.2" stroke="#16a34a" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </>
  ),
  goldhummus: () => <Tub gold />,
};

/** Whether an item has a drawing (a test checks that every item does). */
export const hasArt = (id: string): boolean => id in ART;

/**
 * One fridge item, a small flat drawing (viewBox 40×40): plain tubs, bottles and cans, no logos.
 * `shadow` shows only its shape, for a shelf that's still empty.
 */
export function ItemArt({ id, shadow = false, cls = '' }: { id: string; shadow?: boolean; cls?: string }) {
  const draw = ART[id];
  return (
    <svg class={'chs-item-art ' + cls + (shadow ? ' shadow' : '')} viewBox="0 0 40 40" aria-hidden="true">
      {draw ? draw() : <circle cx="20" cy="20" r="12" fill="#64748b" stroke={OUT} stroke-width="1.6" />}
    </svg>
  );
}
