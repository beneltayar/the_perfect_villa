const OUT = '#1f1a17';
const SKIN = '#f7dccd';
const HAIR = '#2a1c18';
const GOLD = '#d4a017';

/**
 * Daniella: near-black hair swept up into a high bun with a few loose strands, defined dark
 * brows, warm brown eyes, rosy cheeks and a soft closed smile. `body` adds her shoulders
 * in a dark blazer over a white blouse, with a small gold pin (viewBox 60×80).
 */
export function DaniellaSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'daniella-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Daniella">
      {/* the high bun */}
      <circle cx="30.5" cy="7.2" r="6.2" fill={HAIR} stroke={OUT} stroke-width="1" />
      <path d="M26.6,6.4 C27.6,3.4 32.6,3 34.4,5.8 C35.6,7.8 34,10.2 31.4,9.8" stroke="#4a332b" stroke-width="0.9" fill="none" stroke-linecap="round" />
      {body && (
        <>
          <path d="M25.5,46 h9 v11 h-9 Z" fill={SKIN} />
          <path d="M25.5,46 V56 M34.5,46 V56" stroke={OUT} stroke-width="1" />
          {/* white blouse */}
          <path d="M4,80 C5,65 12,58.5 23.5,56.5 L30,64 L36.5,56.5 C48,58.5 55,65 56,80 Z" fill="#f8f8f6" stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
          {/* dark blazer with lapels */}
          <path d="M4.2,80 C5,65 12,58.6 22.5,56.8 L27,66 L24,80 Z M55.8,80 C55,65 48,58.6 37.5,56.8 L33,66 L36,80 Z" fill="#232a3d" stroke={OUT} stroke-width="1" stroke-linejoin="round" />
          <path d="M22.5,56.8 L20.6,63 L27,66 M37.5,56.8 L39.4,63 L33,66" stroke="#3b4560" stroke-width="0.9" fill="none" stroke-linejoin="round" />
          <circle cx="41" cy="67.5" r="1.1" fill={GOLD} stroke="#9a7410" stroke-width="0.5" />
        </>
      )}
      <ellipse cx="14.2" cy="31" rx="2.9" ry="4.8" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <ellipse cx="45.8" cy="31" rx="2.9" ry="4.8" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <path d="M30,9.5 C40,9.5 45.6,17 45.6,28 C45.6,40 38.5,50.5 30,50.5 C21.5,50.5 14.4,40 14.4,28 C14.4,17 20,9.5 30,9.5 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* hair swept up to the bun */}
      <path
        d="M14.7,27 C12.6,14 19.6,6.2 30,6.1 C40.4,6 47.4,14 45.3,27 C44.6,21 43,17 40.4,14.8 C37.2,12.8 33.6,12.4 30,12.4 C26.4,12.4 22.8,12.8 19.6,14.8 C17,17 15.4,21 14.7,27 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M19.5,15 C21.5,11 25,8.6 28.6,7.6 M30.4,12.4 C30.8,10 31.6,8.4 32.6,7.4 M40.6,15 C38.8,11 35.6,8.6 32.4,7.8" stroke="#4a332b" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="0.75" />
      {/* a few loose strands */}
      <path d="M15.6,24 C14,29 16,33 14.6,38 C13.8,41 14.6,43 15.8,44" stroke={HAIR} stroke-width="0.9" fill="none" stroke-linecap="round" />
      <path d="M44.4,24 C45.8,28.5 44.2,32 45.4,36" stroke={HAIR} stroke-width="0.8" fill="none" stroke-linecap="round" />
      <path d="M19.8,24.2 q3.8,-2.6 7.8,-0.9 M32.4,23.3 q3.8,-1.7 7.8,0.9" stroke="#24160f" stroke-width="1.6" stroke-linecap="round" fill="none" />
      {/* warm brown eyes with lashes */}
      <ellipse cx="23.3" cy="29" rx="2.5" ry="1.7" fill="#fff" />
      <ellipse cx="36.7" cy="29" rx="2.5" ry="1.7" fill="#fff" />
      <circle cx="23.5" cy="29.1" r="1.45" fill="#5a3a26" />
      <circle cx="36.9" cy="29.1" r="1.45" fill="#5a3a26" />
      <circle cx="23.5" cy="29.1" r="0.65" fill={OUT} />
      <circle cx="36.9" cy="29.1" r="0.65" fill={OUT} />
      <circle cx="24" cy="28.5" r="0.45" fill="#fff" />
      <circle cx="37.4" cy="28.5" r="0.45" fill="#fff" />
      <path d="M20,28 l0.9,0.7 q2.4,-2.3 4.9,0 M40,28 l-0.9,0.7 q-2.4,-2.3 -4.9,0" stroke={OUT} stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="19.4" cy="35" rx="2.8" ry="1.6" fill="#f08f86" opacity="0.38" />
      <ellipse cx="40.6" cy="35" rx="2.8" ry="1.6" fill="#f08f86" opacity="0.38" />
      <path d="M29.7,29.6 q-1,4.4 0.2,5.6 q1.2,0.6 2.3,-0.2" stroke="#dca08c" stroke-width="1.1" fill="none" stroke-linecap="round" />
      {/* soft closed smile */}
      <path d="M25.4,40.2 C27.6,42.6 32.6,42.6 34.8,40" stroke="#b4555c" stroke-width="1.5" fill="none" stroke-linecap="round" />
      <path d="M27.4,42.6 q2.6,1 5.2,0" stroke="#e7a6a2" stroke-width="1" fill="none" stroke-linecap="round" />
    </svg>
  );
}
