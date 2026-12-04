const OUT = '#1f1a17';
const SKIN = '#c8936b';
const HAIR = '#141212';
const STUBBLE = '#1a1412';

/**
 * Avramoon: a towering black flat-top that flares out at the top (with a widow's peak and
 * faded sides), big round eyes, thick brows, a long nose and a trimmed stubble beard.
 * The hair needs room, so the viewBox starts above zero. `body` adds a mauve tee.
 */
export function AvramoonSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'avramoon-svg ' + cls} viewBox={body ? '0 -27 60 107' : '0 -27 60 91'} aria-label="Avramoon">
      {body && (
        <>
          <path d="M25.5,48 h9 v13 h-9 Z" fill={SKIN} />
          <path d="M25.5,48 V60 M34.5,48 V60" stroke={OUT} stroke-width="1" />
          <path d="M3,80 C4,67 11,61 23,59 C26,62.5 34,62.5 37,59 C49,61 56,67 57,80 Z" fill="#8a5f7e" stroke={OUT} stroke-width="1.2" />
          <path d="M23,59 C26,62.5 34,62.5 37,59" stroke="#6f4a65" stroke-width="1.6" fill="none" />
        </>
      )}
      <ellipse cx="13.6" cy="31" rx="3.5" ry="5.8" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="46.4" cy="31" rx="3.5" ry="5.8" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <path d="M13,28.2 q1.4,2.4 0.6,5.2 M47,28.2 q-1.4,2.4 -0.6,5.2" stroke="#9a6a4b" stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M30,9.5 C40.5,9.5 46,17 46,28 C46,39 40,50 30,53 C20,50 14,39 14,28 C14,17 19.5,9.5 30,9.5 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* faded sides */}
      <path d="M14.4,19 C14,23 14.2,26.5 14.8,29 C15.4,26 15.8,22.5 16.8,19 Z M45.6,19 C46,23 45.8,26.5 45.2,29 C44.6,26 44.2,22.5 43.2,19 Z" fill={HAIR} opacity="0.45" />
      {/* the famous flat-top: straight up, flaring wider towards the top */}
      <path
        d="M14.5,24 C13.5,16 12,8 9,-2 C7,-10 5,-17 4,-23 L8,-21 L10,-25 L14,-21.5 L17,-25.5 L20.5,-22 L24,-26 L27,-22.5 L30.5,-26.5 L33.5,-22.5 L37,-26 L40,-22 L43.5,-25.5 L46.5,-21.5 L50,-25 L52,-21 L56,-23 C55,-17 53,-10 51,-2 C48,8 46.5,16 45.5,24 C44.5,20 43,17.5 41,16.2 C37,15 34,15.2 31.5,16.4 L30,18.8 L28.5,16.4 C26,15.2 23,15 19,16.2 C17,17.5 15.5,20 14.5,24 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
        stroke-linejoin="round"
      />
      <path
        d="M20,14 L14,-18 M25,13 L22,-21 M30,14 L30.5,-23 M35,13 L38,-21 M40,14 L46,-18 M17,8 L9.5,-15 M43,8 L50.5,-15 M22.5,2 L18.5,-12 M37.5,2 L41.5,-12"
        stroke="#6b6b70"
        stroke-width="0.7"
        opacity="0.7"
        stroke-linecap="round"
      />
      <path d="M18.4,23.8 q4.4,-1.8 8.8,-0.3 M32.8,23.5 q4.4,-1.5 8.8,0.3" stroke={HAIR} stroke-width="2.5" stroke-linecap="round" fill="none" />
      {/* big, round, wide-awake eyes */}
      <ellipse cx="22.6" cy="29" rx="3" ry="2.4" fill="#fff" />
      <ellipse cx="37.4" cy="29" rx="3" ry="2.4" fill="#fff" />
      <circle cx="22.8" cy="29.1" r="1.9" fill="#1b120e" />
      <circle cx="37.6" cy="29.1" r="1.9" fill="#1b120e" />
      <circle cx="23.5" cy="28.3" r="0.6" fill="#fff" />
      <circle cx="38.3" cy="28.3" r="0.6" fill="#fff" />
      <path d="M19.5,28.4 q3.1,-2.9 6.2,0 M34.3,28.4 q3.1,-2.9 6.2,0" stroke={OUT} stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M29,28.4 q-1.6,7 0.2,8.4 q1.6,0.8 3.2,-0.3" stroke="#9a6a4b" stroke-width="1.3" fill="none" stroke-linecap="round" />
      {/* trimmed stubble along the jaw, a mustache and a little chin patch */}
      <path
        d="M14,30 C14.6,40 20.5,50 30,53 C39.5,50 45.4,40 46,30 C45,35 43,39.5 39.5,42.5 C36.5,45 33.5,45.6 30,45.6 C26.5,45.6 23.5,45 20.5,42.5 C17,39.5 15,35 14,30 Z"
        fill={STUBBLE}
        opacity="0.5"
      />
      <path d="M24,40 C26.5,38.6 28.5,38.8 30,39.4 C31.5,38.8 33.5,38.6 36,40 C33.6,40.5 31.6,40.4 30,40.2 C28.4,40.4 26.4,40.5 24,40 Z" fill={STUBBLE} opacity="0.8" />
      <path d="M27.8,45.6 C28.2,48.6 29.2,50 30,50 C30.8,50 31.8,48.6 32.2,45.6 Z" fill={STUBBLE} opacity="0.55" />
      <path d="M25.8,42 C28,43.6 32,43.6 34.4,41.6" stroke="#7d3f37" stroke-width="1.4" fill="none" stroke-linecap="round" />
      <path d="M27,43.6 q3,1.2 6,0" stroke="#a9675a" stroke-width="0.9" fill="none" stroke-linecap="round" />
    </svg>
  );
}
