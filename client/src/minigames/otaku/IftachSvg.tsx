const OUT = '#1f1a17';
const SKIN = '#f3cfb6';
const HAIR = '#2e211a';
const BEARD = '#3a2a20';

/**
 * Iftach: short dark-brown hair swept up at the front, a full but trimmed beard and a big
 * easy smile. `body` adds his shoulders in a black tee (the viewBox grows to 60×80).
 */
export function IftachSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'iftach-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Iftach">
      {body && (
        <>
          <path d="M24,52 h12 v8 h-12 Z" fill={SKIN} stroke={OUT} stroke-width="1" />
          <path d="M2,80 C3,66 10,60 22,58 C26,62 34,62 38,58 C50,60 57,66 58,80 Z" fill="#17171a" stroke={OUT} stroke-width="1.2" />
          <path d="M22,58 C26,63 34,63 38,58" stroke="#2c2c31" stroke-width="1.6" fill="none" />
        </>
      )}
      <ellipse cx="9.5" cy="31" rx="3.8" ry="5.5" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="50.5" cy="31" rx="3.8" ry="5.5" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="30" cy="31" rx="21.3" ry="23" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* hair: a short crop, a little higher at the front, swept up and to the right */}
      <path
        d="M9.6,28 C7.5,15 15,5 29,4.5 C43,4 53,12 50.4,28 C49,23 48,20 46,18 C42,16.5 38,15 33,14.5 C27,14 20,15.5 15,18.5 C12.5,20.5 10.8,24 9.6,28 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M17,17 C21,10 30,8 38,10 M24,15 C28,10.5 36,10 43,13.5 M40,15 C44,13 47,14 48.5,17" stroke="#4a372b" stroke-width="1.1" fill="none" stroke-linecap="round" />
      <ellipse cx="25" cy="9" rx="6" ry="2" fill="#fff" opacity="0.18" transform="rotate(-12 25 9)" />
      <path d="M16.5,24.5 q5,-2.6 10,-0.6 M33.5,23.9 q5,-2 10,0.6" stroke={HAIR} stroke-width="2.6" stroke-linecap="round" fill="none" />
      {/* smiling eyes */}
      <ellipse cx="22" cy="29.5" rx="2" ry="1.8" fill={OUT} />
      <ellipse cx="38" cy="29.5" rx="2" ry="1.8" fill={OUT} />
      <circle cx="22.7" cy="28.9" r="0.65" fill="#fff" />
      <circle cx="38.7" cy="28.9" r="0.65" fill="#fff" />
      <path d="M19.3,32 q2.7,1.5 5.4,0 M35.3,32 q2.7,1.5 5.4,0" stroke="#c99079" stroke-width="0.9" fill="none" stroke-linecap="round" />
      <ellipse cx="16.5" cy="35.5" rx="3" ry="1.6" fill="#e8a08a" opacity="0.45" />
      <ellipse cx="43.5" cy="35.5" rx="3" ry="1.6" fill="#e8a08a" opacity="0.45" />
      <path d="M28.4,30.5 q1.6,6 3.8,5.4" stroke="#d29a82" stroke-width="1.4" fill="none" stroke-linecap="round" />
      {/* a full beard, kept short along the jaw */}
      <path
        d="M9.6,33 C10,47 18.5,56.5 30,56.5 C41.5,56.5 50,47 50.4,33 C48.5,39 46,43 42,44 C38,45 35,42 30,42 C25,42 22,45 18,44 C14,43 11.5,39 9.6,33 Z"
        fill={BEARD}
        stroke={OUT}
        stroke-width="0.9"
      />
      <path d="M15,44 q1.5,3.5 1,7 M21,48 q1,3 0,5.5 M39,48 q-1,3 0,5.5 M45,44 q-1.5,3.5 -1,7 M30,50.5 v3.5" stroke="#4d3a2e" stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M22.5,41 C25.5,38.6 28,38.8 30,39.6 C32,38.8 34.5,38.6 37.5,41 C35,41.6 32,41.2 30,40.8 C28,41.2 25,41.6 22.5,41 Z" fill={BEARD} />
      <path d="M24,42.6 q6,5.2 12,0 q-6,1.6 -12,0 Z" fill="#b4574a" stroke="#8e3f35" stroke-width="0.6" />
      <path d="M25.5,43 q4.5,1.4 9,0" stroke="#fff" stroke-width="0.9" fill="none" opacity="0.85" />
    </svg>
  );
}
