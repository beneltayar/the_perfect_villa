/**
 * Roni and the grandmas as flat cartoons (no photos in the repo: it's public). Roni has dark hair in
 * a high bun, a big smile and an olive apron with a grape leaf on it. Each grandma has her own hair,
 * headscarf and glasses (see GRANDMAS in config.ts).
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

export function RoniSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'roni-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 56'} aria-label="Roni">
      {/* the bun and the hair behind */}
      <circle cx="30" cy="6.5" r="6.5" fill={R_HAIR} stroke={OUT} stroke-width="1" />
      <path d="M14,30 C12,18 18,9 30,9 C42,9 48,18 46,30 C46,38 44,44 42,47 L18,47 C16,44 14,38 14,30 Z" fill={R_HAIR} stroke={OUT} stroke-width="1" />
      {body && (
        <>
          <path d="M25,44 L35,44 L35,56 L25,56 Z" fill={SKIN} />
          <path d="M25,44 V56 M35,44 V56" stroke={OUT} stroke-width="1" />
          <path d="M3,80 C4,66 11,59 23,56 C26,59.5 34,59.5 37,56 C49,59 56,66 57,80 Z" fill={R_TEE} stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
          {/* olive apron with a grape leaf */}
          <path d="M18,62 L42,62 L45,80 L15,80 Z" fill={APRON} stroke={OUT} stroke-width="1.1" stroke-linejoin="round" />
          <path d="M18,62 C16,59 16,57 17,56 M42,62 C44,59 44,57 43,56" stroke={APRON_DARK} stroke-width="1.6" fill="none" stroke-linecap="round" />
          <g transform="translate(30 71) scale(0.42)">
            <path d={leafPath()} fill="#c7dc8a" stroke={APRON_DARK} stroke-width="1.6" />
          </g>
        </>
      )}
      <ellipse cx="14.4" cy="30" rx="2.8" ry="4.6" fill={SKIN} stroke={OUT} stroke-width="1" />
      <ellipse cx="45.6" cy="30" rx="2.8" ry="4.6" fill={SKIN} stroke={OUT} stroke-width="1" />
      <circle cx="14.4" cy="34" r="1.1" fill="#e9c46a" stroke={OUT} stroke-width="0.5" />
      <circle cx="45.6" cy="34" r="1.1" fill="#e9c46a" stroke={OUT} stroke-width="0.5" />
      <path d="M30,12 C39.6,12 45,18.6 45,28.6 C45,38.8 39.4,47 30,48.6 C20.6,47 15,38.8 15,28.6 C15,18.6 20.4,12 30,12 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* hair pulled back, a few loose strands */}
      <path d="M15.4,25 C16,15 22,10.6 30,10.6 C38,10.6 44,15 44.6,25 C41,18.6 36,16.4 30,16.6 C24,16.4 19,18.6 15.4,25 Z" fill={R_HAIR} stroke={OUT} stroke-width="0.9" />
      <path d="M17.2,24 C16.4,28 16.6,31 17.6,33 M42.8,24 C43.6,28 43.4,31 42.4,33" stroke={R_HAIR} stroke-width="1.1" fill="none" stroke-linecap="round" />
      <path d="M20,23.6 q3.6,-1.8 7.2,-0.4 M32.8,23.2 q3.6,-1.4 7.2,0.4" stroke="#2a1a10" stroke-width="1.4" stroke-linecap="round" fill="none" />
      {/* bright, smiling eyes */}
      <path d="M21,28.6 q2.6,-2.6 5.2,0 M33.8,28.6 q2.6,-2.6 5.2,0" stroke={OUT} stroke-width="1.5" fill="none" stroke-linecap="round" />
      <path d="M29.8,29 q-1.2,4.6 -0.2,5.8 q1.2,0.5 2.4,0" stroke={SKIN_SHADE} stroke-width="1" fill="none" stroke-linecap="round" />
      <ellipse cx="20.6" cy="35.4" rx="3" ry="1.8" fill="#e98d86" opacity="0.45" />
      <ellipse cx="39.4" cy="35.4" rx="3" ry="1.8" fill="#e98d86" opacity="0.45" />
      {/* the big smile */}
      <path d="M23.4,38.4 C25.6,44.6 34.4,44.6 36.6,38.4 Z" fill="#8a3b34" stroke={OUT} stroke-width="1" stroke-linejoin="round" />
      <path d="M24.4,38.9 C27,40.4 33,40.4 35.6,38.9 L35.2,40 C32.6,41.2 27.4,41.2 24.8,40 Z" fill="#fff" />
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
