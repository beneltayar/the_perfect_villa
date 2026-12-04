/**
 * Roni and the grandmas as flat cartoons (no photos in the repo: it's public). Roni has long, straight
 * dark hair parted in the middle, strong brows, warm brown eyes, a few freckles and a wide smile, in a
 * cream top under an olive apron with a grape leaf on it. Each grandma has her own hair, headscarf and
 * glasses (see GRANDMAS in config.ts).
 */
const OUT = '#1f1a17';
const SKIN = '#f1cdb4';
const SKIN_SHADE = '#d9a487';
const R_HAIR = '#3b2618';
const R_TEE = '#f4ece0';
const APRON = '#6f8a2e';
const APRON_DARK = '#56701f';
const LEAF = '#7fa33a';

/** A grape leaf (heart-ish with three lobes), centred on 0,0, about 20 wide. */
export function leafPath(): string {
  return 'M0,9 C-3,8 -6,9 -8,7 C-11,4 -10,0 -9,-2 C-11,-4 -10,-8 -6,-8 C-5,-10 -2,-11 0,-9 C2,-11 5,-10 6,-8 C10,-8 11,-4 9,-2 C10,0 11,4 8,7 C6,9 3,8 0,9 Z';
}

const FRECKLES: [number, number][] = [
  [22.4, 33.6], [24, 34.4], [21.2, 34.8], [37.6, 33.6], [36, 34.4], [38.8, 34.8], [28.6, 32.8], [31.4, 32.8],
];

