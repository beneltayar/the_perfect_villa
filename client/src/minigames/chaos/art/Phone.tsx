const PEN = '#1828a0';
const PAPER = '#fbf8ee';

/**
 * Idan's thumb, in the same blue pen as the rest of him: it comes in from outside the phone and
 * hammers the Send button. No ids or defs.
 */
export function Thumb() {
  return (
    <svg class="chs-thumb-art" viewBox="0 0 80 96" aria-hidden="true">
      {/* the hand it belongs to, off the edge */}
      <path d="M44,96 C40,82 46,70 54,62 L80,58 L80,96 Z" fill={PAPER} stroke={PEN} stroke-width="3" stroke-linejoin="round" />
      {/* the thumb */}
      <path
        d="M52,74 C40,60 26,44 16,30 C9,20 8,9 15,5 C22,1 31,6 37,15 C46,29 58,44 70,56 C74,62 62,78 52,74 Z"
        fill={PAPER}
        stroke={PEN}
        stroke-width="3.2"
        stroke-linejoin="round"
      />
      {/* the nail, the knuckle, a hair or two */}
      <path d="M14,9 C19,5 26,9 30,16 C27,22 20,24 15,21 C11,17 11,12 14,9 Z" fill="#ffffff" stroke={PEN} stroke-width="2" stroke-linejoin="round" />
      <path d="M36,36 q5,-1 8,-6 M40,41 q5,-1 8,-6" fill="none" stroke={PEN} stroke-width="1.8" stroke-linecap="round" />
      <path d="M56,60 l3,-5 M61,64 l3,-5 M51,56 l2,-4" fill="none" stroke={PEN} stroke-width="1.5" stroke-linecap="round" />
    </svg>
  );
}

/** The paper plane on the Send button. */
export function Plane() {
  return (
    <svg class="chs-plane" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3,11 L21,3 L15,21 L11,13.5 Z" fill="#ffffff" stroke="#1f2937" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M11,13.5 L21,3" fill="none" stroke="#1f2937" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  );
}

/** The top of the juice in the Send button: a wave twice as wide as the button, sliding sideways. */
export function Wave() {
  return (
    <svg class="chs-wave" viewBox="0 0 96 8" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,8 V4 Q6,0 12,4 T24,4 T36,4 T48,4 T60,4 T72,4 T84,4 T96,4 V8 Z" fill="currentColor" />
    </svg>
  );
}

/** The front of the blood in the pressure gauge: the same wave stood on its end, twice as tall as the tube, sliding upwards. */
export function Surge() {
  return (
    <svg class="chs-surge" viewBox="0 0 8 96" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,0 H4 Q8,6 4,12 T4,24 T4,36 T4,48 T4,60 T4,72 T4,84 T4,96 H0 Z" fill="currentColor" />
    </svg>
  );
}

/** The fire on a full Send button: three tongues, each flickering on its own (CSS). */
export function Flames() {
  return (
    <svg class="chs-flames" viewBox="0 0 60 60" aria-hidden="true">
      <path class="chs-flame f1" d="M30,58 C10,58 6,40 16,28 C18,36 22,36 23,30 C24,18 30,10 36,2 C36,14 44,20 48,30 C54,44 48,58 30,58 Z" fill="#f97316" stroke="#7c2d12" stroke-width="2" stroke-linejoin="round" />
      <path class="chs-flame f2" d="M30,58 C16,58 14,44 21,36 C22,41 26,41 27,36 C28,28 32,22 35,17 C36,26 42,31 43,39 C45,50 40,58 30,58 Z" fill="#fbbf24" />
      <path class="chs-flame f3" d="M30,58 C22,58 21,49 25,44 C26,47 29,47 29,43 C30,39 32,36 33,33 C34,39 38,42 38,47 C38,54 35,58 30,58 Z" fill="#fef9c3" />
    </svg>
  );
}
