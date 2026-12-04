const OUT = '#1f1a17';
const SKIN = '#f4d6c3';
const SKIN_SHADE = '#dca58d';
/** Artyum */
const A_HAIR = '#4a3326';
const A_SHIRT = '#2f5f5b';
/** Nastia */
const N_HAIR = '#a67c52';
const N_HAT = '#9dbfe4';
const N_JACKET = '#f4f0f8';
const N_TOP = '#d7c2e8';
const GOLD = '#c79a3e';
const LANYARD = '#d9607f';

/** Artyum in a 60-wide frame: short dark hair a little longer on top, a calm half-smile, a teal tee and backpack straps. */
function Artyum({ body }: { body: boolean }) {
  return (
    <g>
      {body && (
        <>
          <path d="M24.5,45 L35.5,45 L35.5,57 L24.5,57 Z" fill={SKIN} />
          <path d="M24.5,45 V57 M35.5,45 V57" stroke={OUT} stroke-width="1" />
          <path d="M2,80 C3,66 10,59 22,56.5 C25,59.8 35,59.8 38,56.5 C50,59 57,66 58,80 Z" fill={A_SHIRT} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
          <path d="M22.4,57 C25.4,61 34.6,61 37.6,57" stroke="#224744" stroke-width="2" fill="none" stroke-linecap="round" />
          {/* backpack straps */}
          <path d="M11,60.5 C13.5,66 14.5,73 14.2,80 M49,60.5 C46.5,66 45.5,73 45.8,80" stroke="#3a3e44" stroke-width="4.4" fill="none" />
          <path d="M11,60.5 C13.5,66 14.5,73 14.2,80 M49,60.5 C46.5,66 45.5,73 45.8,80" stroke="#555b63" stroke-width="1" fill="none" opacity="0.7" />
        </>
      )}
      <ellipse cx="14.2" cy="31" rx="3" ry="5" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <ellipse cx="45.8" cy="31" rx="3" ry="5" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <path d="M13.6,28.6 q1.2,2.3 0.5,4.8 M46.4,28.6 q-1.2,2.3 -0.5,4.8" stroke={SKIN_SHADE} stroke-width="0.9" fill="none" stroke-linecap="round" />
      <path d="M30,10 C40,10 45.4,17 45.4,28 C45.4,39 40,48.8 30,50.4 C20,48.8 14.6,39 14.6,28 C14.6,17 20,10 30,10 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* a hint of stubble along the jaw */}
      <path d="M17.6,38 C20,46 25,49.6 30,49.8 C35,49.6 40,46 42.4,38 C39,44 35,46.4 30,46.6 C25,46.4 21,44 17.6,38 Z" fill="#7a5a48" opacity="0.13" />
      {/* short hair, longer on top and pushed to one side */}
      <path
        d="M14.8,27 C13.6,17 15.8,8.4 22.6,5 C28,2.2 35.4,2.4 40.4,5.2 C45.4,8 46.8,15.6 45.2,27 C44.7,21.4 43.7,17.6 41.8,15.4 C38.4,15.6 34.6,14.8 31.4,13.2 C27.4,15.2 22.6,15.6 18.6,15 C16.7,18 15.4,22 14.8,27 Z"
        fill={A_HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M19,13.6 C21,9 25,6.4 30,5.6 M26,14 C28.6,10 33,7.6 37.6,7.4 M33.4,13.8 C36,11 39.6,10 42.6,11" stroke="#6b4c3a" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="0.8" />
      <path d="M19.8,24.6 q3.8,-1.5 7.6,-0.3 M32.6,24.3 q3.8,-1.2 7.6,0.3" stroke="#3a2a20" stroke-width="1.5" stroke-linecap="round" fill="none" />
      {/* calm, slightly hooded eyes */}
      <ellipse cx="23.4" cy="29.2" rx="2.3" ry="1.3" fill="#fff" />
      <ellipse cx="36.6" cy="29.2" rx="2.3" ry="1.3" fill="#fff" />
      <circle cx="23.6" cy="29.3" r="1.2" fill="#5d6b4e" />
      <circle cx="36.8" cy="29.3" r="1.2" fill="#5d6b4e" />
      <circle cx="24" cy="28.9" r="0.4" fill="#fff" />
      <circle cx="37.2" cy="28.9" r="0.4" fill="#fff" />
      <path d="M20.8,28.6 q2.6,-1.4 5.3,-0.1 M39.2,28.6 q-2.6,-1.4 -5.3,-0.1" stroke={OUT} stroke-width="1.1" fill="none" stroke-linecap="round" />
      <path d="M29.6,29 q-1.3,5.4 -0.1,6.6 q1.4,0.6 2.8,-0.1" stroke={SKIN_SHADE} stroke-width="1.1" fill="none" stroke-linecap="round" />
      {/* the calm half-smile */}
      <path d="M25.2,40.6 C27.6,42 32,41.8 35,39.6" stroke="#94574c" stroke-width="1.3" fill="none" stroke-linecap="round" />
      <path d="M27.4,43.4 q2.6,0.8 5,0" stroke={SKIN_SHADE} stroke-width="0.8" fill="none" stroke-linecap="round" opacity="0.8" />
    </g>
  );
}

/** Nastia in a 60-wide frame: a light-blue bucket hat, round gold glasses, long light-brown hair and a big smile. */
function Nastia({ body }: { body: boolean }) {
  return (
    <g>
      {/* long hair, behind (tilted with her head) */}
      <g transform="rotate(-6 30 48)">
        <path d="M15.6,24 C12.4,36 12.6,47 16.6,55 L23,50.6 C19,44 17.6,35 18.4,27 Z" fill={N_HAIR} stroke={OUT} stroke-width="0.9" />
        <path d="M44.4,24 C47.8,36 48,47 45.2,55 L38.6,50.6 C42.4,44 42.6,35 41.6,27 Z" fill={N_HAIR} stroke={OUT} stroke-width="0.9" />
      </g>
      {body && (
        <>
          <path d="M25.5,45 L34.5,45 L34.5,57 L25.5,57 Z" fill={SKIN} />
          <path d="M25.5,45 V57 M34.5,45 V57" stroke={OUT} stroke-width="1" />
          {/* zip jacket over a lilac top */}
          <path d="M3,80 C4,67 10,60 21,57.5 L30,67 L39,57.5 C50,60 56,67 57,80 Z" fill={N_JACKET} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
          <path d="M21.6,57.6 L30,67 L38.4,57.6 C35,59.6 25,59.6 21.6,57.6 Z" fill={N_TOP} stroke={OUT} stroke-width="0.8" />
          <path d="M21,57.6 L19.4,52.4 L25.4,55.2 L30,67 Z M39,57.6 L40.6,52.4 L34.6,55.2 L30,67 Z" fill={N_JACKET} stroke={OUT} stroke-width="1" stroke-linejoin="round" />
          <path d="M30,67 V80" stroke="#3a3340" stroke-width="1.1" />
          <path d="M14,64 C16.5,68 17.6,73 17.8,80 M46,64 C43.5,68 42.4,73 42.2,80" stroke="#d9d0e4" stroke-width="1" fill="none" />
          {/* pink lanyard */}
          <path d="M23.4,58.6 C22,65 21.6,72 22,80" stroke={LANYARD} stroke-width="1.9" fill="none" stroke-linecap="round" />
          {/* a lock of hair over the shoulder */}
          <path d="M42.6,50 C46.6,56 47.6,62 46.4,69 C44.4,66.6 42.6,62 41.4,57.6 Z" fill={N_HAIR} stroke={OUT} stroke-width="0.9" stroke-linejoin="round" />
        </>
      )}
      <g transform="rotate(-6 30 48)">
        <path d="M30,12 C39.6,12 44.6,19 44.6,29 C44.6,40 38.6,49.8 30,49.8 C21.4,49.8 15.4,40 15.4,29 C15.4,19 20.4,12 30,12 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
        {/* hair swept to the sides under the brim */}
        <path d="M15.6,28 C15.6,23 17,19.6 19.4,18 L40.6,18 C43,19.6 44.4,23 44.4,28 C42.2,23.8 37,21.8 30,22 C23,21.8 17.8,23.8 15.6,28 Z" fill={N_HAIR} stroke={OUT} stroke-width="0.9" />
        {/* bucket hat */}
        <path d="M16.2,19 C16,9.6 20.4,3.6 30,3.6 C39.6,3.6 44,9.6 43.8,19 Z" fill={N_HAT} stroke={OUT} stroke-width="1.1" />
        <path d="M16.4,15.6 C22,17.2 38,17.2 43.6,15.6" stroke="#7a9fca" stroke-width="1.2" fill="none" />
        <circle cx="36" cy="10.4" r="1.9" fill="none" stroke="#eef3fa" stroke-width="0.6" opacity="0.8" />
        <path d="M9,24.4 C11,18.6 16,16.6 30,16.6 C44,16.6 49,18.6 51,24.4 C46,22 40,21.2 30,21.2 C20,21.2 14,22 9,24.4 Z" fill="#a9c8ea" stroke={OUT} stroke-width="1.1" stroke-linejoin="round" />
        <path d="M12,22.4 C16,20 22,19.2 30,19.2 C38,19.2 44,20 48,22.4" stroke="#7a9fca" stroke-width="0.6" stroke-dasharray="1.4 1.2" fill="none" />
        <path d="M20.6,26 q3.4,-1.4 6.8,-0.3 M32.6,25.7 q3.4,-1.1 6.8,0.3" stroke="#8a6440" stroke-width="1.1" stroke-linecap="round" fill="none" />
        {/* smiling eyes */}
        <ellipse cx="23.8" cy="30.6" rx="2.1" ry="1.2" fill="#fff" />
        <ellipse cx="36.2" cy="30.6" rx="2.1" ry="1.2" fill="#fff" />
        <circle cx="24" cy="30.6" r="1.1" fill="#5f7f96" />
        <circle cx="36.4" cy="30.6" r="1.1" fill="#5f7f96" />
        <circle cx="24.4" cy="30.2" r="0.38" fill="#fff" />
        <circle cx="36.8" cy="30.2" r="0.38" fill="#fff" />
        <path d="M21.4,30 q2.4,-1.8 4.8,0 M38.6,30 q-2.4,-1.8 -4.8,0" stroke={OUT} stroke-width="1" fill="none" stroke-linecap="round" />
        <path d="M22,31.8 q1.9,0.9 3.8,0 M38,31.8 q-1.9,0.9 -3.8,0" stroke={SKIN_SHADE} stroke-width="0.7" fill="none" stroke-linecap="round" />
        {/* thin round gold glasses */}
        <circle cx="23.8" cy="30.8" r="4.6" fill="#fff" fill-opacity="0.14" stroke={GOLD} stroke-width="0.8" />
        <circle cx="36.2" cy="30.8" r="4.6" fill="#fff" fill-opacity="0.14" stroke={GOLD} stroke-width="0.8" />
        <path d="M28.4,30.4 q1.6,-1.2 3.2,0 M19.2,30 L15.8,29 M40.8,30 L44.2,29" stroke={GOLD} stroke-width="0.8" fill="none" stroke-linecap="round" />
        <path d="M20.6,28.2 q1.4,-1.4 3,-1.6" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round" opacity="0.8" />
        {/* freckles and blush */}
        <circle cx="26" cy="36.2" r="0.35" fill="#c58a64" opacity="0.6" />
        <circle cx="27.4" cy="37.2" r="0.35" fill="#c58a64" opacity="0.6" />
        <circle cx="33" cy="36.4" r="0.35" fill="#c58a64" opacity="0.6" />
        <circle cx="34.2" cy="37.4" r="0.35" fill="#c58a64" opacity="0.6" />
        <ellipse cx="20" cy="37" rx="2.4" ry="1.3" fill="#f09a8e" opacity="0.35" />
        <ellipse cx="40" cy="37" rx="2.4" ry="1.3" fill="#f09a8e" opacity="0.35" />
        <path d="M29.7,32.2 q-0.9,3.4 0.3,4.2 q1,0.4 1.9,-0.2" stroke={SKIN_SHADE} stroke-width="1" fill="none" stroke-linecap="round" />
        {/* the big smile */}
        <path d="M23.4,39.6 C25.4,46.6 34.6,46.6 36.6,39.6 C32.4,40.8 27.6,40.8 23.4,39.6 Z" fill="#b84a52" stroke="#963a42" stroke-width="0.6" />
        <path d="M24.4,40.1 C28,41 32,41 35.6,40 C35,42 32.8,42.8 30,42.8 C27.2,42.8 25,42 24.4,40.1 Z" fill="#fff" />
      </g>
    </g>
  );
}

/**
 * Artyum and Nastia side by side, her head tilted toward his: generic flat cartoons, no photos in
 * the repo. `body` adds his teal tee and backpack straps, her zip jacket and pink lanyard (viewBox 110×80,
 * or 110×62 for the faces alone).
 */
export function CoupleSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'couple-svg ' + cls} viewBox={body ? '0 0 110 80' : '0 0 110 62'} aria-label="Artyum and Nastia">
      <Artyum body={body} />
      <g transform="translate(50 5)">
        <Nastia body={body} />
      </g>
    </svg>
  );
}

