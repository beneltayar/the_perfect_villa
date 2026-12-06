import type { JSX } from 'preact';
import type { ArenaId } from '../config';

/**
 * The backdrop behind Idan: every arena is its own place. The wall or sky is a CSS gradient on the
 * card (`.arena-<id>`); this draws what stands in front of it. No ids or defs, like the cartoons.
 *
 * The doodle covers the left third, the name chip the top right and the info panel the bottom
 * right, so what tells the place apart sits in the middle column and in the band under the chip.
 * The picture is cut from the top as the card gets wider; `.chs-sc-art` slides it down to match.
 */
export function Scene({ arena }: { arena: ArenaId }) {
  return (
    <svg class="chs-scene" viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g class="chs-sc-art">{SCENES[arena]()}</g>
    </svg>
  );
}

/** Geography class: a world map on the wall, a blackboard and a row of desks. */
function Classroom() {
  return (
    <>
      <rect x="0" y="92" width="360" height="28" fill="#8a6a45" />
      <rect x="0" y="90" width="360" height="3" fill="#5f4830" />
      <path d="M0,106 h360 M70,93 v13 M190,93 v13 M310,93 v13 M130,106 v14 M250,106 v14" stroke="#775a3a" stroke-width="1" />
      {/* the map */}
      <rect x="104" y="8" width="96" height="52" rx="2" fill="#bfe3f5" stroke="#5f4830" stroke-width="2.4" />
      <path d="M112,22 c6,-6 16,-5 20,1 c3,5 -2,9 -5,13 c-2,4 -1,9 -5,11 c-4,-3 -3,-9 -6,-13 c-3,-4 -6,-7 -4,-12 Z" fill="#7cc27a" />
      <path d="M144,18 c8,-5 20,-4 28,0 c6,3 14,2 20,6 c-2,6 -9,5 -13,9 c-4,4 -3,11 -9,12 c-5,-2 -3,-8 -8,-10 c-6,-2 -13,2 -17,-3 c-3,-5 -3,-10 -1,-14 Z" fill="#7cc27a" />
      <path d="M150,40 c4,-1 7,2 6,6 c-1,4 -4,7 -7,6 c-2,-3 -2,-9 1,-12 Z" fill="#7cc27a" />
      <path d="M182,46 c4,-2 9,0 9,4 c-3,3 -8,3 -10,0 Z" fill="#7cc27a" />
      <path d="M104,34 h96 M152,8 v52" stroke="#ffffff66" stroke-width="0.8" />
      <rect x="100" y="5" width="104" height="4" rx="1" fill="#5f4830" />
      {/* the blackboard */}
      <rect x="222" y="12" width="128" height="50" rx="2" fill="#24473a" stroke="#6b4f34" stroke-width="3" />
      <path d="M234,26 h44 M234,36 h70 M234,46 h30" stroke="#e8f0ea" stroke-width="2" stroke-linecap="round" opacity="0.75" />
      <circle cx="324" cy="34" r="11" fill="none" stroke="#e8f0ea" stroke-width="1.6" opacity="0.75" />
      <path d="M313,34 h22 M324,23 v22 M316,27 c5,4 11,4 16,0 M316,41 c5,-4 11,-4 16,0" stroke="#e8f0ea" stroke-width="1" fill="none" opacity="0.6" />
      <rect x="262" y="63.5" width="48" height="2.6" rx="1" fill="#6b4f34" />
      <rect x="270" y="61.6" width="7" height="2" rx="0.8" fill="#f4f4ee" />
      {/* desks */}
      {[116, 176, 236, 296].map((x) => (
        <g key={x}>
          <rect x={x} y="80" width="44" height="6" rx="1.5" fill="#c79a62" stroke="#5f4830" stroke-width="1.2" />
          <path d={`M${x + 5},86 v14 M${x + 39},86 v14`} stroke="#5f4830" stroke-width="2.4" />
        </g>
      ))}
    </>
  );
}

/**
 * Cyber Defender Course: a classroom on an army base. Two-tone painted wall, steel lockers with a
 * kitbag, a pull-down screen with the padlock, a whiteboard with a network on it, an air
 * conditioner, a duty roster and rows of screens.
 */
