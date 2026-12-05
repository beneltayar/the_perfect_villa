const OUT = '#1f1a17';
const SKIN = '#efcfb6';
const HAIR = '#1f1512';
const HAIR_HI = '#3d2a22';

/**
 * Yanna (a flat cartoon, no photo): long, dark, wavy hair falling past her shoulders, sunglasses
 * pushed up on her head, dark eyes and a big open smile. `body` adds her shoulders in a fitted white
 * tee with a brown crossbody strap and a little nazar charm on it (viewBox 60×80).
 */
export function YannaSvg({ body = false, cls = '' }: { body?: boolean; cls?: string }) {
  return (
    <svg class={'yanna-svg ' + cls} viewBox={body ? '0 0 60 80' : '0 0 60 64'} aria-label="Yanna">
      {/* long wavy hair behind, past the shoulders */}
      <path
        d="M13,26 C9,12 19,4 31,4.5 C43,5 51,13 48,27 C51,34 47,38 50,45 C53,52 49,58 51,64 C47,67 43,64 42,60 C40,56 41,52 39,49 L21,49 C19,53 20,57 17,61 C15,65 10,66 8,62 C11,57 7,51 10,45 C13,39 9,34 13,26 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M46,34 C48,40 45,46 48,52 M12,36 C10,42 13,48 10,54" stroke={HAIR_HI} stroke-width="0.9" fill="none" stroke-linecap="round" />
      {body && (
        <>
          <path d="M25.5,46 h9 v11 h-9 Z" fill={SKIN} />
          <path d="M25.5,46 V56 M34.5,46 V56" stroke={OUT} stroke-width="1" />
          {/* fitted white tee */}
          <path d="M3,80 C4,66 11,58.5 23,56.5 C26,60.5 34,60.5 37,56.5 C49,58.5 56,66 57,80 Z" fill="#f7f7f4" stroke={OUT} stroke-width="1.2" stroke-linejoin="round" />
          <path d="M23,56.5 C26,60.5 34,60.5 37,56.5" stroke="#d6d6d0" stroke-width="1.6" fill="none" />
          {/* hair falling over the shoulders, in front */}
          <path d="M12,48 C9,56 12,62 9,70 C13,70 16,64 17,57 C17.5,53 16,50 15,48 Z" fill={HAIR} stroke={OUT} stroke-width="0.9" />
          <path d="M45,48 C48,55 46,62 50,69 C46,70 43,64 42.5,57 C42,53 43,50 44,48 Z" fill={HAIR} stroke={OUT} stroke-width="0.9" />
          {/* brown crossbody strap, with a nazar charm */}
          <path d="M18.5,58 L45,80" stroke="#6b4428" stroke-width="2.6" stroke-linecap="round" />
          <path d="M18.5,58 L45,80" stroke="#8a5a36" stroke-width="1" stroke-linecap="round" />
          <circle cx="27" cy="65.6" r="2.2" fill="#2f5bd8" stroke={OUT} stroke-width="0.5" />
          <circle cx="27" cy="65.6" r="1.3" fill="#fff" />
          <circle cx="27" cy="65.6" r="0.6" fill="#1e3a8a" />
        </>
      )}
      <ellipse cx="14.6" cy="31" rx="2.6" ry="4.4" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <ellipse cx="45.4" cy="31" rx="2.6" ry="4.4" fill={SKIN} stroke={OUT} stroke-width="1.1" />
      <path d="M30,10 C40,10 45.4,17.5 45.4,28 C45.4,40 38.5,50 30,50 C21.5,50 14.6,40 14.6,28 C14.6,17.5 20,10 30,10 Z" fill={SKIN} stroke={OUT} stroke-width="1.3" />
      {/* hair: a soft side part, sweeping over the forehead */}
      <path
        d="M14.8,29 C12.5,15 20,7.6 31,7.8 C41,8 47.5,15 45.2,29 C44.5,22 42.5,17.5 38.5,15 C35,13 31.5,13.6 28,12.4 C24.5,14.6 22,17 19.8,20 C17.6,23 16,26 14.8,29 Z"
        fill={HAIR}
        stroke={OUT}
        stroke-width="1"
      />
      <path d="M28,12.4 C32,11.2 37,10.8 41,13.6 M24,15 C21,17.6 18.6,21 17,25" stroke={HAIR_HI} stroke-width="0.8" fill="none" stroke-linecap="round" />
      {/* sunglasses pushed up on her head */}
      <path d="M17.5,11.6 C21,8 39,8 42.5,11.6" stroke={OUT} stroke-width="1.1" fill="none" />
      <rect x="18.6" y="7.4" width="9.6" height="5.4" rx="2.6" fill="#141414" stroke={OUT} stroke-width="0.8" />
      <rect x="31.8" y="7.4" width="9.6" height="5.4" rx="2.6" fill="#141414" stroke={OUT} stroke-width="0.8" />
      <path d="M28.2,9.6 h3.6" stroke={OUT} stroke-width="1" />
      <path d="M20.4,8.6 l2.6,-0.4 M33.6,8.6 l2.6,-0.4" stroke="#6b7280" stroke-width="0.7" stroke-linecap="round" />
      {/* brows */}
      <path d="M19.8,24 q3.8,-2.4 7.6,-0.8 M32.6,23.2 q3.8,-1.6 7.6,0.8" stroke="#1a110d" stroke-width="1.6" stroke-linecap="round" fill="none" />
      {/* smiling eyes: dark, a little squinted */}
      <ellipse cx="23.4" cy="29.2" rx="2.4" ry="1.4" fill="#fff" />
      <ellipse cx="36.6" cy="29.2" rx="2.4" ry="1.4" fill="#fff" />
      <circle cx="23.6" cy="29.3" r="1.3" fill="#3b2418" />
      <circle cx="36.8" cy="29.3" r="1.3" fill="#3b2418" />
      <circle cx="24" cy="28.8" r="0.4" fill="#fff" />
      <circle cx="37.2" cy="28.8" r="0.4" fill="#fff" />
      <path d="M20.6,28.6 q2.8,-2 5.6,0 M33.8,28.6 q2.8,-2 5.6,0" stroke={OUT} stroke-width="1.2" fill="none" stroke-linecap="round" />
      <path d="M21.2,31 q2.2,1 4.4,0 M34.4,31 q2.2,1 4.4,0" stroke="#c99b82" stroke-width="0.7" fill="none" stroke-linecap="round" />
      <ellipse cx="19.2" cy="35.4" rx="2.8" ry="1.6" fill="#e98a7a" opacity="0.4" />
      <ellipse cx="40.8" cy="35.4" rx="2.8" ry="1.6" fill="#e98a7a" opacity="0.4" />
      <path d="M29.7,29.8 q-1,4.2 0.2,5.4 q1.2,0.6 2.3,-0.2" stroke="#c98d76" stroke-width="1.1" fill="none" stroke-linecap="round" />
      {/* a big open smile */}
      <path d="M23.6,39 C25.5,45.2 34.5,45.2 36.4,39 Z" fill="#7a2630" stroke={OUT} stroke-width="1.1" stroke-linejoin="round" />
      <path d="M24.4,39.6 C27,41.2 33,41.2 35.6,39.6 L35.2,40.8 C32.6,42 27.4,42 24.8,40.8 Z" fill="#fff" />
      <path d="M26.6,43.2 q3.4,1.4 6.8,0" stroke="#e58a92" stroke-width="1" fill="none" stroke-linecap="round" />
    </svg>
  );
}