/** The hazy overlook from their trip photos: sky, far hills, and a flat valley of fields (viewBox 300×120, stretched). */
export function OverlookSvg({ cls = '' }: { cls?: string }) {
  return (
    <svg class={'overlook-svg ' + cls} viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="overlook-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c9d8e4" />
          <stop offset="1" stop-color="#eceee9" />
        </linearGradient>
      </defs>
      <rect width="300" height="120" fill="url(#overlook-sky)" />
      <path d="M0,40 C10,34 18,30 26,33 C32,31 38,26 46,28 C52,27 58,30 70,33 L70,42 L0,48 Z" fill="#9aaab1" opacity="0.45" />
      <path d="M190,44 C210,36 228,30 246,32 C262,30 280,24 300,26 L300,46 Z" fill="#9aaab1" opacity="0.5" />
      <path d="M0,48 L300,44 L300,120 L0,120 Z" fill="#cbbd96" />
      <path d="M0,52 L300,47 L300,52 L0,58 Z" fill="#a9b07c" opacity="0.7" />
      <path d="M0,62 L120,58 L110,64 L0,70 Z M150,57 L300,54 L300,60 L160,64 Z" fill="#b8a77c" />
      <path d="M0,76 L90,68 L60,80 L0,88 Z M180,66 L300,62 L300,72 L210,78 Z" fill="#9aa66c" opacity="0.8" />
      <path d="M90,68 L180,66 L210,78 L60,80 Z" fill="#d6c7a0" />
      <path d="M0,96 L300,84 L300,120 L0,120 Z" fill="#bca984" />
      <path d="M40,60 L260,52" stroke="#e8dfc8" stroke-width="0.8" opacity="0.8" />
    </svg>
  );
}
