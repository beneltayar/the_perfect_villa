const OUT = '#1f1a17';
const SKIN = '#f3d3bd';
const HAIR = '#3a2a20';
const BEARD = '#2e241e';

/**
 * Benel: a short dark crop with a side-swept fringe, round gold wire glasses, a short dark beard
 * and a wide grin. `body` adds his shoulders in a white tee with headphones round his neck (viewBox 60×80).
 */
export function BenelSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'benel-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Benel">
      {body && (
        <>
          <path d="M25,48 h10 v12 h-10 Z" fill={SKIN} stroke={OUT} stroke-width="1" />
          <path d="M3,80 C4,67 11,61 23,59 C26,62.5 34,62.5 37,59 C49,61 56,67 57,80 Z" fill="#f7f7f5" stroke={OUT} stroke-width="1.2" />
          <path d="M23,59 C26,62.5 34,62.5 37,59" stroke="#d6d6d2" stroke-width="1.6" fill="none" />
          {/* headphones round the neck */}
          <path d="M19,59 C22,65.5 38,65.5 41,59" stroke="#1b1b1f" stroke-width="2.4" fill="none" stroke-linecap="round" />
          <ellipse cx="17.5" cy="61.5" rx="5" ry="6.4" fill="#1b1b1f" stroke={OUT} stroke-width="1" transform="rotate(-24 17.5 61.5)" />
          <ellipse cx="42.5" cy="61.5" rx="5" ry="6.4" fill="#1b1b1f" stroke={OUT} stroke-width="1" transform="rotate(24 42.5 61.5)" />
          <ellipse cx="18.2" cy="61" rx="2.8" ry="4" fill="#34343b" transform="rotate(-24 18.2 61)" />
          <ellipse cx="41.8" cy="61" rx="2.8" ry="4" fill="#34343b" transform="rotate(24 41.8 61)" />
        </>
      )}
      <ellipse cx="12.9" cy="31" rx="3.9" ry="6.2" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="47.1" cy="31" rx="3.9" ry="6.2" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <path d="M12.3,28 q1.5,2.5 0.6,5.4 M47.7,28 q-1.5,2.5 -0.6,5.4" stroke="#d49a84" stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M30,8.5 C40.5,8.5 46.3,16.5 46.3,28 C46.3,41 39.5,52 30,52 C20.5,52 13.7,41 13.7,28 C13.7,16.5 19.5,8.5 30,8.5 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* short sides */}
      <path d="M14,21 C13.6,25 13.9,28.5 14.5,31 C15.2,27.5 15.6,23.5 16.6,19.5 Z M46,21 C46.4,25 46.1,28.5 45.5,31 C44.8,27.5 44.4,23.5 43.4,19.5 Z" fill={HAIR} opacity="0.4" />
      {/* the crop, swept across with a fringe falling on the forehead */}
      <path
        d="M14.7,23 C13,12.5 19.5,4.5 30.5,4.2 C41.5,4 47.2,12 45.3,23 C44.5,19 43,16.5 41,15 C37.5,13.2 33,13.4 28.5,14.8 C24.5,16 21.5,18.6 19.5,21.5 C18,21.2 16,21.8 14.7,23 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M25.5,6.2 C32.5,2 42,3.6 45.2,10 C40,7 33,5.8 25.5,6.2 Z" fill={HAIR} stroke={OUT} stroke-width="1" stroke-linejoin="round" />
      <path d="M34,9 C29,10.6 24.5,14 22,19.5" stroke={HAIR} stroke-width="1.8" fill="none" stroke-linecap="round" />
      <path d="M38,7.5 C32,7.5 26,10.5 22.5,15 M42,10.5 C37,9.5 32,10.6 28,13" stroke="#56402f" stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M18.5,23.4 q4.3,-1.8 8.4,-0.4 M33.1,23 q4.3,-1.4 8.4,0.4" stroke={HAIR} stroke-width="2.3" stroke-linecap="round" fill="none" />
      {/* hazel eyes */}
      <ellipse cx="22.4" cy="28.6" rx="2.5" ry="1.7" fill="#fff" />
      <ellipse cx="37.6" cy="28.6" rx="2.5" ry="1.7" fill="#fff" />
      <circle cx="22.7" cy="28.6" r="1.45" fill="#6f8f5a" />
      <circle cx="37.9" cy="28.6" r="1.45" fill="#6f8f5a" />
      <circle cx="22.7" cy="28.6" r="0.7" fill={OUT} />
      <circle cx="37.9" cy="28.6" r="0.7" fill={OUT} />
      <circle cx="23.2" cy="28" r="0.45" fill="#fff" />
      <circle cx="38.4" cy="28" r="0.45" fill="#fff" />
      <path d="M19.8,28.1 q2.6,-2 5.2,0 M35,28.1 q2.6,-2 5.2,0" stroke={OUT} stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M29.4,28.8 q-1.3,5.4 0.2,6.8 q1.4,0.8 2.8,-0.3" stroke="#d39a82" stroke-width="1.3" fill="none" stroke-linecap="round" />
      {/* a short, stubbly beard with a little patch under the lip */}
      <path
        d="M13.9,31.5 C14.8,43.5 21.5,52 30,52 C38.5,52 45.2,43.5 46.1,31.5 C44.4,38 42,42 39,43.6 C35.8,45 33.5,44.4 30,44.4 C26.5,44.4 24.2,45 21,43.6 C18,42 15.6,38 13.9,31.5 Z"
        fill={BEARD}
        opacity="0.62"
      />
      <path d="M13.9,31.5 C14.8,43.5 21.5,52 30,52 C38.5,52 45.2,43.5 46.1,31.5" stroke={OUT} stroke-width="0.6" fill="none" opacity="0.5" />
      <path d="M28.3,45.4 C28.8,47.6 29.4,48.6 30,48.6 C30.6,48.6 31.2,47.6 31.7,45.4 Z" fill={BEARD} opacity="0.75" />
      <path d="M23,38.6 C25.8,36.9 28,37.1 30,37.8 C32,37.1 34.2,36.9 37,38.6 C34.4,39.1 32,38.9 30,38.7 C28,38.9 25.6,39.1 23,38.6 Z" fill={BEARD} opacity="0.8" />
      {/* wide grin */}
      <path d="M22.8,39.4 C25,45.2 35.4,45.2 37.6,39 C33,40.3 27,40.4 22.8,39.4 Z" fill="#7a2e2a" stroke="#5c211e" stroke-width="0.6" />
      <path d="M23.8,39.9 C27.6,40.8 32.6,40.7 36.6,39.6 C36.1,41.6 33.6,42.4 30.2,42.4 C26.7,42.4 24.2,41.7 23.8,39.9 Z" fill="#fff" />
      {/* round gold wire glasses */}
      <g fill="none" stroke="#c8b27a" stroke-width="0.65">
        <circle cx="22.4" cy="28.4" r="5.4" fill="#fff" fill-opacity="0.12" />
        <circle cx="37.6" cy="28.4" r="5.4" fill="#fff" fill-opacity="0.12" />
        <path d="M27.8,27.6 q2.2,-1.6 4.4,0 M17,27.4 L13.9,26.6 M43,27.4 L46.1,26.6" />
      </g>
      <path d="M19,25.6 l2,-1.4 M34.2,25.6 l2,-1.4" stroke="#fff" stroke-width="0.8" stroke-linecap="round" opacity="0.8" />
    </svg>
  );
}
