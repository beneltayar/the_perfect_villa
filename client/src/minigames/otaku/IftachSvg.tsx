const OUT = '#1f1a17';
const SKIN = '#f1d0bb';
const HAIR = '#2b1f18';
const BEARD = '#45322a';
const LIPS = '#c7766c';
const SILVER = '#c9cdd3';

/** A curved banana for his shirt. */
const Banana = ({ x, y, r = 0 }: { x: number; y: number; r?: number }) => (
  <path
    d="M0,0 q4,3 8,0 q-0.6,2.6 -4,2.8 q-3.4,0 -4,-2.8 Z"
    transform={`translate(${x} ${y}) rotate(${r})`}
    fill="#f2c94c"
    stroke="#9a7a1c"
    stroke-width="0.5"
  />
);

/**
 * Iftach: a big friendly round face, dark hair thinning at the temples, a short beard along the
 * jaw and his silver wraparound shades. `body` adds his banana-print shirt (viewBox 60×80).
 */
export function IftachSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'iftach-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Iftach">
      {body && (
        <>
          <path d="M23,52 h14 v9 h-14 Z" fill={SKIN} stroke={OUT} stroke-width="1" />
          <path d="M1,80 C2,67 9,60.5 21,58.5 L30,70 L39,58.5 C51,60.5 58,67 59,80 Z" fill="#f6eed6" stroke={OUT} stroke-width="1.2" />
          <path d="M21,58.5 L30,70 L39,58.5 L37,57 L30,64 L23,57 Z" fill={SKIN} stroke={OUT} stroke-width="0.8" />
          <path d="M21,58.5 L18,64 L26,66 M39,58.5 L42,64 L34,66" fill="none" stroke={OUT} stroke-width="0.9" stroke-linejoin="round" />
          <Banana x={8} y={68} r={-20} />
          <Banana x={44} y={66} r={15} />
          <Banana x={18} y={75} r={10} />
          <Banana x={38} y={75} r={-12} />
          <rect x="49" y="73" width="6" height="2" rx="1" fill="#5fb3a1" stroke={OUT} stroke-width="0.4" transform="rotate(-30 52 74)" />
        </>
      )}
      <ellipse cx="9.3" cy="33" rx="3.6" ry="5.4" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="50.7" cy="33" rx="3.6" ry="5.4" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="30" cy="32" rx="21" ry="23.2" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      
      {/* hair: full at the sides, receding at the temples, a few strands still holding the front */}
      <path
        d="M9.6,31 C8,17 16,7.5 30,7 C44,7.5 52,17 50.4,31 C49.6,26 48.4,22 46.4,19.5 C44.6,18 42.6,17 41.4,14 C39.6,11.4 36,11.6 33.6,13.6 C32,15.6 28.6,15.8 26.6,13.6 C24.2,11.6 20.6,11.4 18.6,14 C17.4,17 15.4,18 13.6,19.5 C11.8,22.6 10.4,26 9.6,31 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M30.6,15 C29.6,16.4 28,17 26.6,17 M31.4,15 C32.2,16.2 33.4,16.8 34.6,16.8" stroke={HAIR} stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M14,17 C16,12.5 20,10 24,9.2 M37,9.4 C42,10.6 45.4,13.4 47,17" stroke="#4a3a2e" stroke-width="0.7" fill="none" stroke-linecap="round" />
      {/* a short beard along the jaw, fuller on the chin */}
      <path
        d="M9.8,34 C10.4,48 18.6,57.8 30,57.8 C41.4,57.8 49.6,48 50.2,34 C49.4,39.5 47.8,43.4 44.6,46 C41.6,48.4 37.6,49 34.6,49.2 C33,49.6 31.4,51 30,51 C28.6,51 27,49.6 25.4,49.2 C22.4,49 18.4,48.4 15.4,46 C12.2,43.4 10.6,39.5 9.8,34 Z"
        fill={BEARD}
        stroke={OUT}
        stroke-width="0.8"
      />
      <path d="M16,48 q1,2.6 0.6,4.6 M44,48 q-1,2.6 -0.6,4.6 M30,53.4 v2.4" stroke="#5b463b" stroke-width="0.7" fill="none" stroke-linecap="round" />
      <path d="M22.6,44.4 C25.6,42 28.4,42.4 30,43.4 C31.6,42.4 34.4,42 37.4,44.4 C34.6,44.2 32,44.6 30,44.4 C28,44.6 25.4,44.2 22.6,44.4 Z" fill={BEARD} />
      {/* lips: full, with an easy closed smile */}
      <path d="M24.6,45.6 C27,44.4 33,44.4 35.4,45.6 C33.6,49.4 26.4,49.4 24.6,45.6 Z" fill={LIPS} stroke="#9a4f47" stroke-width="0.6" />
      <path d="M24.6,45.6 C27.6,46.8 32.4,46.8 35.4,45.6" stroke="#9a4f47" stroke-width="0.7" fill="none" />
      <path d="M27.4,47.8 q2.6,0.8 5.2,0" stroke="#fff" stroke-width="0.6" fill="none" opacity="0.5" />
      <ellipse cx="15.5" cy="38.5" rx="3" ry="1.5" fill="#e79c86" opacity="0.4" />
      <ellipse cx="44.5" cy="38.5" rx="3" ry="1.5" fill="#e79c86" opacity="0.4" />
      {/* nose: a soft round tip */}
      <path d="M28.2,35 C27.6,38 27,40.2 28.4,41 C29.6,41.7 30.4,41.7 31.6,41 C33,40.2 32.4,38 31.8,35" fill="#ebbfa8" stroke="#c98f78" stroke-width="0.9" stroke-linecap="round" />
      {/* silver wraparound shades */}
      <path d="M8,28.5 L13,28 M52,28.5 L47,28" stroke={SILVER} stroke-width="2" stroke-linecap="round" />
      <path
        d="M11.5,27.6 C17,25.4 24,25.6 29,27.4 L30,28.2 L31,27.4 C36,25.6 43,25.4 48.5,27.6 C48.6,31 46.6,34.4 42,35 C37.4,35.6 33.4,33.6 31.4,30.8 L30,30.2 L28.6,30.8 C26.6,33.6 22.6,35.6 18,35 C13.4,34.4 11.4,31 11.5,27.6 Z"
        fill={SILVER}
        stroke={OUT}
        stroke-width="1"
        stroke-linejoin="round"
      />
      <path d="M13.6,28.6 C18,27.2 23.6,27.4 27.6,29 C26.4,31.8 23,33.6 18.4,33.2 C15.4,32.9 13.6,31 13.6,28.6 Z" fill="#1c1f27" />
      <path d="M46.4,28.6 C42,27.2 36.4,27.4 32.4,29 C33.6,31.8 37,33.6 41.6,33.2 C44.6,32.9 46.4,31 46.4,28.6 Z" fill="#1c1f27" />
      <path d="M16,30.8 L19.5,28.2 M18.5,32.2 L23,28.6 M35.5,30.4 L39,28 M38,32.4 L42.6,28.4" stroke="#fff" stroke-width="0.9" opacity="0.35" stroke-linecap="round" />
      <path d="M13,27.4 C18,25.8 24,26 28.4,27.6 M31.6,27.6 C36,26 42,25.8 47,27.4" stroke="#f4f6f8" stroke-width="0.7" fill="none" opacity="0.9" />
    </svg>
  );
}