export function RoniSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'roni-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 56'} aria-label="Roni">
      {/* long, straight dark hair, behind the shoulders */}
      <path d="M30,9.4 C18,9.4 12.4,18 12.4,30 C12.4,44 11,58 10,76 L50,76 C49,58 47.6,44 47.6,30 C47.6,18 42,9.4 30,9.4 Z" fill={R_HAIR} stroke={OUT} stroke-width="1" />
      {body && (
        <>
          <path d="M25.6,44 L34.4,44 L34.4,57 L25.6,57 Z" fill={SKIN} />
          <path d="M25.6,44 V57 M34.4,44 V57" stroke={OUT} stroke-width="1" />
          {/* a cream long-sleeved top */}
          <path d="M3,80 C4,66 11,59 23,56 C26,59.5 34,59.5 37,56 C49,59 56,66 57,80 Z" fill={R_TEE} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
          {/* olive apron with a grape leaf */}
          <path d="M20,63 L40,63 L43,80 L17,80 Z" fill={APRON} stroke={OUT} stroke-width="1.1" stroke-linejoin="round" />
          <path d="M20,63 C19,60 20.5,58 22,57.6 M40,63 C41,60 39.5,58 38,57.6" stroke={APRON_DARK} stroke-width="1.6" fill="none" stroke-linecap="round" />
          <g transform="translate(30 71.5) scale(0.42)">
            <path d={leafPath()} fill="#c7dc8a" stroke={APRON_DARK} stroke-width="1.6" />
          </g>
        </>
      )}
      <path d="M30,13 C39.5,13 44.6,19.6 44.6,29.4 C44.6,39.6 39,47.6 30,49 C21,47.6 15.4,39.6 15.4,29.4 C15.4,19.6 20.5,13 30,13 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* parted in the middle, falling past the shoulders in front */}
      <path d="M30,10.4 C22,10.4 15.6,15.6 14.6,25 C14,33 15,42 16,50 C16.6,57 15,65 13.6,76 L15.4,74.2 L17.2,76.6 L18.8,74.4 L20.6,76 C20.6,65 20.4,57 19.6,49 C18.4,41 17.6,33 18.8,25.6 C20.4,18.6 25,15 30,14.4 Z" fill={R_HAIR} stroke={OUT} stroke-width="0.9" stroke-linejoin="round" />
      <path d="M30,10.4 C38,10.4 44.4,15.6 45.4,25 C46,33 45,42 44,50 C43.4,57 45,65 46.4,76 L44.6,74.2 L42.8,76.6 L41.2,74.4 L39.4,76 C39.4,65 39.6,57 40.4,49 C41.6,41 42.4,33 41.2,25.6 C39.6,18.6 35,15 30,14.4 Z" fill={R_HAIR} stroke={OUT} stroke-width="0.9" stroke-linejoin="round" />
      <path d="M17.2,30 C16.8,40 18.2,50 17,62 M42.8,30 C43.2,40 41.8,50 43,62 M24,13.4 C20.6,15 18.4,18.4 17.4,23 M36,13.4 C39.4,15 41.6,18.4 42.6,23" stroke="#4d3324" stroke-width="0.6" fill="none" stroke-linecap="round" />
      {/* a small gold hoop peeking out */}
      <circle cx="17.2" cy="41.4" r="1.4" fill="none" stroke="#d4a646" stroke-width="0.8" />
      {/* strong dark brows */}
      <path d="M19.4,23.6 C21.6,21.4 25.4,21 27.8,22.4" stroke="#24160e" stroke-width="2.1" stroke-linecap="round" fill="none" />
      <path d="M40.6,23.6 C38.4,21.4 34.6,21 32.2,22.4" stroke="#24160e" stroke-width="2.1" stroke-linecap="round" fill="none" />
      {/* warm brown eyes, smiling */}
      <path d="M20.6,28.8 Q24,25.6 27.4,28.8 Q24,30.6 20.6,28.8 Z M32.6,28.8 Q36,25.6 39.4,28.8 Q36,30.6 32.6,28.8 Z" fill="#fff" />
      <circle cx="24" cy="28.4" r="1.5" fill="#5a3a22" />
      <circle cx="36" cy="28.4" r="1.5" fill="#5a3a22" />
      <circle cx="24" cy="28.4" r="0.7" fill="#140b06" />
      <circle cx="36" cy="28.4" r="0.7" fill="#140b06" />
      <circle cx="24.6" cy="27.8" r="0.45" fill="#fff" />
      <circle cx="36.6" cy="27.8" r="0.45" fill="#fff" />
      <path d="M20.2,29 Q24,25.2 27.8,28.8 M32.2,28.8 Q36,25.2 39.8,29" stroke={OUT} stroke-width="1.3" fill="none" stroke-linecap="round" />
      <path d="M21.4,29.8 q2.6,1.2 5.2,0 M33.4,29.8 q2.6,1.2 5.2,0" stroke={SKIN_SHADE} stroke-width="0.6" fill="none" stroke-linecap="round" />
      <path d="M30,30 q-1.4,4.4 -0.4,5.4 q1.4,0.6 2.6,0" stroke={SKIN_SHADE} stroke-width="1" fill="none" stroke-linecap="round" />
      {FRECKLES.map(([x, y]) => (
        <circle cx={x} cy={y} r="0.35" fill="#c58f6e" opacity="0.75" />
      ))}
      <ellipse cx="20.8" cy="36" rx="2.8" ry="1.6" fill="#e98d86" opacity="0.4" />
      <ellipse cx="39.2" cy="36" rx="2.8" ry="1.6" fill="#e98d86" opacity="0.4" />
      {/* the big, wide smile */}
      <path d="M23.4,38.8 C25.4,44.2 34.6,44.2 36.6,38.8 C32.8,39.8 27.2,39.8 23.4,38.8 Z" fill="#8a3b34" stroke={OUT} stroke-width="0.9" stroke-linejoin="round" />
      <path d="M24.4,39.4 C27.2,40.6 32.8,40.6 35.6,39.4 L35,40.8 C32.4,41.8 27.6,41.8 25,40.8 Z" fill="#fff" />
      <path d="M26.2,42.8 C28.2,43.9 31.8,43.9 33.8,42.8" stroke="#d27c7c" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.8" />
    </svg>
  );
}

