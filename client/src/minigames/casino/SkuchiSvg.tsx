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
      <ellipse cx="11.2" cy="31" rx="4.2" ry="6.4" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="48.8" cy="31" rx="4.2" ry="6.4" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <path d="M10.5,28 q1.6,2.5 0.6,5.5 M49.5,28 q-1.6,2.5 -0.6,5.5" stroke="#d49a84" stroke-width="1" fill="none" stroke-linecap="round" />
      <ellipse cx="30" cy="30.5" rx="18.6" ry="22" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* faded sides */}
      <path d="M12.4,22 C12,26 12.3,29 12.9,31.5 C13.6,28 14,24 15,20 Z M47.6,22 C48,26 47.7,29 47.1,31.5 C46.4,28 46,24 45,20 Z" fill={HAIR} opacity="0.35" />
      {/* the crop on top, parted on his right and swept across */}
      <path
        d="M12.6,24 C11,13.5 18,4.5 30,4.2 C42,4 49,11.5 47.4,24 C46.6,19.5 45,16.5 42.5,14.6 C38,12.2 33,11.8 28,12.2 C22,12.8 17.5,15.2 15,18.2 C13.8,20 13,22 12.6,24 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M22,6.4 C28,1.6 39,2 44.5,8.4 C38.5,5.6 30,4.6 22,6.4 Z" fill={HAIR} stroke={OUT} stroke-width="1" stroke-linejoin="round" />
      <path d="M19.5,8.5 C18.8,10.8 18.3,12.8 17.8,15" stroke="#3b2618" stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M21.5,8.2 C28,5.8 37,6.6 43.5,11.6 M24,11.4 C30,9 37,9.6 42,13" stroke="#7a5236" stroke-width="1.1" fill="none" stroke-linecap="round" />
      <path d="M17.5,23.6 q4.5,-2.4 9,-0.6 M33.5,23 q4.5,-1.8 9,0.6" stroke={HAIR} stroke-width="2.2" stroke-linecap="round" fill="none" />
      {/* blue, smiling eyes */}
      <ellipse cx="22" cy="28.6" rx="2.7" ry="1.8" fill="#fff" />
      <ellipse cx="38" cy="28.6" rx="2.7" ry="1.8" fill="#fff" />
      <circle cx="22.3" cy="28.6" r="1.5" fill="#4f86c6" />
      <circle cx="38.3" cy="28.6" r="1.5" fill="#4f86c6" />
      <circle cx="22.3" cy="28.6" r="0.7" fill={OUT} />
      <circle cx="38.3" cy="28.6" r="0.7" fill={OUT} />
      <circle cx="22.9" cy="28" r="0.45" fill="#fff" />
      <circle cx="38.9" cy="28" r="0.45" fill="#fff" />
      <path d="M19.2,28.2 q2.8,-2.2 5.6,0 M35.2,28.2 q2.8,-2.2 5.6,0" stroke={OUT} stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M19.6,31 q2.4,1.3 4.8,0 M35.6,31 q2.4,1.3 4.8,0" stroke="#d49a84" stroke-width="0.8" fill="none" stroke-linecap="round" />
      <ellipse cx="17" cy="34.5" rx="2.8" ry="1.5" fill="#ec9d88" opacity="0.4" />
      <ellipse cx="43" cy="34.5" rx="2.8" ry="1.5" fill="#ec9d88" opacity="0.4" />
      <path d="M29.4,28.5 q-1.3,5.6 0.2,7 q1.4,0.8 2.8,-0.3" stroke="#d39a82" stroke-width="1.3" fill="none" stroke-linecap="round" />
      {/* a trimmed beard, light on the cheeks and fuller on the chin */}
      <path
        d="M12.8,32.5 C13.5,45 20,53 30,53 C40,53 46.5,45 47.2,32.5 C45.5,38.5 43,42.5 40,44 C36.5,45.5 34,44.6 30,44.6 C26,44.6 23.5,45.5 20,44 C17,42.5 14.5,38.5 12.8,32.5 Z"
        fill={BEARD}
        opacity="0.7"
      />
      <path d="M12.8,32.5 C13.5,45 20,53 30,53 C40,53 46.5,45 47.2,32.5" stroke={OUT} stroke-width="0.6" fill="none" opacity="0.5" />
      <path d="M23,45.5 C24,51 27,53.6 30,53.6 C33,53.6 36,51 37,45.5 C34.5,47 32,47.6 30,47.6 C28,47.6 25.5,47 23,45.5 Z" fill="#6b4226" />
      <path d="M22.6,38.6 C25.5,36.6 28,36.8 30,37.6 C32,36.8 34.5,36.6 37.4,38.6 C34.5,39.3 32,39 30,38.8 C28,39 25.5,39.3 22.6,38.6 Z" fill={BEARD} />
      {/* big grin */}
      <path d="M22.4,39.4 C24.6,46 35.4,46 37.6,39.4 C33,40.5 27,40.5 22.4,39.4 Z" fill="#7a2e2a" stroke="#5c211e" stroke-width="0.6" />
      <path d="M23.4,40 C27.4,40.9 32.6,40.9 36.6,40 C36.2,41.9 33.6,42.7 30,42.7 C26.4,42.7 23.8,41.9 23.4,40 Z" fill="#fff" />
    </svg>
  );
}
