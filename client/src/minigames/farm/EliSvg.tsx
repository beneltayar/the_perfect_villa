const OUT = '#1f1a17';
const SKIN = '#f0cfb6';
const HAIR = '#2e2119';
const BEARD = '#2a1f19';

/** Little curls along the top of his hair: [cx, cy, r]. */
const CURLS: [number, number, number][] = [
  [15.6, 19, 2.6],
  [16.4, 14, 2.8],
  [19.4, 9.8, 2.9],
  [23.6, 7, 3],
  [28.4, 5.6, 3],
  [33.4, 5.8, 3],
  [38, 7.4, 3],
  [41.8, 10.4, 2.9],
  [44, 14.6, 2.8],
  [44.6, 19.2, 2.6],
];

/**
 * Eli: short tight dark curls, slim rectangular glasses, a full dark beard and a small hoop
 * earring. `body` adds his shoulders in a black tee (viewBox 60×80); `munch` has him chewing
 * a cabbage leaf.
 */
export function EliSvg({ body = false, munch = false, cls = '', style }: { body?: boolean; munch?: boolean; cls?: string; style?: Record<string, string> }) {
  return (
    <svg class={'eli-svg ' + cls} style={style} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Eli">
      {body && (
        <>
          <path d="M25,47 h10 v14 h-10 Z" fill={SKIN} />
          <path d="M25,47 V60 M35,47 V60" stroke={OUT} stroke-width="1" />
          <path d="M3,80 C4,67 11,61 23,59 C26,62.5 34,62.5 37,59 C49,61 56,67 57,80 Z" fill="#17171a" stroke={OUT} stroke-width="1.2" />
          <path d="M23,59 C26,62.5 34,62.5 37,59" stroke="#2c2c31" stroke-width="1.6" fill="none" />
          <g fill="#facc15">
            <circle cx="26" cy="72" r="0.7" />
            <circle cx="28.6" cy="72" r="0.7" />
            <circle cx="31.4" cy="72" r="0.7" />
            <circle cx="34" cy="72" r="0.7" />
          </g>
        </>
      )}
      <ellipse cx="13.4" cy="31" rx="3.6" ry="5.8" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="46.6" cy="31" rx="3.6" ry="5.8" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <path d="M12.8,28.2 q1.4,2.4 0.6,5.2 M47.2,28.2 q-1.4,2.4 -0.6,5.2" stroke="#d29a82" stroke-width="1" fill="none" stroke-linecap="round" />
      <circle cx="47.6" cy="36.8" r="1.5" fill="none" stroke="#9ca3af" stroke-width="0.9" />
      <path d="M30,8.5 C40.5,8.5 46.3,16.5 46.3,28 C46.3,41 39.5,52 30,52 C20.5,52 13.7,41 13.7,28 C13.7,16.5 19.5,8.5 30,8.5 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* short tight curls: an outlined underlay, then the fill on top so the curls merge */}
      <g stroke={OUT} stroke-width="2">
        <path d="M14.6,24.5 C13,13 20,5.5 30,5.2 C40,5 47,13 45.4,24.5 C44.6,20.5 43.4,18 41.6,16.6 C37.6,15.4 34,15.2 30,15.2 C26,15.2 22.4,15.4 18.4,16.6 C16.6,18 15.4,20.5 14.6,24.5 Z" fill={HAIR} />
        {CURLS.map(([x, y, r]) => (
          <circle key={`o${x}`} cx={x} cy={y} r={r} fill={HAIR} />
        ))}
      </g>
      <path d="M14.6,24.5 C13,13 20,5.5 30,5.2 C40,5 47,13 45.4,24.5 C44.6,20.5 43.4,18 41.6,16.6 C37.6,15.4 34,15.2 30,15.2 C26,15.2 22.4,15.4 18.4,16.6 C16.6,18 15.4,20.5 14.6,24.5 Z" fill={HAIR} />
      {CURLS.map(([x, y, r]) => (
        <circle key={`f${x}`} cx={x} cy={y} r={r} fill={HAIR} />
      ))}
      <g stroke="#4a3729" stroke-width="0.8" fill="none" stroke-linecap="round">
        <path d="M19,12 q1.4,-1.6 2.8,0 M24,9 q1.4,-1.6 2.8,0 M30,8.6 q1.4,-1.6 2.8,0 M35.4,9.6 q1.4,-1.6 2.8,0 M40,13 q1.4,-1.6 2.8,0" />
        <path d="M21.6,14.6 q1.2,-1.4 2.4,0 M27,12.4 q1.2,-1.4 2.4,0 M32.6,12.6 q1.2,-1.4 2.4,0 M37.6,14.6 q1.2,-1.4 2.4,0" />
      </g>
      <path d="M18.6,23.4 q4.2,-1.8 8.2,-0.4 M33.2,23 q4.2,-1.4 8.2,0.4" stroke={HAIR} stroke-width="2.1" stroke-linecap="round" fill="none" />
      {/* calm brown eyes */}
      <ellipse cx="22.6" cy="28.8" rx="2.4" ry="1.6" fill="#fff" />
      <ellipse cx="37.4" cy="28.8" rx="2.4" ry="1.6" fill="#fff" />
      <circle cx="22.8" cy="28.9" r="1.4" fill="#5a3e2b" />
      <circle cx="37.6" cy="28.9" r="1.4" fill="#5a3e2b" />
      <circle cx="22.8" cy="28.9" r="0.65" fill={OUT} />
      <circle cx="37.6" cy="28.9" r="0.65" fill={OUT} />
      <circle cx="23.3" cy="28.4" r="0.42" fill="#fff" />
      <circle cx="38.1" cy="28.4" r="0.42" fill="#fff" />
      <path d="M20.1,28.2 q2.5,-1.9 5,0 M34.9,28.2 q2.5,-1.9 5,0" stroke={OUT} stroke-width="1" fill="none" stroke-linecap="round" />
      <path d="M29.4,29 q-1.3,5.4 0.2,6.8 q1.4,0.8 2.8,-0.3" stroke="#d29a82" stroke-width="1.3" fill="none" stroke-linecap="round" />
      {/* a full, dense beard */}
      <path
        d="M13.9,30.5 C14.6,43.5 21.5,53 30,53 C38.5,53 45.4,43.5 46.1,30.5 C45,34.2 42.4,36.2 38.6,37.8 C35.6,39 33,38.6 30,38.6 C27,38.6 24.4,39 21.4,37.8 C17.6,36.2 15,34.2 13.9,30.5 Z"
        fill={BEARD}
        opacity="0.85"
      />
      <path d="M13.9,30.5 C14.6,43.5 21.5,53 30,53 C38.5,53 45.4,43.5 46.1,30.5" stroke={OUT} stroke-width="0.8" fill="none" />
      <path d="M18,40.5 q1,3 0.6,6 M23.5,46 q0.8,2.4 0,4.6 M36.5,46 q-0.8,2.4 0,4.6 M42,40.5 q-1,3 -0.6,6" stroke="#46362b" stroke-width="0.9" fill="none" stroke-linecap="round" />
      <path d="M23,40 C25.8,38.3 28,38.5 30,39.2 C32,38.5 34.2,38.3 37,40 C34.6,40.7 32,40.5 30,40.3 C28,40.5 25.4,40.7 23,40 Z" fill={BEARD} />
      {munch ? (
        <>
          <ellipse cx="30" cy="42.2" rx="3.4" ry="2.6" fill="#7a2e2a" stroke="#5c211e" stroke-width="0.6" />
          <path d="M28,41.4 C29.6,38.6 34,38.8 35.4,41.6 C33.6,41 31.6,41.6 30.4,43 Z" fill="#86d65a" stroke="#3f7a26" stroke-width="0.6" />
        </>
      ) : (
        <path d="M25.4,41.2 C27.4,43.6 32.6,43.6 34.6,41.2 C32.6,41.9 27.4,41.9 25.4,41.2 Z" fill="#d06e72" stroke="#a3434a" stroke-width="0.6" />
      )}
      {/* slim rectangular glasses, rimmed on top */}
      <g fill="#fff" fill-opacity="0.1" stroke="#6b6f76">
        <rect x="16.6" y="25.4" width="11.4" height="6.6" rx="1.8" stroke-width="0.5" stroke-opacity="0.7" />
        <rect x="32" y="25.4" width="11.4" height="6.6" rx="1.8" stroke-width="0.5" stroke-opacity="0.7" />
      </g>
      <path d="M16.6,27 C16.6,25.8 17.4,25.4 18.4,25.4 H26.2 C27.2,25.4 28,25.8 28,27 M32,27 C32,25.8 32.8,25.4 33.8,25.4 H41.6 C42.6,25.4 43.4,25.8 43.4,27 M28,26.4 q2,-1 4,0 M16.6,26.2 L13.6,25.6 M43.4,26.2 L46.4,25.6" stroke="#55595f" stroke-width="1.1" fill="none" stroke-linecap="round" />
    </svg>
  );
}
