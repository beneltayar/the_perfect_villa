const OUT = '#1f1a17';
const SKIN = '#efcfb6';
const HAIR = '#2a1a13';
const HAIR_HI = '#5e3d28';
const FRAME = '#121212';
const SILVER = '#d4d7dc';
const LEO = '#a88a6c';
const LEO_SPOT = '#3b2619';
const LEO_MID = '#7d5a3d';

/** Leopard rosettes on her top: [x, y, tilt]. */
const SPOTS: [number, number, number][] = [
  [7.5, 76.5, 10], [13, 71.5, -20], [19, 77.5, 30], [24, 70.5, 0], [30, 76, -15], [36, 70, 20], [41, 77, -30],
  [47, 71.5, 15], [52.5, 77, -10], [18.5, 64, 25], [29.5, 65.5, -10], [40.5, 63.5, 5], [11.5, 65.5, 0], [48.5, 65, -25],
];

/** The small octagonal frames she wears. */
const lens = (x: number) => `M${x + 1.8},26.1 h4.4 l1.8,1.8 v2.8 l-1.8,1.8 h-4.4 l-1.8,-1.8 v-2.8 Z`;
/** The sky reflected across the top of a lens. */
const glare = (x: number) => `M${x + 0.9},28.4 l1.6,-1.6 h4.2 l1.1,1.1 v0.6 C${x + 5.6},28.2 ${x + 3.4},28.6 ${x + 0.9},29.8 Z`;

/**
 * Yanna (a flat cartoon, no photo): long, dark-brown hair falling past her shoulders with a side part,
 * small black octagonal sunglasses and a big toothy grin. `body` adds her shoulders in a leopard-print
 * top with two thin silver necklaces, the longer one with a nazar charm (viewBox 60×80).
 */