function Cyber() {
  return (
    <>
      {/* the olive gloss paint on the lower wall */}
      <rect x="0" y="68" width="360" height="26" fill="#8d9466" />
      <rect x="0" y="67" width="360" height="2" fill="#646b45" />
      {/* terrazzo floor */}
      <rect x="0" y="94" width="360" height="26" fill="#bcb6a2" />
      <rect x="0" y="92.5" width="360" height="2.5" fill="#575040" />
      <path
        d="M12,101 h2 M40,112 h2 M66,104 h2 M92,114 h2 M118,103 h2 M146,111 h2 M170,100 h2 M196,113 h2 M222,104 h2 M250,110 h2 M276,101 h2 M302,114 h2 M328,105 h2 M350,111 h2"
        stroke="#8e8773"
        stroke-width="1.6"
        stroke-linecap="round"
      />
      {/* strip lights */}
      {[36, 232].map((x) => (
        <rect key={x} x={x} y="1.5" width="62" height="4" rx="2" fill="#fdfdf2" stroke="#8e8773" stroke-width="1" />
      ))}
      {/* steel lockers; a kitbag and binders kept on top */}
      <path d="M111,38 c-3.4,-3.6 -2.4,-9.6 2.6,-11.6 l1.4,-2.4 h6 l1.4,2.4 c5,2 6,8 2.6,11.6 Z" fill="#7b8452" stroke="#2f3620" stroke-width="1.4" stroke-linejoin="round" />
      <path d="M114.6,26.6 h6.8 M113,38 c-2,-4 0,-8 3,-10.6" fill="none" stroke="#2f3620" stroke-width="1.1" stroke-linecap="round" />
      <path d="M132,38 v-8 h4 v8 M136,38 v-10 h4.6 v10 M140.6,38 v-7 h4 v7" fill="#d8d2b4" stroke="#575040" stroke-width="1" stroke-linejoin="round" />
      <rect x="106" y="38" width="42" height="55" rx="1.5" fill="#66724a" stroke="#2f3620" stroke-width="1.8" />
      <path d="M120,38 v55 M134,38 v55" stroke="#2f3620" stroke-width="1.4" />
      {[106, 120, 134].map((x) => (
        <g key={x}>
          <path d={`M${x + 3.5},43 h7 M${x + 3.5},46 h7 M${x + 3.5},49 h7`} stroke="#2f3620" stroke-width="1.1" stroke-linecap="round" />
          <rect x={x + 9.4} y="55" width="2" height="6" rx="0.8" fill="#c9ced6" />
        </g>
      ))}
      <path d="M124.4,58 v-2 c0,-2.6 4,-2.6 4,0 v2" fill="none" stroke="#c9ced6" stroke-width="1.1" />
      <rect x="123.4" y="58" width="6" height="5" rx="1" fill="#e9c04a" stroke="#2f3620" stroke-width="0.8" />
      {/* the pull-down screen */}
      <rect x="153" y="18" width="64" height="4.4" rx="2.2" fill="#c9ced6" stroke="#4a4f57" stroke-width="1.2" />
      <rect x="156" y="22.4" width="58" height="42" fill="#0d1b2a" stroke="#e1e4e8" stroke-width="2" />
      <path d="M185,27 l13,4 v10 c0,9 -6,14 -13,17.4 c-7,-3.4 -13,-8.4 -13,-17.4 v-10 Z" fill="#12283b" stroke="#4ade80" stroke-width="1.6" stroke-linejoin="round" />
      <path d="M181.4,42 v-3.4 c0,-5 7.2,-5 7.2,0 v3.4" fill="none" stroke="#4ade80" stroke-width="2.2" />
      <rect x="178.6" y="42" width="12.8" height="10" rx="2" fill="#4ade80" />
      <path d="M185,46 v3" stroke="#0d1b2a" stroke-width="1.8" stroke-linecap="round" />
      <path d="M160,29 h8 M160,33 h5 M160,37 h9 M202,29 h8 M205,33 h5 M201,37 h9 M160,59.6 h8 M203,59.6 h7" stroke="#4ade80" stroke-width="1.3" stroke-linecap="round" opacity="0.7" />
      <rect class="chs-sc-blink" x="170" y="58.2" width="3" height="2.8" fill="#4ade80" />
      <path d="M185,65 v4.4" stroke="#4a4f57" stroke-width="1" />
      <circle cx="185" cy="70.4" r="1.3" fill="#c9ced6" stroke="#4a4f57" stroke-width="0.8" />
      {/* the whiteboard: two hosts, a switch, a firewall, the cloud */}
      <rect x="222" y="26" width="58" height="30" rx="1.5" fill="#fbfcfd" stroke="#8b929c" stroke-width="2" />
      <path d="M233.6,34.6 L245,40 M233.6,48 L245,43 M252,41.5 h4.4 M261.4,41.5 h4" stroke="#1d4ed8" stroke-width="1.2" stroke-linecap="round" />
      <circle cx="231" cy="33.6" r="2.8" fill="none" stroke="#1d4ed8" stroke-width="1.2" />
      <circle cx="231" cy="49" r="2.8" fill="none" stroke="#1d4ed8" stroke-width="1.2" />
      <rect x="245" y="38.4" width="7" height="6.2" rx="1" fill="none" stroke="#1d4ed8" stroke-width="1.2" />
      <rect x="256.4" y="35.6" width="5" height="11.8" fill="#fee2e2" stroke="#dc2626" stroke-width="1.1" />
      <path d="M256.4,39.5 h5 M256.4,43.5 h5 M258.9,35.6 v3.9 M258.9,43.5 v3.9" stroke="#dc2626" stroke-width="0.8" />
      <path d="M266.6,44.4 c-2.4,0 -2.4,-4 0.6,-4 c0,-4 6,-4 6.6,-1 c3,0 3,5 0,5 Z" fill="none" stroke="#111827" stroke-width="1.1" stroke-linejoin="round" />
      <rect x="236" y="57" width="30" height="2.2" rx="1" fill="#8b929c" />
      <rect x="240" y="55.4" width="6" height="1.8" rx="0.8" fill="#dc2626" />
      <rect x="248" y="55.4" width="6" height="1.8" rx="0.8" fill="#1d4ed8" />
      {/* the air conditioner */}
      <path d="M344,33.5 h16" stroke="#d2cfbd" stroke-width="3" />
      <rect x="296" y="26" width="48" height="13" rx="3" fill="#f6f7f8" stroke="#7b838d" stroke-width="1.4" />
      <path d="M300,33 h40 M300,35.8 h40" stroke="#b6bcc4" stroke-width="1" />
      <circle class="chs-sc-blink" cx="338.6" cy="29.6" r="1.1" fill="#22c55e" />
      {/* the duty roster */}
      <rect x="300" y="44" width="42" height="18" rx="1" fill="#c89a62" stroke="#6b4f34" stroke-width="1.4" />
      <rect x="303" y="46.6" width="22" height="13" fill="#fbfcfd" />
      <path d="M303,51 h22 M303,55.4 h22 M310.4,46.6 v13 M317.8,46.6 v13" stroke="#8b929c" stroke-width="0.7" />
      <rect x="328" y="47" width="11" height="8" fill="#fde68a" />
      <circle cx="333.5" cy="48.4" r="0.9" fill="#dc2626" />
      {/* rows of screens */}
      {[172, 218, 264, 310].map((x) => (
        <g key={x}>
          <rect x={x} y="61.4" width="30" height="19" rx="2" fill="#16202c" stroke="#2f3620" stroke-width="1.6" />
          <path d={`M${x + 5},67 h14 M${x + 5},71.6 h20 M${x + 5},76 h9`} stroke="#4ade80" stroke-width="1.4" stroke-linecap="round" opacity="0.8" />
          <path d={`M${x + 15},80.4 v4`} stroke="#2f3620" stroke-width="3" />
        </g>
      ))}
      <rect x="160" y="84" width="200" height="5.4" rx="1.2" fill="#d8d2b4" stroke="#575040" stroke-width="1.2" />
      <path d="M164,89.4 v13 M258,89.4 v13 M352,89.4 v13" stroke="#575040" stroke-width="2.6" />
      {/* a beret left on the table */}
      <path d="M204,84 c-1,-4.4 10,-5.6 12.4,-1.4 l1.6,1.4 Z" fill="#4f718c" stroke="#263a4a" stroke-width="1" stroke-linejoin="round" />
    </>
  );
}

