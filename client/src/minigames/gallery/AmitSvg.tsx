const OUT = '#1f1a17';
const SKIN = '#f6d9c8';
const HAIR = '#3b2620';

/**
 * Amit: dark hair pulled back into a bun with a loose wisp, dark arched brows, warm brown eyes
 * and a huge smile (plus a dab of paint on one cheek). `body` adds her shoulders in a maroon
 * top with a laced neckline (viewBox 60×80).
 */
export function AmitSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'amit-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Amit">
      {/* the bun, behind her head */}
      <circle cx="45.5" cy="9.5" r="6.2" fill={HAIR} stroke={OUT} stroke-width="1" />
      <path d="M42,8 C43.5,5.5 47.5,5.6 48.8,8.4 C49.6,10.6 47.6,12.6 45.4,11.6" stroke="#5a3a2e" stroke-width="0.9" fill="none" stroke-linecap="round" />
      {body && (
        <>
          <path d="M25.5,46 L34.5,46 L34.5,57 L36,57 L30,65.5 L24,57 L25.5,57 Z" fill={SKIN} />
          <path d="M25.5,46 V57 M34.5,46 V57" stroke={OUT} stroke-width="1" />
          <path d="M4,80 C5,66 12,59 24,57 L30,65.5 L36,57 C48,59 55,66 56,80 Z" fill="#8b1e2f" stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
          <path d="M27.8,59.4 L32.2,62.6 M32.2,59.4 L27.8,62.6" stroke="#5c1220" stroke-width="0.8" stroke-linecap="round" />
          <path d="M12.5,60.5 C15.5,63.5 17.5,68 18.2,75 M47.5,60.5 C44.5,63.5 42.5,68 41.8,75" stroke="#a3283b" stroke-width="1" fill="none" opacity="0.7" />
        </>
      )}
      <ellipse cx="13.9" cy="31" rx="3.1" ry="5.2" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <ellipse cx="46.1" cy="31" rx="3.1" ry="5.2" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <path d="M13.3,28.4 q1.3,2.4 0.5,5 M46.7,28.4 q-1.3,2.4 -0.5,5" stroke="#d9a08c" stroke-width="0.9" fill="none" stroke-linecap="round" />
      <path d="M30,9.5 C40,9.5 45.6,17 45.6,28 C45.6,40 38.5,50.5 30,50.5 C21.5,50.5 14.4,40 14.4,28 C14.4,17 20,9.5 30,9.5 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* hair pulled back smoothly */}
      <path
        d="M14.6,27 C12.5,12 20,4.5 30,4.4 C40,4.3 47.5,12 45.4,27 C44.8,21 43.4,17 40.5,14.5 C37,12.2 33.5,11.6 30,11.6 C26.5,11.6 23,12.2 19.5,14.5 C16.6,17 15.2,21 14.6,27 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M21,14 C22,10 25.5,7 29,6 M30,11.6 C30.6,8.4 32.4,6.4 35,5.6 M38.6,13.4 C39.6,10.4 41.4,8.6 43.6,8" stroke="#5a3a2e" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="0.7" />
      {/* a loose wisp by her ear */}
      <path d="M15.4,27 C13.6,32 15.8,36 13.8,40.5 C12.6,43.2 13.8,45.6 15.4,46.4" stroke={HAIR} stroke-width="0.9" fill="none" stroke-linecap="round" />
      <path d="M19.6,24 q3.8,-2.6 7.8,-0.8 M32.6,23.2 q3.8,-1.8 7.8,0.8" stroke="#2e1d17" stroke-width="1.45" stroke-linecap="round" fill="none" />
      {/* warm brown, smiling eyes */}
      <ellipse cx="23.2" cy="28.8" rx="2.4" ry="1.5" fill="#fff" />
      <ellipse cx="36.8" cy="28.8" rx="2.4" ry="1.5" fill="#fff" />
      <circle cx="23.4" cy="28.8" r="1.35" fill="#4a2e20" />
      <circle cx="37" cy="28.8" r="1.35" fill="#4a2e20" />
      <circle cx="23.9" cy="28.3" r="0.45" fill="#fff" />
      <circle cx="37.5" cy="28.3" r="0.45" fill="#fff" />
      <path d="M20.1,28 l0.8,0.6 q2.5,-2.2 5,0 M39.9,28 l-0.8,0.6 q-2.5,-2.2 -5,0" stroke={OUT} stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="19.6" cy="34.6" rx="2.5" ry="1.4" fill="#f09a8e" opacity="0.35" />
      <ellipse cx="40.4" cy="34.6" rx="2.5" ry="1.4" fill="#f09a8e" opacity="0.35" />
      {/* a dab of paint */}
      <path d="M38.6,36.8 c1.1,-0.9 2.6,-0.4 2.4,0.8 c-0.2,1.1 -1.8,1.5 -2.6,0.8 c-0.4,-0.4 -0.3,-1.1 0.2,-1.6 Z" fill="#60a5fa" />
      <path d="M29.6,29.2 q-1.1,4.6 0.2,5.8 q1.2,0.6 2.4,-0.2" stroke="#dba088" stroke-width="1.1" fill="none" stroke-linecap="round" />
      {/* the big smile */}
      <path d="M23.4,38.4 C25.4,45.2 34.8,45.2 36.8,38.2 C32.6,39.5 27.6,39.5 23.4,38.4 Z" fill="#b84a52" stroke="#963a42" stroke-width="0.6" />
      <path d="M24.4,38.9 C28,39.8 32.2,39.8 35.8,38.8 C35.3,40.8 33,41.6 30.1,41.6 C27.2,41.6 24.9,40.8 24.4,38.9 Z" fill="#fff" />
    </svg>
  );
}