/** A grandma's head and shoulders: her hair (or headscarf), glasses, and a cardigan. */
export function GrandmaSvg({ hair, scarf, glasses, cls = '', busy = false }: { hair: string; scarf?: string; glasses?: boolean; cls?: string; busy?: boolean }) {
  return (
    <svg class={'grandma-svg ' + cls + (busy ? ' busy' : '')} viewBox="0 0 60 62" aria-hidden="true">
      {!scarf && <circle cx="30" cy="9" r="6" fill={hair} stroke={OUT} stroke-width="1" />}
      {scarf && <path d="M12,34 C9,18 18,6 30,6 C42,6 51,18 48,34 C47,42 44,50 40,54 L20,54 C16,50 13,42 12,34 Z" fill={scarf} stroke={OUT} stroke-width="1" />}
      <path d="M8,62 C9,53 15,48 24,46.5 C27,49 33,49 36,46.5 C45,48 51,53 52,62 Z" fill={scarf ? '#8a7f74' : '#9a8577'} stroke={OUT} stroke-width="1.1" />
      <path d="M30,48.6 V62" stroke={OUT} stroke-width="0.8" />
      <circle cx="30" cy="53" r="0.9" fill={OUT} />
      <circle cx="30" cy="57.6" r="0.9" fill={OUT} />
      <path d="M30,13 C38.6,13 43.4,19 43.4,28 C43.4,37.4 38.4,45.2 30,46.6 C21.6,45.2 16.6,37.4 16.6,28 C16.6,19 21.4,13 30,13 Z" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      {scarf ? (
        <path d="M16.4,27 C16,17 22,11 30,11 C38,11 44,17 43.6,27 C40,20 35,17.6 30,17.6 C25,17.6 20,20 16.4,27 Z" fill={scarf} stroke={OUT} stroke-width="0.9" />
      ) : (
        <path d="M16.8,27 C16.4,17.4 22,12.4 30,12.4 C38,12.4 43.6,17.4 43.2,27 C40.4,21 36,18.6 30,18.4 C24,18.6 19.6,21 16.8,27 Z" fill={hair} stroke={OUT} stroke-width="0.9" />
      )}
      {/* laugh lines and a kind smile */}
      <path d="M21.4,28.8 q2.4,-2 4.8,0 M33.8,28.8 q2.4,-2 4.8,0" stroke={OUT} stroke-width="1.3" fill="none" stroke-linecap="round" />
      {glasses && (
        <g fill="none" stroke="#6b5a4a" stroke-width="1">
          <circle cx="23.8" cy="28.6" r="4" />
          <circle cx="36.2" cy="28.6" r="4" />
          <path d="M27.8,28.4 h4.4" />
        </g>
      )}
      <path d="M18.6,31.6 q1.4,1.6 3.2,1.6 M41.4,31.6 q-1.4,1.6 -3.2,1.6" stroke={SKIN_SHADE} stroke-width="0.8" fill="none" stroke-linecap="round" />
      <ellipse cx="21" cy="35" rx="2.8" ry="1.7" fill="#e98d86" opacity="0.5" />
      <ellipse cx="39" cy="35" rx="2.8" ry="1.7" fill="#e98d86" opacity="0.5" />
      <path d="M30,29.4 q-1,3.8 0,4.8" stroke={SKIN_SHADE} stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M25,38.6 C27,41.6 33,41.6 35,38.6" stroke="#8a3b34" stroke-width="1.4" fill="none" stroke-linecap="round" />
    </svg>
  );
}

/** One stuffed roll seen from the top, for the pot (a short cigar). */
export function RollMark({ x, y, rot, grade }: { x: number; y: number; rot: number; grade: 'perfect' | 'good' | 'loose' }) {
  const w = grade === 'perfect' ? 3.4 : grade === 'good' ? 4 : 4.8;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-7} y={-w / 2} width={14} height={w} rx={w / 2} fill={grade === 'loose' ? '#93a855' : LEAF} stroke="#3f5216" stroke-width="0.7" />
      <path d={`M-4,${-w / 2} q1,${w / 2} 0,${w} M0,${-w / 2} q1,${w / 2} 0,${w} M4,${-w / 2} q1,${w / 2} 0,${w}`} stroke="#4d6a1c" stroke-width="0.5" fill="none" opacity="0.7" />
    </g>
  );
}