/**
 * The Lahatz-Dam Group: Idan abroad, at a glacier lake high in the Andes. A fluted snow massif, the
 * dark rock wall under it with its thin waterfall, turquoise water and a boulder shore.
 */
function SouthAmerica() {
  return (
    <>
      {/* two small clouds in a very blue sky */}
      <g class="chs-sc-drift" fill="#ffffff" opacity="0.9">
        <path d="M112,15 c-4,0 -4,-5 0,-5 c1,-4 8,-4 9,-1 c3,-2 7,1 5,4 c3,0 3,2 0,2 Z" />
        <path d="M238,9 c-3,0 -3,-4 0,-4 c1,-3 7,-3 8,-1 c3,-1 5,2 3,4 c2,0 2,1 0,1 Z" />
      </g>
      {/* far snow peaks */}
      <path d="M66,50 L96,31 L108,38 L124,28 L150,48 Z" fill="#eaf2f9" stroke="#9db7cd" stroke-width="1" stroke-linejoin="round" />
      <path d="M270,48 L300,26 L314,33 L332,20 L360,36 V50 Z" fill="#eaf2f9" stroke="#9db7cd" stroke-width="1" stroke-linejoin="round" />
      {/* the big fluted massif */}
      <path d="M114,50 L134,41 L146,37 L156,28 L166,22 L177,19 L187,22 L195,21 L204,27 L212,22 L222,21 L231,26 L241,34 L256,41 L274,50 Z" fill="#fbfdff" stroke="#9db7cd" stroke-width="1.2" stroke-linejoin="round" />
      <path d="M195,21 L204,27 L201,38 H190 Z M222,21 L231,26 L241,34 L256,41 L274,50 H246 L234,38 L226,30 Z" fill="#d9e7f3" />
      <path d="M166,24 l-6,12 M177,21 l-3,15 M186,24 v12 M212,24 l1,11 M221,23 l5,10" stroke="#b9d0e4" stroke-width="1.1" stroke-linecap="round" />
      {/* scree slopes either side */}
      <path d="M0,32 L50,36 L96,41 L136,46 V54 H0 Z" fill="#9b9ea9" />
      <path d="M30,35 l14,16 M70,39 l10,12 M104,42.6 l6,8" stroke="#80838e" stroke-width="1.2" stroke-linecap="round" />
      <path d="M250,42 L290,33 L324,37 L360,30 V54 H244 Z" fill="#94897a" />
      <path d="M296,35 l-8,16 M330,37 l-6,14 M352,32 l-4,19" stroke="#7a7062" stroke-width="1.2" stroke-linecap="round" />
      {/* the rock wall and its waterfall */}
      <path d="M128,51 L135,42 L150,37.6 L168,39 L186,36 L210,38.4 L232,36.6 L250,41 L262,51 Z" fill="#5c5762" stroke="#37333d" stroke-width="1.2" stroke-linejoin="round" />
      <path d="M135,42 l15,-4.4 l4,13 h-21 Z M210,38.4 l22,-1.8 l5,14 h-20 Z" fill="#716b78" />
      <path d="M150,37.6 l4,13 M186,36 l-3,14.6 M210,38.4 l7,12 M232,36.6 l5,14" stroke="#433e48" stroke-width="1" stroke-linecap="round" />
      <path d="M159,38.6 l5,0.8 l-2,2.6 Z M240,39 l6,2 l-5,1.4 Z" fill="#fbfdff" />
      <path d="M197,37.4 l-1.8,4.6 l1.4,3 l-1.4,5.4" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <path class="chs-sc-glint" d="M197.4,38.4 l-1.4,3.4" stroke="#bfe6fb" stroke-width="1" stroke-linecap="round" />
      <path d="M170,39.6 l0.6,10.4" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.8" />
      {/* the lake */}
      <path d="M0,54 C40,49 90,50 140,50 C200,49 290,50.6 360,51.6 V104 H0 Z" fill="#1fc1cc" />
      <path d="M36,58 C100,53 250,53 336,56.4 C290,68 110,69 36,58 Z" fill="#11a3bf" opacity="0.75" />
      <path d="M0,84 C60,76 120,86 180,84 C240,82 300,90 360,80 V104 H0 Z" fill="#68e3d7" />
      <path d="M183,54.6 h24 M187,58 h15 M191,61.4 h8" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.45" />
      <ellipse cx="195.2" cy="50.8" rx="5.4" ry="1.5" fill="#ffffff" opacity="0.85" />
      <path d="M146,64 h7 M236,56 h10 M286,57.6 h8 M150,72 h8 M326,55.6 h9 M60,60 h9" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.6" />
      <path class="chs-sc-glint" d="M152,57.6 h5 M266,54.6 h5" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" />
      <path class="chs-sc-glint" style="animation-delay:-1.3s" d="M222,58.6 h5 M306,55 h5 M168,67 h5" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" />
      {/* the shore: gravel, boulders, tufts of dry grass */}
      <path d="M0,96 C50,88 110,99 160,97 C220,95 280,103 360,93 V120 H0 Z" fill="#cfd1d6" stroke="#8b8e96" stroke-width="1.2" />
      <path d="M160,104 l4,-6 l8,-1 l5,5 l-2,5 h-12 Z M214,108 l3,-5 l7,0 l4,5 l-2,4 h-10 Z M286,104 l5,-5 l9,1 l3,6 l-4,4 h-11 Z M56,104 l4,-5 l7,1 l3,5 l-3,4 h-9 Z" fill="#a4a7af" stroke="#55585f" stroke-width="1.1" stroke-linejoin="round" />
      <path d="M186,114 l3,-4 l6,0 l3,4 Z M252,112 l2,-3 l5,0 l2,3 Z M330,112 l3,-4 l6,0 l3,4 Z M96,114 l2,-3 l5,0 l2,3 Z" fill="#8d9099" stroke="#55585f" stroke-width="1" stroke-linejoin="round" />
      <path d="M240,104 l-2,-5 M240,104 v-6 M240,104 l2,-5 M318,102 l-2,-5 M318,102 v-6 M318,102 l2,-5 M84,105 l-2,-5 M84,105 v-6 M84,105 l2,-5" stroke="#b3963f" stroke-width="1.1" stroke-linecap="round" />
      {/* a pack left on the shore, a boulder and a cairn */}
      <path d="M110,105 l-2,-5 M110,105 v-6 M110,105 l2,-5" stroke="#b3963f" stroke-width="1.1" stroke-linecap="round" />
      <path d="M114.4,105 v-9 c0,-4.4 9.6,-4.4 9.6,0 v9 Z" fill="#f08a3c" stroke="#7a3d12" stroke-width="1.1" stroke-linejoin="round" />
      <path d="M116.6,99.4 h5.2 v5 M116.6,99.4 v5" fill="none" stroke="#7a3d12" stroke-width="0.9" />
      <path d="M127,107 l3,-6 l8,-1.4 l5,5 l-2,4.4 h-12 Z" fill="#a4a7af" stroke="#55585f" stroke-width="1.1" stroke-linejoin="round" />
      <ellipse cx="151" cy="100" rx="5.2" ry="2.3" fill="#a4a7af" stroke="#55585f" stroke-width="1" />
      <ellipse cx="150.6" cy="96.2" rx="4" ry="1.9" fill="#b9bcc3" stroke="#55585f" stroke-width="1" />
      <ellipse cx="151.3" cy="93" rx="3" ry="1.6" fill="#a4a7af" stroke="#55585f" stroke-width="1" />
      <ellipse cx="150.8" cy="90.4" rx="1.9" ry="1.2" fill="#b9bcc3" stroke="#55585f" stroke-width="1" />
    </>
  );
}