export function YannaSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'yanna-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Yanna">
      {/* long hair behind, past the shoulders */}
      <path
        d="M13,26 C9,12 19,4 31,4.5 C43,5 51,13 48,27 C51,34 47,38 50,45 C53,52 49,58 51,64 C47,67 43,64 42,60 C40,56 41,52 39,49 L21,49 C19,53 20,57 17,61 C15,65 10,66 8,62 C11,57 7,51 10,45 C13,39 9,34 13,26 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M46,34 C48,40 45,46 48,52 M12,36 C10,42 13,48 10,54" stroke={HAIR_HI} stroke-width="0.9" fill="none" stroke-linecap="round" />
      {body && (
        <>
          <path d="M25.5,46 h9 v11 h-9 Z" fill={SKIN} />
          <path d="M25.5,46 V56 M34.5,46 V56" stroke={OUT} stroke-width="1" />
          {/* leopard-print top */}
          <path d="M3,80 C4,66 11,58.5 23,56.5 C26,60.5 34,60.5 37,56.5 C49,58.5 56,66 57,80 Z" fill={LEO} />
          {SPOTS.map(([x, y, r]) => (
            <ellipse cx={x} cy={y} rx="1.7" ry="1.25" transform={`rotate(${r} ${x} ${y})`} fill={LEO_MID} stroke={LEO_SPOT} stroke-width="0.9" stroke-dasharray="2.4 0.9" />
          ))}
          <path d="M3,80 C4,66 11,58.5 23,56.5 C26,60.5 34,60.5 37,56.5 C49,58.5 56,66 57,80 Z" fill="none" stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
          <path d="M23,56.5 C26,60.5 34,60.5 37,56.5" stroke="#6b5442" stroke-width="1.4" fill="none" />
          {/* two thin silver necklaces; the longer one carries a nazar */}
          <path d="M25.8,57.6 Q30,64.6 34.2,57.6" stroke={SILVER} stroke-width="0.5" fill="none" />
          <circle cx="30" cy="61.1" r="0.6" fill="#fff" stroke={SILVER} stroke-width="0.3" />
          <path d="M25,57.2 Q30,74 35,57.2 M30,65.6 V66.4" stroke={SILVER} stroke-width="0.5" fill="none" />
          <circle cx="30" cy="68.3" r="2" fill="#2f5bd8" stroke={OUT} stroke-width="0.5" />
          <circle cx="30" cy="68.3" r="1.2" fill="#fff" />
          <circle cx="30" cy="68.3" r="0.55" fill="#1e3a8a" />
          {/* hair falling over the shoulders, in front */}
          <path d="M12,48 C9,56 12,62 9,70 C13,70 16,64 17,57 C17.5,53 16,50 15,48 Z" fill={HAIR} stroke={OUT} stroke-width="0.9" />
          <path d="M45,48 C48,55 46,62 50,69 C46,70 43,64 42.5,57 C42,53 43,50 44,48 Z" fill={HAIR} stroke={OUT} stroke-width="0.9" />
          <path d="M12.6,58 C12.4,62 11.6,65 10.6,68 M46.4,58 C46.6,62 47.4,65 48.4,67.6" stroke={HAIR_HI} stroke-width="0.8" fill="none" stroke-linecap="round" />
        </>
      )}
      <ellipse cx="14.6" cy="31" rx="2.6" ry="4.4" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <ellipse cx="45.4" cy="31" rx="2.6" ry="4.4" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <path d="M30,10 C40,10 45.4,17.5 45.4,28 C45.4,40 38.5,50 30,50 C21.5,50 14.6,40 14.6,28 C14.6,17.5 20,10 30,10 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* hair: a soft side part, sweeping over the forehead */}
      <path
        d="M14.8,29 C12.5,15 20,7.6 31,7.8 C41,8 47.5,15 45.2,29 C44.5,22 42.5,17.5 38.5,15 C35,13 31.5,13.6 28,12.4 C24.5,14.6 22,17 19.8,20 C17.6,23 16,26 14.8,29 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M28,12.4 C32,11.2 37,10.8 41,13.6 M24,15 C21,17.6 18.6,21 17,25" stroke={HAIR_HI} stroke-width="0.8" fill="none" stroke-linecap="round" />
      {/* brows */}
      <path d="M19.8,23.6 q3.8,-2.4 7.6,-0.8 M32.6,22.8 q3.8,-1.6 7.6,0.8" stroke="#1a110d" stroke-width="1.6" stroke-linecap="round" fill="none" />
      <ellipse cx="19.2" cy="35.6" rx="2.8" ry="1.6" fill="#e98a7a" opacity="0.4" />
      <ellipse cx="40.8" cy="35.6" rx="2.8" ry="1.6" fill="#e98a7a" opacity="0.4" />
      {/* small octagonal sunglasses, the sky reflected in the lenses */}
      <path d="M19.4,27.9 L15.4,28.6 M40.6,27.9 L44.6,28.6" stroke={FRAME} stroke-width="1" stroke-linecap="round" />
      <path d={lens(19.4)} fill="#2c3442" stroke={FRAME} stroke-width="1.3" stroke-linejoin="round" />
      <path d={lens(32.6)} fill="#2c3442" stroke={FRAME} stroke-width="1.3" stroke-linejoin="round" />
      <path d={glare(19.4) + glare(32.6)} fill="#7d93b4" opacity="0.55" />
      <path d="M21,31.4 l1.6,-1.6 M34.2,31.4 l1.6,-1.6" stroke="#fff" stroke-width="0.5" stroke-linecap="round" opacity="0.6" />
      <path d="M27.4,28.1 q2.6,-1.3 5.2,0" stroke={FRAME} stroke-width="1.1" fill="none" />
      <circle cx="20.4" cy="27.4" r="0.35" fill="#c9ccd2" />
      <circle cx="39.6" cy="27.4" r="0.35" fill="#c9ccd2" />
      <path d="M29.7,30 q-1,4.2 0.2,5.4 q1.2,0.6 2.3,-0.2" stroke="#c98d76" stroke-width="1.1" fill="none" stroke-linecap="round" />
      {/* a big grin: a row of upper teeth, lips almost closed under them */}
      <path d="M22.8,38.2 Q30,40.2 37.2,38.2 Q35,44 30,44 Q25,44 22.8,38.2 Z" fill="#6e1f2b" />
      <path d="M22.8,38.2 Q30,40.2 37.2,38.2 C35.8,41 33,42.6 30,42.6 C27,42.6 24.2,41 22.8,38.2 Z" fill="#fff" />
      <path d="M30,39.4 V41.6" stroke="#ebe5dc" stroke-width="0.35" />
      <path d="M22.8,38.2 Q30,40.2 37.2,38.2 Q35,44 30,44 Q25,44 22.8,38.2 Z" fill="none" stroke={OUT} stroke-width="1.1" stroke-linejoin="round" />
      <path d="M26.8,44.9 q3.2,1.1 6.4,0" stroke="#d29a88" stroke-width="0.8" fill="none" stroke-linecap="round" />
      <path d="M22.3,37.6 q-0.6,0.4 -0.7,1.1 M37.7,37.6 q0.6,0.4 0.7,1.1" stroke="#c98d76" stroke-width="0.7" fill="none" stroke-linecap="round" />
    </svg>
  );
}
