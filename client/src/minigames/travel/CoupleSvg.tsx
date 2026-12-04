const OUT = '#1f1a17';
const SKIN = '#f3d2bb';
const KHAKI = '#c9a86a';
const OLIVE = '#6b7a3a';

/**
 * Artyum and Nastya as flat cartoon hikers: Artyum in a wide-brim safari hat with binoculars,
 * Nastya in a sun hat with a camera (viewBox 80×64). Generic on purpose: no photos in the repo.
 */
export function CoupleSvg({ cls = '' }: { cls?: string }) {
  return (
    <svg class={'couple-svg ' + cls} viewBox="0 0 80 64" aria-label="Artyum and Nastya">
      {/* Artyum */}
      <path d="M4,64 C5,52 11,46 22,45 C33,46 39,52 40,64 Z" fill={OLIVE} stroke={OUT} stroke-width="1.1" />
      <circle cx="22" cy="31" r="10" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <path d="M15,35 C17,41 27,41 29,35 C27,38 17,38 15,35 Z" fill="#7a5233" stroke={OUT} stroke-width="0.8" />
      <circle cx="18.5" cy="30" r="1.2" fill={OUT} />
      <circle cx="25.5" cy="30" r="1.2" fill={OUT} />
      <path d="M19.5,34 C21,35.2 23,35.2 24.5,34" stroke={OUT} stroke-width="0.9" fill="none" stroke-linecap="round" />
      <ellipse cx="22" cy="23" rx="15" ry="3.2" fill={KHAKI} stroke={OUT} stroke-width="1" />
      <path d="M13,23 C13,14 31,14 31,23 Z" fill={KHAKI} stroke={OUT} stroke-width="1" />
      <path d="M13.5,20.5 H30.5" stroke="#8a6d3b" stroke-width="1.6" />
      {/* binoculars on a strap */}
      <path d="M16,45 L22,53 L28,45" stroke={OUT} stroke-width="0.8" fill="none" />
      <rect x="17.5" y="51" width="4.5" height="6" rx="1.5" fill="#333" stroke={OUT} stroke-width="0.8" />
      <rect x="22.5" y="51" width="4.5" height="6" rx="1.5" fill="#333" stroke={OUT} stroke-width="0.8" />
      {/* Nastya */}
      <path d="M40,64 C41,52 47,47 58,46 C69,47 75,52 76,64 Z" fill="#e07a5f" stroke={OUT} stroke-width="1.1" />
      <path d="M47,32 C46,42 49,48 52,49 M69,32 C70,42 67,48 64,49" stroke="#b5651d" stroke-width="5" fill="none" stroke-linecap="round" />
      <circle cx="58" cy="32" r="10" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <circle cx="54.5" cy="31" r="1.2" fill={OUT} />
      <circle cx="61.5" cy="31" r="1.2" fill={OUT} />
      <circle cx="52.5" cy="35" r="1.6" fill="#f4a3a3" opacity="0.7" />
      <circle cx="63.5" cy="35" r="1.6" fill="#f4a3a3" opacity="0.7" />
      <path d="M55.5,35.5 C57,37 59,37 60.5,35.5" stroke={OUT} stroke-width="0.9" fill="none" stroke-linecap="round" />
      <ellipse cx="58" cy="24" rx="16" ry="3.6" fill="#f2e2b0" stroke={OUT} stroke-width="1" />
      <path d="M49,24 C49,15 67,15 67,24 Z" fill="#f2e2b0" stroke={OUT} stroke-width="1" />
      <path d="M49.5,21.5 H66.5" stroke="#e07a5f" stroke-width="1.8" />
      {/* camera */}
      <rect x="51" y="50" width="13" height="8.5" rx="1.6" fill="#2b2b2b" stroke={OUT} stroke-width="0.8" />
      <circle cx="57.5" cy="54.2" r="2.8" fill="#556" stroke="#999" stroke-width="0.8" />
      <rect x="60.5" y="48.6" width="3" height="1.8" rx="0.5" fill="#2b2b2b" />
    </svg>
  );
}
