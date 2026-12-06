const INK = '#1f2937';
const SKIN = '#f4f7fa';
const SHADE = '#d9e1ea';
const COLD = '#d3effa';

/**
 * The fridge: a tall one with the freezer on top, standing open. The door swings out to the left
 * with three racks for the drinks; everything else goes on the shelves inside. Drawn to be
 * stretched to its box (`preserveAspectRatio="none"`), so the items in ChaosView can be placed
 * over it in percent: the door is x 6–62, the inside x 68–190, the shelves at y 122, 184 and 244
 * of 200 × 260. No ids or defs.
 */
export function FridgeArt() {
  return (
    <svg class="chs-fridge-art" viewBox="0 0 200 260" preserveAspectRatio="none" aria-hidden="true">
      <ellipse cx="112" cy="254" rx="96" ry="6" fill="#0000004d" />
      {/* kept on top: a plant that has seen better days, and a box of cereal */}
      <path d="M84,16 l2,-9 h12 l2,9 Z" fill="#c2703d" stroke={INK} stroke-width="1.6" stroke-linejoin="round" />
      <path d="M92,7 c-1,-6 -7,-7 -10,-4 M92,7 c0,-5 3,-8 7,-7 M92,7 c2,-3 7,-3 9,0" fill="none" stroke="#3f8f4f" stroke-width="2.2" stroke-linecap="round" />
      <path d="M150,16 l-3,-15 l19,-1 l3,16 Z" fill="#f59e0b" stroke={INK} stroke-width="1.6" stroke-linejoin="round" />
      <path d="M153,5 l11,-0.6 M154,9 l11,-0.6" stroke="#fff7d6" stroke-width="2" stroke-linecap="round" />
      {/* feet */}
      <rect x="70" y="248" width="14" height="6" rx="1.5" fill="#475569" stroke={INK} stroke-width="1.4" />
      <rect x="174" y="248" width="14" height="6" rx="1.5" fill="#475569" stroke={INK} stroke-width="1.4" />
      {/* the body */}
      <rect x="62" y="16" width="134" height="234" rx="9" fill={SKIN} stroke={INK} stroke-width="2.6" />
      <path d="M189,24 v218" stroke={SHADE} stroke-width="5" stroke-linecap="round" />
      {/* the freezer door, shut */}
      <rect x="66" y="20" width="126" height="38" rx="5" fill="#ffffff" stroke={INK} stroke-width="1.8" />
      <rect x="176" y="27" width="6" height="24" rx="3" fill="#94a3b8" stroke={INK} stroke-width="1.4" />
      <path d="M72,54 h98" stroke={SHADE} stroke-width="2" stroke-linecap="round" />
      {/* the inside, lit from the top */}
      <rect x="67" y="63" width="124" height="182" rx="4" fill={COLD} stroke={INK} stroke-width="1.8" />
      <path d="M72,70 v168 M96,70 v168 M120,70 v168 M144,70 v168 M168,70 v168" stroke="#c2e6f4" stroke-width="2" stroke-linecap="round" />
      <path d="M108,66 h42 l22,54 h-86 Z" fill="#fffbe0" opacity="0.42" />
      <rect x="112" y="64" width="34" height="5" rx="2.5" fill="#fff3a6" stroke={INK} stroke-width="1.2" />
      {/* cold air rolling out */}
      <path class="chs-mist m1" d="M74,82 c8,-5 14,5 22,0 s14,5 22,0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.7" />
      <path class="chs-mist m2" d="M128,150 c8,-5 14,5 22,0 s14,5 22,0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.6" />
      <path class="chs-mist m3" d="M82,212 c8,-5 14,5 22,0 s14,5 22,0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.6" />
      {/* glass shelves, and the floor of it */}
      <rect x="67" y="120.5" width="124" height="4" fill="#f8fdff" stroke={INK} stroke-width="1.3" />
      <rect x="67" y="182.5" width="124" height="4" fill="#f8fdff" stroke={INK} stroke-width="1.3" />
      <path d="M70,126.5 h118 M70,188.5 h118" stroke="#9fd3e8" stroke-width="1.6" stroke-linecap="round" />
      <path d="M67,240 h124 v5 h-124 Z" fill="#b9dff0" stroke={INK} stroke-width="1.3" />
      {/* frost in the corners */}
      <path class="chs-frost" d="M182,72 v9 M177.5,76.5 h9 M179,73.5 l6,6 M185,73.5 l-6,6" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" />
      <path class="chs-frost f2" d="M76,196 v7 M72.5,199.5 h7 M73.5,197 l5,5 M78.5,197 l-5,5" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" />
      {/* the door, swung open towards us: its edge, its inside, an egg tray and three racks */}
      <path d="M6,40 l-5,5 v208 l5,5 Z" fill="#b8c2cf" stroke={INK} stroke-width="1.8" stroke-linejoin="round" />
      <path d="M62,62 L6,40 V258 L62,246 Z" fill="#eef2f6" stroke={INK} stroke-width="2.4" stroke-linejoin="round" />
      <path d="M57,68 L11,50 V250 L57,240 Z" fill="#dfe7ee" stroke="#aab6c4" stroke-width="1.2" stroke-linejoin="round" />
      <path d="M13,58 q4,-6 8,0 q4,-5 8,1 q4,-5 8,2 q4,-4 8,2 q3,-3 6,2" fill="none" stroke="#aab6c4" stroke-width="1.6" stroke-linecap="round" />
      {[
        [108.7, 120],
        [182.2, 182],
        [250.9, 240],
      ].map(([a, b]) => (
        <g key={b}>
          <path d={`M9,${a} L59,${b} V${b - 11} L9,${a - 13} Z`} fill="#ffffff" stroke={INK} stroke-width="1.6" stroke-linejoin="round" opacity="0.96" />
          <path d={`M12,${a - 7.5} L56,${b - 6.2}`} stroke="#c9d3de" stroke-width="1.6" stroke-linecap="round" />
        </g>
      ))}
      {/* hinges */}
      <rect x="59" y="70" width="6" height="9" rx="1.5" fill="#64748b" stroke={INK} stroke-width="1.2" />
      <rect x="59" y="228" width="6" height="9" rx="1.5" fill="#64748b" stroke={INK} stroke-width="1.2" />
    </svg>
  );
}