/**
 * Hightech: the reception and lounge of a Tel Aviv office, bright and warm. Light oak slats on one
 * wall and a wooden lattice screen on another, a grid of wood beams under a raw concrete ceiling,
 * cone lamps on thin cords, a black screen on pale plaster, the long desk in three layers (white,
 * concrete, slats), a bench with a planter of tall grass behind it, and glass towers at the window.
 */
function Office() {
  let slats = '';
  for (let x = 2; x < 144; x += 4) slats += `M${x},35 V92 `;
  let deskSlats = '';
  for (let x = 138; x < 213; x += 3) deskSlats += `M${x},87 v7.6 `;
  let holes = '';
  for (let row = 0; row < 9; row++) {
    for (let x = 209; x < 296; x += 7) holes += `M${x},${(38.4 + row * 5.6).toFixed(1)} h5 v3.6 h-5 Z `;
  }
  const grass = ['', ''];
  for (let i = 0; i < 24; i++) grass[i % 2] += `M${(223 + i * 3.1).toFixed(1)},61.4 l${((i * 7) % 5) - 2},-${10 + ((i * 5) % 8)} `;
  const lamps: [x: number, bottom: number][] = [
    [220, 47],
    [236, 51],
    [252, 45],
    [268, 49.6],
  ];
  return (
    <>
      {/* raw concrete ceiling: a silver duct, a pipe, and the grid of light wood beams under it */}
      <rect x="0" y="0" width="360" height="34" fill="#b6b9bd" />
      <rect x="0" y="4" width="360" height="6.4" fill="#dfe2e5" stroke="#8b929c" stroke-width="0.8" />
      <path d="M46,4 v6.4 M138,4 v6.4 M230,4 v6.4 M322,4 v6.4" stroke="#8b929c" stroke-width="0.8" />
      <path d="M0,13 H360" stroke="#9aa0a6" stroke-width="1.2" />
      {Array.from({ length: 14 }, (_, i) => 10 + i * 26).map((x) => (
        <rect key={x} x={x} y="18" width="3.6" height="14" fill="#d3b07c" stroke="#a07a45" stroke-width="0.7" />
      ))}
      <rect x="-1" y="15.6" width="362" height="3.4" fill="#e0c08e" stroke="#a07a45" stroke-width="0.8" />
      <rect x="-1" y="31" width="362" height="4" fill="#e0c08e" stroke="#a07a45" stroke-width="0.8" />
      {/* pale polished concrete floor */}
      <rect x="0" y="92" width="360" height="28" fill="#dddbd6" />
      <path d="M0,107 H360" stroke="#cfccc5" stroke-width="0.9" />
      {/* the wall of oak slats */}
      <rect x="0" y="35" width="144" height="57" fill="#e8cfa6" />
      <path d={slats} stroke="#c9a873" stroke-width="1.1" />
      <path d="M144,35 V92" stroke="#a07a45" stroke-width="1.2" />
      {/* the lattice screen */}
      <rect x="206" y="35" width="92" height="57" fill="#cf9872" stroke="#96623f" stroke-width="1.2" />
      <path d={holes} fill="#f3e6d6" stroke="#96623f" stroke-width="0.5" />
      {/* the window: glass towers close outside */}
      <rect x="300" y="35" width="60" height="57" fill="#cfe9fb" />
      <rect x="306" y="35" width="22" height="57" fill="#7ea7cc" stroke="#3f5f7f" stroke-width="1" />
      <path d="M306,43 h22 M306,49 h22 M306,55 h22 M306,61 h22 M306,67 h22 M306,73 h22 M306,79 h22 M306,85 h22" stroke="#e6f0f8" stroke-width="0.9" />
      <rect x="336" y="47" width="24" height="45" fill="#6c97bd" stroke="#3f5f7f" stroke-width="1" />
      <path d="M336,53 h24 M336,59 h24 M336,65 h24 M336,71 h24 M336,77 h24 M336,83 h24 M344,47 v45 M352,47 v45" stroke="#a9c9e4" stroke-width="0.8" />
      <path d="M300,35 V92 M332,35 V92 M359,35 V92" stroke="#3a3d42" stroke-width="1.8" />
      <rect x="0" y="90.8" width="360" height="2" fill="#b9b5ab" />
      {/* two black spots, a lowered white ceiling with its line of light, the screen on the plaster */}
      <rect x="116.6" y="35" width="3" height="5" rx="0.6" fill="#23262c" />
      <rect x="130.6" y="35" width="3" height="5" rx="0.6" fill="#23262c" />
      <rect x="146" y="35" width="58" height="4" fill="#fbfaf7" stroke="#bdb8ad" stroke-width="0.8" />
      <path d="M149,39.8 H201" stroke="#ffdf8f" stroke-width="1.3" stroke-linecap="round" />
      <rect x="160" y="42" width="30" height="15.6" rx="1.2" fill="#17191d" stroke="#05060a" stroke-width="1.2" />
      <path d="M164,56.6 l9,-13.6 h5.4 l-9,13.6 Z" fill="#ffffff" opacity="0.08" />
      {/* cone lamps on thin cords, each at its own height */}
      {lamps.map(([x, bottom]) => (
        <g key={x}>
          <path d={`M${x},35 V${bottom - 6}`} stroke="#5d636b" stroke-width="0.7" />
          <ellipse cx={x} cy={bottom + 0.3} rx="3.4" ry="0.9" fill="#ffe9a8" />
          <path d={`M${x - 1.2},${bottom - 6} h2.4 l3.2,6 h-8.8 Z`} fill="#a2a7ad" stroke="#5d636b" stroke-width="0.9" stroke-linejoin="round" />
        </g>
      ))}
      {/* the bench: a planter of tall grass behind sage and grey cushions */}
      <path d={grass[0]} stroke="#4f8a52" stroke-width="1.2" stroke-linecap="round" />
      <path d={grass[1]} stroke="#7aa860" stroke-width="1.2" stroke-linecap="round" />
      <rect x="220" y="61" width="78" height="6.4" fill="#d3b07c" stroke="#a07a45" stroke-width="1" />
      {[222, 241, 260, 279].map((x, i) => (
        <rect key={x} x={x} y="67.4" width="17" height="10" rx="2" fill={i % 2 ? '#c5c7c6' : '#a8b79d'} stroke={i % 2 ? '#8f9291' : '#7d8a76'} stroke-width="0.9" />
      ))}
      <rect x="221" y="77" width="38" height="5.4" rx="2" fill="#c5c7c6" stroke="#8f9291" stroke-width="0.9" />
      <rect x="259" y="77" width="38" height="5.4" rx="2" fill="#a8b79d" stroke="#7d8a76" stroke-width="0.9" />
      <rect x="220" y="82" width="78" height="10" fill="#e0c08e" stroke="#a07a45" stroke-width="1" />
      {/* a pale rug and two round low tables */}
      <path d="M216,99 H304 l6,14 H208 Z" fill="#ece7dc" stroke="#cfc8b8" stroke-width="0.8" stroke-linejoin="round" />
      <path d="M214,103.6 h92 M211,108.4 h97" stroke="#d6cebd" stroke-width="0.9" stroke-dasharray="3 2" />
      <path d="M250,103 v6 M245,109.6 h10 M270,106 v4.6" stroke="#3a3d42" stroke-width="1.4" stroke-linecap="round" />
      <ellipse cx="250" cy="101.6" rx="10" ry="2.8" fill="#e0c08e" stroke="#a07a45" stroke-width="1" />
      <ellipse cx="270" cy="105" rx="6.4" ry="2" fill="#4a4e55" stroke="#23262c" stroke-width="1" />
      {/* two lounge chairs by the window */}
      <path d="M312,98 v4 M326,98 v4 M340,98 v4 M354,98 v4" stroke="#23262c" stroke-width="1.2" stroke-linecap="round" />
      <path d="M310,98 v-9 c0,-7 4,-9 9,-9 c5,0 9,2 9,9 v9 Z" fill="#c96a44" stroke="#7d3a1f" stroke-width="1.1" stroke-linejoin="round" />
      <path d="M338,98 v-9 c0,-7 4,-9 9,-9 c5,0 9,2 9,9 v9 Z" fill="#eaa890" stroke="#a8644c" stroke-width="1.1" stroke-linejoin="round" />
      <path d="M312.6,91 h12.8 M340.6,91 h12.8" stroke="#00000033" stroke-width="1" stroke-linecap="round" />
      {/* the long desk: a white top, a concrete front, a base of slats; three screens and a tablet */}
      {[142, 166, 190].map((x) => (
        <g key={x}>
          <path d={`M${x + 8.5},70 v4`} stroke="#05060a" stroke-width="1.6" />
          <rect x={x} y="60" width="17" height="10.4" rx="1" fill="#1d2025" stroke="#05060a" stroke-width="1" />
        </g>
      ))}
      <path d="M208,73.6 l1.4,-6 h4.4 l-1.4,6 Z" fill="#1d2025" stroke="#05060a" stroke-width="0.8" stroke-linejoin="round" />
      <rect x="135" y="87" width="78" height="7.6" fill="#e0c08e" stroke="#a07a45" stroke-width="0.9" />
      <path d={deskSlats} stroke="#c9a873" stroke-width="0.9" />
      <rect x="133" y="78.4" width="82" height="8.6" fill="#c9cbcd" stroke="#9a9c9e" stroke-width="1" />
      <rect x="130" y="73.4" width="88" height="5" rx="0.8" fill="#fbfaf7" stroke="#9a9c9e" stroke-width="1" />
      {/* a plant in a concrete pot */}
      <path d="M119.6,84 c-8,-6 -9,-16 -5,-24 c4,7 6,14 5,24 Z M119.6,84 c8,-6 9,-16 5,-24 c-4,7 -6,14 -5,24 Z M119.6,84 c-2,-10 0,-20 0,-28" fill="#3fa35b" stroke="#22703a" stroke-width="1.1" stroke-linejoin="round" />
      <path d="M113,94.6 l1.4,-10.6 h10.4 l1.4,10.6 Z" fill="#c9cbcd" stroke="#8b8d90" stroke-width="1" stroke-linejoin="round" />
    </>
  );
}

