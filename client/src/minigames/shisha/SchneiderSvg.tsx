const OUT = '#1f1a17';
const SKIN = '#f6d7c3';
const BEARD = '#141210';

/** Schneider: bald, fair-skinned, with a dense black beard. `puff` puts the hose to his lips. */
export function SchneiderSvg({ puff = false, cls = '' }: { puff?: boolean; cls?: string }) {
  return (
    <svg class={'schneider-svg ' + cls} viewBox="0 0 60 64" aria-label="Schneider">
      <ellipse cx="9" cy="30" rx="4" ry="6" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="51" cy="30" rx="4" ry="6" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="30" cy="28" rx="21" ry="23" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      <ellipse cx="22" cy="12" rx="7" ry="3.5" fill="#fff" opacity="0.55" transform="rotate(-20 22 12)" />
      <path d="M16,24 q5,-3.5 10,-0.5 M34,23.5 q5,-3 10,0.5" stroke={BEARD} stroke-width="3" stroke-linecap="round" fill="none" />
      <ellipse cx="22" cy="29" rx="2" ry="2.3" fill={OUT} />
      <ellipse cx="38" cy="29" rx="2" ry="2.3" fill={OUT} />
      <circle cx="22.7" cy="28.2" r="0.7" fill="#fff" />
      <circle cx="38.7" cy="28.2" r="0.7" fill="#fff" />
      <path d="M28,30 q2,6 4,0" stroke="#d9a58c" stroke-width="1.4" fill="none" stroke-linecap="round" />
      <path
        d="M9,31 C9,48 18,62 30,62 C42,62 51,48 51,31 C47,38 44,40 40,38 C36,36 33,37 30,37 C27,37 24,36 20,38 C16,40 13,38 9,31 Z"
        fill={BEARD}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M17,41 q3,6 1,12 M24,44 q2,7 0,13 M36,44 q-2,7 0,13 M43,41 q-3,6 -1,12" stroke="#2c2724" stroke-width="1.2" fill="none" />
      <path d="M20,38.5 C24,35 28,36 30,37.5 C32,36 36,35 40,38.5 C36,41 33,40 30,39.5 C27,40 24,41 20,38.5 Z" fill={BEARD} />
      {puff ? (
        <>
          <ellipse cx="30" cy="44" rx="3" ry="2.2" fill="#b4574a" stroke={OUT} stroke-width="0.8" />
          <path d="M33,44 C42,46 50,50 58,60" stroke="#334155" stroke-width="2.2" fill="none" stroke-linecap="round" />
          <rect x="31" y="42.6" width="5" height="2.8" rx="1" fill="#d4a017" stroke={OUT} stroke-width="0.6" />
        </>
      ) : (
        <path d="M24,44 q6,4 12,0" stroke="#b4574a" stroke-width="2" fill="none" stroke-linecap="round" />
      )}
    </svg>
  );
}
