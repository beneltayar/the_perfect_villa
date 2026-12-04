const OUT = '#1f1a17';
const SKIN = '#efc5a6';
const HAIR = '#3a2a20';

/**
 * Ido: short dark-brown hair with a little quiff, dark sunglasses, a big grin and light stubble,
 * with DJ headphones on. `body` adds his shoulders in a pale-yellow tee (viewBox 60×80).
 */
export function IdoSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'ido-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Ido">
      {body && (
        <>
          <path d="M25,48 h10 v13 h-10 Z" fill={SKIN} />
          <path d="M25,48 V60 M35,48 V60" stroke={OUT} stroke-width="1" />
          <path d="M3,80 C4,67 11,61 23,59 C26,62.5 34,62.5 37,59 C49,61 56,67 57,80 Z" fill="#f3e38a" stroke={OUT} stroke-width="1.2" />
          <path d="M23,59 C26,62.5 34,62.5 37,59" stroke="#d9c66a" stroke-width="1.6" fill="none" />
          {/* the little graphic on his tee */}
          <path d="M27,70 l3,-4 l3,4 l-3,4 Z" fill="#c2410c" opacity="0.85" />
          <path d="M26,67 q4,-2 8,0" stroke="#7c2d12" stroke-width="0.8" fill="none" />
        </>
      )}
      <ellipse cx="12.9" cy="31" rx="3.6" ry="5.8" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="47.1" cy="31" rx="3.6" ry="5.8" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <path d="M30,8.5 C40.5,8.5 46.3,16.5 46.3,28 C46.3,41 39.5,52 30,52 C20.5,52 13.7,41 13.7,28 C13.7,16.5 19.5,8.5 30,8.5 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* short sides */}
      <path d="M14,21 C13.6,25 13.9,28.5 14.5,31 C15.2,27.5 15.6,23.5 16.6,19.5 Z M46,21 C46.4,25 46.1,28.5 45.5,31 C44.8,27.5 44.4,23.5 43.4,19.5 Z" fill={HAIR} opacity="0.4" />
      {/* a short crop with a little quiff at the front */}
      <path
        d="M14.7,23 C13,12.5 19.5,5 30.5,4.6 C41.5,4.3 47.2,12 45.3,23 C44.5,19 43,16.5 41,15.2 C37,13.6 33,13.4 29,14 C25,14.6 21.5,16.2 19,18.6 C17,20 15.6,21.4 14.7,23 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M22,6.6 C26,2.6 34,2.4 38.5,5.6 C34,4.8 28,5.2 22,6.6 Z" fill={HAIR} stroke={OUT} stroke-width="1" stroke-linejoin="round" />
      <path d="M24,9 C28,7 34,7 39,9.4 M21,12.6 C25,10.6 31,10.2 36,11.6" stroke="#56402f" stroke-width="1" fill="none" stroke-linecap="round" />
      {/* light stubble */}
      <path
        d="M14.2,31 C14.8,43 21.5,52 30,52 C38.5,52 45.2,43 45.8,31 C44.4,37.5 42,41.5 39,43.2 C35.8,44.8 33.5,44.2 30,44.2 C26.5,44.2 24.2,44.8 21,43.2 C18,41.5 15.6,37.5 14.2,31 Z"
        fill="#5b463a"
        opacity="0.22"
      />
      <path d="M23.6,38.8 C26.2,37.4 28.2,37.6 30,38.2 C31.8,37.6 33.8,37.4 36.4,38.8 C34,39.3 32,39.1 30,39 C28,39.1 26,39.3 23.6,38.8 Z" fill="#5b463a" opacity="0.35" />
      {/* the big grin */}
      <path d="M22.6,39.6 C24.8,46.4 35.2,46.4 37.4,39.4 C33,40.7 27,40.7 22.6,39.6 Z" fill="#7a2e2a" stroke="#5c211e" stroke-width="0.6" />
      <path d="M23.6,40.1 C27.4,41.1 32.6,41.1 36.4,40 C35.9,42.1 33.4,43 30,43 C26.6,43 24.1,42.1 23.6,40.1 Z" fill="#fff" />
      <path d="M29.5,29.5 q-1.2,4.8 0.2,6 q1.3,0.7 2.6,-0.2" stroke="#cf9479" stroke-width="1.2" fill="none" stroke-linecap="round" />
      <ellipse cx="19" cy="35.6" rx="2.3" ry="1.2" fill="#ec9d88" opacity="0.3" />
      <ellipse cx="41" cy="35.6" rx="2.3" ry="1.2" fill="#ec9d88" opacity="0.3" />
      <path d="M18.4,22.8 q4.2,-1.6 8.2,-0.2 M33.4,22.6 q4.2,-1.4 8.2,0.2" stroke={HAIR} stroke-width="2" stroke-linecap="round" fill="none" />
      {/* dark sunglasses */}
      <path d="M16.6,25.6 H28 C28,30.6 26.2,32.6 22.3,32.6 C18.4,32.6 16.6,30.4 16.6,25.6 Z" fill="#1b1d22" stroke={OUT} stroke-width="0.9" />
      <path d="M32,25.6 H43.4 C43.4,30.4 41.6,32.6 37.7,32.6 C33.8,32.6 32,30.6 32,25.6 Z" fill="#1b1d22" stroke={OUT} stroke-width="0.9" />
      <path d="M28,26.4 q2,-1.2 4,0 M16.6,25.9 L13.6,25.4 M43.4,25.9 L46.4,25.4" stroke={OUT} stroke-width="1.1" fill="none" stroke-linecap="round" />
      <path d="M19,27.2 l3,-0.2 M34.4,27.2 l3,-0.2" stroke="#9ca3af" stroke-width="0.9" stroke-linecap="round" opacity="0.8" />
      {/* DJ headphones */}
      <path d="M11.2,27 C8.6,-3.4 51.4,-3.4 48.8,27" stroke="#1b1b1f" stroke-width="2.6" fill="none" stroke-linecap="round" />
      <path d="M12.6,26 C10.6,-1.4 49.4,-1.4 47.4,26" stroke="#e879f9" stroke-width="0.8" fill="none" opacity="0.8" />
      <rect x="7.6" y="25" width="7.4" height="11" rx="3" fill="#1b1b1f" stroke={OUT} stroke-width="1" />
      <rect x="45" y="25" width="7.4" height="11" rx="3" fill="#1b1b1f" stroke={OUT} stroke-width="1" />
      <rect x="9" y="27" width="2" height="7" rx="1" fill="#e879f9" />
      <rect x="49" y="27" width="2" height="7" rx="1" fill="#e879f9" />
    </svg>
  );
}