/**
 * World Level: the prime minister's office in Jerusalem. Wood-panelled wall, the state emblem
 * between two flags, a window with net curtains on stone houses, framed declarations, a wall of
 * books, the big desk and the empty chair behind it.
 */
function World() {
  const books: [x: number, w: number][] = [
    [298, 6],
    [305, 5],
    [311, 7],
    [319, 5],
    [325, 6],
    [332, 7],
    [340, 5],
    [346, 5],
  ];
  const spines = ['#1e3a5f', '#e8dfc8', '#7a1f2b', '#2a5caa', '#b98a0b', '#2f5d3a'];
  return (
    <>
      {/* wall panels */}
      <path d="M22,0 V90 M62,0 V90 M102,0 V90 M152,0 V90 M218,0 V90 M284,0 V90" stroke="#8a6238" stroke-width="1" opacity="0.7" />
      <path d="M0,80 H360" stroke="#8a6238" stroke-width="1.4" opacity="0.7" />
      {/* carpet */}
      <rect x="0" y="94" width="360" height="26" fill="#76809a" />
      <rect x="0" y="89.6" width="360" height="5" fill="#6e4a27" />
      <path d="M0,102 H360" stroke="#687290" stroke-width="1.2" />
      {/* the window: stone houses, a cypress, net curtains */}
      <rect x="108" y="20" width="36" height="58" fill="#bfe3fb" />
      <path d="M108,56 h14 v-6 h12 v8 h10 v20 h-36 Z" fill="#e8d5a6" stroke="#a88f5a" stroke-width="1" stroke-linejoin="round" />
      <path d="M112,61 h3 v4 h-3 Z M126,55 h3 v4 h-3 Z M112,70 h3 v4 h-3 Z M126,66 h3 v4 h-3 Z M136,63 h3 v4 h-3 Z" fill="#7a6a48" />
      <path d="M129.6,58 c-3,-10 -1,-20 2,-26 c3,6 5,16 2,26 Z" fill="#2f5d3a" stroke="#1f3f27" stroke-width="0.9" stroke-linejoin="round" />
      <path d="M126,20 V78" stroke="#5a3d20" stroke-width="1.4" />
      <path d="M108,20 h9 c0,20 -1,40 -3,58 h-6 Z M144,20 h-9 c0,20 1,40 3,58 h6 Z" fill="#ffffff" opacity="0.72" />
      <path d="M111,22 c0,18 -0.6,36 -1.6,54 M114,22 c0,18 -0.6,36 -2,54 M141,22 c0,18 0.6,36 1.6,54 M138,22 c0,18 0.6,36 2,54" fill="none" stroke="#c9c2ad" stroke-width="0.7" />
      <rect x="108" y="20" width="36" height="58" fill="none" stroke="#5a3d20" stroke-width="2" />
      <rect x="105" y="77" width="42" height="3" rx="1" fill="#6e4a27" />
      <path d="M104,18.6 H148" stroke="#3a2415" stroke-width="2" stroke-linecap="round" />
      {/* the flags */}
      {[164, 206].map((x) => {
        const s = x < 185 ? -1 : 1;
        return (
          <g key={x}>
            <path d={`M${x},21 V91`} stroke="#b98a0b" stroke-width="1.8" />
            <circle cx={x} cy="19.4" r="2.2" fill="#e9c04a" stroke="#7a5a08" stroke-width="0.9" />
            <path d={`M${x - 5},94 l1.6,-4 h6.8 l1.6,4 Z`} fill="#b98a0b" stroke="#7a5a08" stroke-width="0.9" stroke-linejoin="round" />
            <path
              d={`M${x},23 c${s * 6},2 ${s * 12},11 ${s * 13},23 c${s * 0.4},6 ${s * 0.2},11 ${s * -1},16 l${s * -4.4},-2.6 l${s * -3.6},3.4 l${s * -4},-3 Z`}
              fill="#fdfdfd"
              stroke="#7b838d"
              stroke-width="1"
              stroke-linejoin="round"
            />
            <path d={`M${x + s * 3},26.4 c${s * 4.6},4 ${s * 7.4},12 ${s * 7.6},32`} fill="none" stroke="#2a5caa" stroke-width="2.2" />
            <path d={`M${x + s * 1.6},45 c${s * 1},5 ${s * 1.2},10 ${s * 0.8},14`} fill="none" stroke="#2a5caa" stroke-width="1.8" />
            <path d={`M${x + s * 5.4},42 l2.6,4.4 h-5.2 Z M${x + s * 5.4},48 l2.6,-4.4 h-5.2 Z`} fill="none" stroke="#2a5caa" stroke-width="0.9" stroke-linejoin="round" />
          </g>
        );
      })}
      {/* the state emblem: a shield, the seven-branched lamp, two olive branches */}
      <path d="M172,27 h26 v20 c0,8 -6,12.4 -13,14.6 c-7,-2.2 -13,-6.6 -13,-14.6 Z" fill="#2a5caa" stroke="#16305c" stroke-width="1.4" stroke-linejoin="round" />
      <path d="M185,53.4 V35.4 M181.4,53.8 h7.2 M182.3,35.4 v4.4 a2.7,2.7 0 0 0 5.4,0 v-4.4 M179.6,35.4 v4.4 a5.4,5.4 0 0 0 10.8,0 v-4.4 M176.9,35.4 v4.4 a8.1,8.1 0 0 0 16.2,0 v-4.4" fill="none" stroke="#f6e7b0" stroke-width="1.1" stroke-linecap="round" />
      <path d="M176.9,32.8 h0.1 M179.6,32.8 h0.1 M182.3,32.8 h0.1 M185,32.8 h0.1 M187.7,32.8 h0.1 M190.4,32.8 h0.1 M193.1,32.8 h0.1" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round" />
      <path d="M174.6,31 c-0.6,9 1.4,18 7,24.6 M195.4,31 c0.6,9 -1.4,18 -7,24.6" fill="none" stroke="#f1dfa0" stroke-width="0.8" stroke-linecap="round" />
      {/* framed declarations */}
      {[225, 251].map((x) => (
        <g key={x}>
          <rect x={x} y="30" width="22" height="20" fill="#f6efd9" stroke="#5a3d20" stroke-width="1.8" />
          <path d={`M${x + 6},34.4 h10 M${x + 4},38 h14 M${x + 4},40.6 h14 M${x + 4},43.2 h14 M${x + 4},46.6 h5 M${x + 12},46.6 h6`} stroke="#8a7a5a" stroke-width="0.8" stroke-linecap="round" />
        </g>
      ))}
      {/* the wall of books */}
      <rect x="294" y="22" width="60" height="68" fill="#6b4423" stroke="#3a2415" stroke-width="1.8" />
      {[26, 44, 62].map((y, row) => (
        <g key={y}>
          {books.map(([x, w], i) => (
            <rect key={x} x={x} y={y + ((i + row) % 3)} width={w} height={14 - ((i + row) % 3)} fill={spines[(i * 2 + row) % spines.length]} stroke="#3a2415" stroke-width="0.6" />
          ))}
          <rect x="294" y={y + 14} width="60" height="2.6" fill="#3a2415" />
        </g>
      ))}
      <rect x="298" y="80" width="52" height="8" fill="#55361c" stroke="#3a2415" stroke-width="1" />
      <path d="M324,80 v8" stroke="#3a2415" stroke-width="1" />
      {/* the chair nobody else sits in */}
      <path d="M236,82 V61 c0,-9 30,-9 30,0 V82 Z" fill="#3b2f2a" stroke="#1f1714" stroke-width="1.6" stroke-linejoin="round" />
      <path d="M241,63 c0,-5 20,-5 20,0 V80 M246,66 h0.1 M256,66 h0.1 M251,71 h0.1" fill="none" stroke="#5c4a42" stroke-width="1.4" stroke-linecap="round" />
      {/* the desk: papers, a phone, a small flag, a lamp */}
      <rect x="168" y="77" width="166" height="6.4" rx="1.6" fill="#8a5a2e" stroke="#3a2415" stroke-width="1.6" />
      <rect x="176" y="83.4" width="150" height="21" fill="#6b4423" stroke="#3a2415" stroke-width="1.6" />
      <rect x="184" y="87.4" width="40" height="13" fill="none" stroke="#b98a0b" stroke-width="1" />
      <rect x="231" y="87.4" width="40" height="13" fill="none" stroke="#b98a0b" stroke-width="1" />
      <rect x="278" y="87.4" width="40" height="13" fill="none" stroke="#b98a0b" stroke-width="1" />
      <path d="M186,77 l2,-3 h16 l2,3 Z M189,74 l1,-2 h13 l1,2" fill="#fbfcfd" stroke="#8b929c" stroke-width="0.8" stroke-linejoin="round" />
      <rect x="214" y="72" width="13" height="5" rx="1.2" fill="#23262c" />
      <path d="M213,71.6 c2,-3 13,-3 15,0" fill="none" stroke="#23262c" stroke-width="2.2" stroke-linecap="round" />
      <path d="M280,77 V66" stroke="#b98a0b" stroke-width="1" />
      <rect x="280.4" y="66" width="9" height="6" fill="#fdfdfd" stroke="#7b838d" stroke-width="0.7" />
      <path d="M280.4,67.4 h9 M280.4,70.6 h9" stroke="#2a5caa" stroke-width="0.9" />
      <path d="M277,77 h6" stroke="#7a5a08" stroke-width="1.6" stroke-linecap="round" />
      <path d="M306,77 v-9 M300,68 h12 l-3,-8 h-6 Z M301,77 h10" fill="#2f5d3a" stroke="#1f3f27" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" />
    </>
  );
}

const SCENES: Record<ArenaId, () => JSX.Element> = { class: Classroom, cyber: Cyber, lahatz: SouthAmerica, hightech: Office, world: World };