/** The magnet that holds the note to the freezer door. */
export function Magnet() {
  return (
    <svg class="chs-magnet" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="4.6" fill="#ef4444" stroke={INK} stroke-width="1.4" />
      <circle cx="4.6" cy="4.6" r="1.3" fill="#ffffffaa" />
    </svg>
  );
}

/**
 * The room the fridge stands in: an ordinary kitchen corner. Tiles on the wall, a window, a shelf
 * with jars, a clock, floorboards. The CSS fades it out at the top and the bottom.
 */
export function RoomArt() {
  return (
    <svg class="chs-room" viewBox="0 0 343 254" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect x="0" y="0" width="343" height="254" fill="#a9cfc6" />
      {/* wall tiles, waist high */}
      <rect x="0" y="120" width="343" height="96" fill="#8dbdb4" />
      <path d="M0,120 h343 M0,152 h343 M0,184 h343" stroke="#74a79e" stroke-width="1.6" />
      <path d="M22,120 v32 M68,120 v32 M114,120 v32 M160,120 v32 M206,120 v32 M252,120 v32 M298,120 v32 M45,152 v32 M91,152 v32 M137,152 v32 M183,152 v32 M229,152 v32 M275,152 v32 M321,152 v32 M22,184 v32 M68,184 v32 M114,184 v32 M160,184 v32 M206,184 v32 M252,184 v32 M298,184 v32" stroke="#74a79e" stroke-width="1.6" />
      <rect x="0" y="116" width="343" height="5" fill="#f1e7cf" stroke="#4f7f77" stroke-width="1.2" />
      {/* the window: afternoon, a bit of the neighbours */}
      <rect x="222" y="18" width="92" height="78" rx="3" fill="#bfe6f7" stroke="#3b2f25" stroke-width="3" />
      <path d="M224,74 l14,-10 l12,7 l18,-14 l16,11 l14,-8 l14,9 v25 h-88 Z" fill="#9cc9a0" />
      <circle cx="296" cy="36" r="8" fill="#fff3b0" />
      <path d="M268,18 v78 M222,57 h92" stroke="#3b2f25" stroke-width="2.4" />
      <path d="M214,14 h108" stroke="#3b2f25" stroke-width="3.4" stroke-linecap="round" />
      <path d="M218,16 c8,22 4,50 -2,70 h18 c-2,-24 2,-46 10,-70 Z M318,16 c-8,22 -4,50 2,70 h-18 c2,-24 -2,-46 -10,-70 Z" fill="#e6b8a2" stroke="#3b2f25" stroke-width="1.6" stroke-linejoin="round" />
      {/* a shelf with jars */}
      <rect x="196" y="104" width="130" height="5" rx="1" fill="#b9814f" stroke="#3b2f25" stroke-width="1.4" />
      <rect x="232" y="88" width="12" height="16" rx="2" fill="#f6d365" stroke="#3b2f25" stroke-width="1.3" />
      <rect x="248" y="84" width="13" height="20" rx="2" fill="#e98a6b" stroke="#3b2f25" stroke-width="1.3" />
      <rect x="290" y="90" width="16" height="14" rx="2" fill="#e8eef2" stroke="#3b2f25" stroke-width="1.3" />
      {/* the clock */}
      <circle cx="196" cy="44" r="13" fill="#fdf6e3" stroke="#3b2f25" stroke-width="2.2" />
      <path d="M196,44 v-8 M196,44 l6,3" stroke="#3b2f25" stroke-width="1.8" stroke-linecap="round" />
      {/* the floor */}
      <rect x="0" y="216" width="343" height="38" fill="#b07a4a" />
      <rect x="0" y="212" width="343" height="6" fill="#f1e7cf" stroke="#3b2f25" stroke-width="1.2" />
      <path d="M0,230 h343 M0,244 h343 M40,218 v12 M130,218 v12 M236,218 v12 M84,230 v14 M190,230 v14 M300,230 v14 M30,244 v10 M150,244 v10 M262,244 v10" stroke="#8a5a33" stroke-width="1.4" />
    </svg>
  );
}
