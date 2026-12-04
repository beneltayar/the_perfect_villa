const OUT = '#1f1a17';
const SKIN = '#f6d6c2';
const BROW = '#6a4a30';
const GOLD = '#d4a017';

/**
 * Irit: long light-brown hair with sun-blonde ends, parted a little off centre and tucked behind
 * one ear, green eyes, freckles, gold hoops and a warm smile. `body` adds a black top under a
 * cream jacket and a fine gold necklace (viewBox 60×80).
 */
export function IritSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  const hair = 'url(#irit-hair)';
  return (
    <svg class={'irit-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Irit">
      <defs>
        <linearGradient id="irit-hair" x1="0" y1="0" x2="0" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0.25" stop-color="#6b4a2e" />
          <stop offset="0.6" stop-color="#9a7046" />
          <stop offset="0.95" stop-color="#d6ae72" />
        </linearGradient>
      </defs>
      {/* hair behind the head and shoulders */}
      <path d="M13,26 C10.5,10 20,3.5 30,3.5 C40.5,3.5 50,10 47.5,26 C49.5,40 51.5,56 53.5,74 C48,78 42,77 38,72 L22,72 C18,77 12,78 6.5,74 C8.5,56 10.5,40 13,26 Z" fill={hair} stroke={OUT} stroke-width="1" />
      {body && (
        <>
          <path d="M26,46 h8 v15 h-8 Z" fill={SKIN} />
          <path d="M26,46 V60 M34,46 V60" stroke={OUT} stroke-width="1" />
          <path d="M5,80 C6,68 13,62 24,60 C27,62.5 33,62.5 36,60 C47,62 54,68 55,80 Z" fill="#1d1b21" stroke={OUT} stroke-width="1.2" />
          <path d="M5.2,80 C6,68 13,62.2 22.5,60.4 L26.5,67 L23,80 Z M54.8,80 C54,68 47,62.2 37.5,60.4 L33.5,67 L37,80 Z" fill="#efe6d2" stroke={OUT} stroke-width="1" />
          <path d="M22.5,60.4 L20,66 L26.5,67 M37.5,60.4 L40,66 L33.5,67" stroke="#cfc3a8" stroke-width="0.9" fill="none" />
          <path d="M25.6,57.5 C27,61.6 33,61.6 34.4,57.5" stroke={GOLD} stroke-width="0.6" fill="none" />
        </>
      )}
      {/* her left ear, with the hair tucked behind it */}
      <ellipse cx="46.1" cy="31" rx="2.7" ry="4.6" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <path d="M30,9.5 C40,9.5 45.6,17 45.6,28 C45.6,40 38.5,50.5 30,50.5 C21.5,50.5 14.4,40 14.4,28 C14.4,17 20,9.5 30,9.5 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      <circle cx="46.6" cy="37.6" r="2.1" fill="none" stroke={GOLD} stroke-width="1.3" />
      {/* the crown, parted a little to one side */}
      <path d="M14.6,25 C13,11 20.5,4.4 30,4.2 C40,4 47.4,10.5 45.8,24 C44.5,16.5 39,11.5 30.5,10.8 C24,10.3 18,14.5 14.6,25 Z" fill={hair} stroke={OUT} stroke-width="1" />
      {/* a curtain falling over one cheek and down the front */}
      <path d="M27.5,6.5 C20,7.5 15.2,13 14.4,22 C13.6,32 14,44 11.4,58 C9.6,66 8.2,72 7,77 C11.5,75 13.8,70.5 15.2,64 C16.8,54 16.4,42 17,32 C17.8,22 21.2,14.5 27.5,9.6 Z" fill={hair} stroke={OUT} stroke-width="1" />
      {/* and a lock from behind the ear over the other shoulder */}
      <path d="M45.6,33 C47,42 47,52 49,62 C50,68 51.5,73 53.5,77 C49.5,76.5 46.8,72.5 45.6,66 C44.2,58 44.2,48 43.8,40 Z" fill={hair} stroke={OUT} stroke-width="1" />
      <path d="M27.5,6.6 C33,6 40,8.6 44,14" stroke="#4e341f" stroke-width="0.9" fill="none" stroke-linecap="round" />
      <path d="M16.5,30 C15.6,42 14.4,54 11,68 M19,18 C17.6,22 17,26 16.8,30 M47,48 C47.6,58 49,66 51,72" stroke="#e3c48e" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.8" />
      <path d="M19.6,24.3 q3.8,-2 7.6,-0.6 M33.4,23.7 q3.8,-1.4 7.6,0.6" stroke={BROW} stroke-width="1.5" stroke-linecap="round" fill="none" />
      {/* green eyes with lashes */}
      <ellipse cx="23.2" cy="29" rx="2.5" ry="1.7" fill="#fff" />
      <ellipse cx="37" cy="29" rx="2.5" ry="1.7" fill="#fff" />
      <circle cx="23.4" cy="29" r="1.45" fill="#7d9a6a" />
      <circle cx="37.2" cy="29" r="1.45" fill="#7d9a6a" />
      <circle cx="23.4" cy="29" r="0.7" fill={OUT} />
      <circle cx="37.2" cy="29" r="0.7" fill={OUT} />
      <circle cx="23.9" cy="28.4" r="0.45" fill="#fff" />
      <circle cx="37.7" cy="28.4" r="0.45" fill="#fff" />
      <path d="M19.6,27.7 l0.9,0.8 q2.7,-2.3 5.5,0 M40.6,27.7 l-0.9,0.8 q-2.7,-2.3 -5.5,0" stroke={OUT} stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="19.8" cy="35" rx="2.4" ry="1.3" fill="#f0a08e" opacity="0.32" />
      <ellipse cx="40.2" cy="35" rx="2.4" ry="1.3" fill="#f0a08e" opacity="0.32" />
      {/* freckles */}
      <g fill="#c98a6a" opacity="0.6">
        <circle cx="26.5" cy="33" r="0.35" />
        <circle cx="25" cy="34.2" r="0.3" />
        <circle cx="27.4" cy="34.6" r="0.3" />
        <circle cx="33.5" cy="33" r="0.35" />
        <circle cx="35" cy="34.2" r="0.3" />
        <circle cx="32.6" cy="34.6" r="0.3" />
        <circle cx="30" cy="32.2" r="0.3" />
      </g>
      <path d="M29.6,29.5 q-1,4.6 0.2,5.8 q1.2,0.6 2.4,-0.2" stroke="#dba088" stroke-width="1.1" fill="none" stroke-linecap="round" />
      {/* smile */}
      <path d="M24.4,39.4 C26.2,44.6 34,44.6 35.8,39.2 C32,40.2 28,40.2 24.4,39.4 Z" fill="#c4555b" stroke="#a3434a" stroke-width="0.6" />
      <path d="M25.3,39.9 C28.4,40.6 31.8,40.6 34.9,39.8 C34.4,41.4 32.4,42 30.1,42 C27.8,42 25.8,41.4 25.3,39.9 Z" fill="#fff" />
    </svg>
  );
}
