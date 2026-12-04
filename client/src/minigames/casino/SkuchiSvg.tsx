const OUT = '#1f1a17';
const SKIN = '#f5d2bb';
const HAIR = '#5a3b26';
const BEARD = '#8a5a34';

/**
 * Skuchi: a short brown crop with faded sides, blue eyes, a trimmed ginger-brown beard and a
 * big toothy grin. `dealer` adds his shoulders in a dealer's shirt, vest and bow tie (viewBox 60×80).
 */
export function SkuchiSvg({ dealer = false, cls = '' }: { dealer?: boolean; cls?: string }) {
  return (
    <svg class={'skuchi-svg ' + cls} viewBox={dealer ? '0 0 60 80' : '0 0 60 64'} aria-label="Skuchi">
      {dealer && (
        <>
          <path d="M25,49 h10 v11 h-10 Z" fill={SKIN} stroke={OUT} stroke-width="1" />
          <path d="M3,80 C4,67 11,61 23,59 L30,64 L37,59 C49,61 56,67 57,80 Z" fill="#f8f8f6" stroke={OUT} stroke-width="1.2" />
          <path d="M3.2,80 C4,67 11,61.2 21,59.6 L27.5,80 Z M56.8,80 C56,67 49,61.2 39,59.6 L32.5,80 Z" fill="#1d1b24" stroke={OUT} stroke-width="1" />
          <path d="M23,59 L27,63.5 L30,62 L33,63.5 L37,59" stroke={OUT} stroke-width="0.9" fill="#f8f8f6" />
          <path d="M30,62.4 L24.2,59.6 L24.2,65.2 Z M30,62.4 L35.8,59.6 L35.8,65.2 Z" fill="#c81e3a" stroke="#7a1022" stroke-width="0.7" />
          <rect x="28.6" y="61" width="2.8" height="2.8" rx="0.8" fill="#e23a52" stroke="#7a1022" stroke-width="0.6" />
          <circle cx="30" cy="70" r="0.9" fill="#d4af37" />
          <circle cx="30" cy="75" r="0.9" fill="#d4af37" />
        </>
      )}
      <ellipse cx="12.9" cy="31" rx="3.9" ry="6.2" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="47.1" cy="31" rx="3.9" ry="6.2" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <path d="M12.3,28 q1.5,2.5 0.6,5.4 M47.7,28 q-1.5,2.5 -0.6,5.4" stroke="#d49a84" stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M30,8.5 C40.5,8.5 46.3,16.5 46.3,28 C46.3,41.5 39,52.5 30,52.5 C21,52.5 13.7,41.5 13.7,28 C13.7,16.5 19.5,8.5 30,8.5 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* faded sides */}
      <path d="M14,22 C13.6,26 13.9,29 14.5,31.5 C15.2,28 15.6,24 16.6,20 Z M46,22 C46.4,26 46.1,29 45.5,31.5 C44.8,28 44.4,24 43.4,20 Z" fill={HAIR} opacity="0.35" />
      {/* the crop on top, parted on his right and swept across */}
      <path
        d="M14.7,24 C13.3,13.5 19.4,4.5 30,4.2 C40.6,4 46.7,11.5 45.3,24 C44.6,19.5 43.2,16.5 41,14.6 C37,12.2 32.6,11.8 28.2,12.2 C23,12.8 19,15.2 16.8,18.2 C15.7,20 15,22 14.7,24 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M23,6.4 C28.5,1.6 38,2 43,8.4 C37.5,5.6 30.5,4.6 23,6.4 Z" fill={HAIR} stroke={OUT} stroke-width="1" stroke-linejoin="round" />
      <path d="M20.2,8.5 C19.5,10.8 19,12.8 18.6,15" stroke="#3b2618" stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M22,8.2 C28,5.8 36,6.6 42,11.6 M24.5,11.4 C30,9 36,9.6 40.5,13" stroke="#7a5236" stroke-width="1.1" fill="none" stroke-linecap="round" />
      <path d="M18.5,23.6 q4.3,-2.3 8.4,-0.6 M33.1,23 q4.3,-1.8 8.4,0.6" stroke={HAIR} stroke-width="2.2" stroke-linecap="round" fill="none" />
      {/* blue eyes */}
      <ellipse cx="22" cy="28.6" rx="2.7" ry="1.8" fill="#fff" />
      <ellipse cx="38" cy="28.6" rx="2.7" ry="1.8" fill="#fff" />
      <circle cx="22.3" cy="28.6" r="1.5" fill="#4f86c6" />
      <circle cx="38.3" cy="28.6" r="1.5" fill="#4f86c6" />
      <circle cx="22.3" cy="28.6" r="0.7" fill={OUT} />
      <circle cx="38.3" cy="28.6" r="0.7" fill={OUT} />
      <circle cx="22.9" cy="28" r="0.45" fill="#fff" />
      <circle cx="38.9" cy="28" r="0.45" fill="#fff" />
      <path d="M19.2,28.2 q2.8,-2.2 5.6,0 M35.2,28.2 q2.8,-2.2 5.6,0" stroke={OUT} stroke-width="1" fill="none" stroke-linecap="round" />
      <ellipse cx="18.8" cy="34.5" rx="2.3" ry="1.3" fill="#ec9d88" opacity="0.3" />
      <ellipse cx="41.2" cy="34.5" rx="2.3" ry="1.3" fill="#ec9d88" opacity="0.3" />
      <path d="M29.4,28.5 q-1.3,5.6 0.2,7 q1.4,0.8 2.8,-0.3" stroke="#d39a82" stroke-width="1.3" fill="none" stroke-linecap="round" />
      {/* a trimmed beard, light on the cheeks and fuller on the chin */}
      <path
        d="M13.9,32.5 C14.8,44 21.5,52.5 30,52.5 C38.5,52.5 45.2,44 46.1,32.5 C44.4,38.5 42,42.5 39,44 C35.8,45.5 33.5,44.6 30,44.6 C26.5,44.6 24.2,45.5 21,44 C18,42.5 15.6,38.5 13.9,32.5 Z"
        fill={BEARD}
        opacity="0.7"
      />
      <path d="M13.9,32.5 C14.8,44 21.5,52.5 30,52.5 C38.5,52.5 45.2,44 46.1,32.5" stroke={OUT} stroke-width="0.6" fill="none" opacity="0.5" />
      <path d="M23.5,45.5 C24.5,50.5 27.2,53.1 30,53.1 C32.8,53.1 35.5,50.5 36.5,45.5 C34.2,47 32,47.6 30,47.6 C28,47.6 25.8,47 23.5,45.5 Z" fill="#6b4226" />
      <path d="M22.6,38.6 C25.5,36.6 28,36.8 30,37.6 C32,36.8 34.5,36.6 37.4,38.6 C34.5,39.3 32,39 30,38.8 C28,39 25.5,39.3 22.6,38.6 Z" fill={BEARD} />
      {/* big grin */}
      <path d="M22.4,39.4 C24.6,46 35.4,46 37.6,39.4 C33,40.5 27,40.5 22.4,39.4 Z" fill="#7a2e2a" stroke="#5c211e" stroke-width="0.6" />
      <path d="M23.4,40 C27.4,40.9 32.6,40.9 36.6,40 C36.2,41.9 33.6,42.7 30,42.7 C26.4,42.7 23.8,41.9 23.4,40 Z" fill="#fff" />
    </svg>
  );
}
