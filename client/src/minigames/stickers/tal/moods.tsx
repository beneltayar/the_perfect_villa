import { Drop, IRIS, LID, LIPS, LIPS_LN, MOUTH, Mirror, OUT, Pair, SKIN_LN, Sparkle, TONGUE, type TalLook, type TalMood } from './palette';

/** Centre of the left eye (the right one is its mirror at x = 37.3). */
const EX = 22.7;
const EY = 28.9;

/**
 * Tal's signature eye: relaxed and half-lidded under a heavy lid. `lid` drops the lid further,
 * (dx, dy) moves the iris. Drawn on the viewer's left; mirror it for the right.
 */
function HalfEye({ lid = 0, dx = 0, dy = 0, glow = false }: { lid?: number; dx?: number; dy?: number; glow?: boolean }) {
  const cx = EX;
  const t = EY - 1 + lid;
  const b = EY + 2.5 + dy * 0.8;
  return (
    <>
      <path
        d={`M${cx - 2.8},${t + 0.75} C${cx - 1.4},${t - 0.25} ${cx + 1.4},${t - 0.25} ${cx + 2.8},${t + 0.75} C${cx + 1.8},${b} ${cx - 1.8},${b} ${cx - 2.8},${t + 0.75} Z`}
        fill="#fff"
      />
      <circle cx={cx + dx} cy={EY + 0.45 + dy} r="1.32" fill={IRIS} />
      <circle cx={cx + dx} cy={EY + 0.45 + dy} r="0.62" fill={OUT} />
      {glow ? (
        <rect x={cx + dx - 0.1} y={EY + 0.1 + dy} width="0.7" height="0.9" rx="0.15" fill="#86efac" />
      ) : (
        <circle cx={cx + dx + 0.42} cy={EY + 0.05 + dy} r="0.34" fill="#fff" />
      )}
      {/* the heavy lid hides the top of the iris */}
      <path
        d={`M${cx - 3.2},${t + 0.85} C${cx - 1.4},${t - 0.25} ${cx + 1.4},${t - 0.25} ${cx + 3.1},${t + 0.75} C${cx + 2.4},${t - 1.6} ${cx + 1},${t - 2.6} ${cx},${t - 2.6} C${cx - 1.4},${t - 2.6} ${cx - 2.6},${t - 1.6} ${cx - 3.2},${t + 0.85} Z`}
        fill={LID}
      />
      <path
        d={`M${cx - 2.5},${t - 1.6} C${cx - 1},${t - 2.4} ${cx + 1},${t - 2.4} ${cx + 2.5},${t - 1.7}`}
        stroke={SKIN_LN}
        stroke-width="0.6"
        fill="none"
        opacity="0.55"
        stroke-linecap="round"
      />
      <path
        d={`M${cx - 3.1},${t + 0.85} C${cx - 1.4},${t - 0.25} ${cx + 1.4},${t - 0.25} ${cx + 2.9},${t + 0.7} M${cx - 3.1},${t + 0.85} l-0.8,-0.45`}
        stroke={OUT}
        stroke-width="1.25"
        fill="none"
        stroke-linecap="round"
      />
      <path
        d={`M${cx - 2},${b - 0.4} Q${cx},${b + 0.2} ${cx + 2},${b - 0.4}`}
        stroke={SKIN_LN}
        stroke-width="0.55"
        fill="none"
        opacity="0.45"
        stroke-linecap="round"
      />
    </>
  );
}

/** Eyes wide open: shock (a startled iris) or frenzy (pinprick pupils and red veins). */
function WideEye({ wild = false, dy = 0, big = 0 }: { wild?: boolean; dy?: number; big?: number }) {
  const cx = EX;
  const cy = EY - 0.3;
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={2.9 + big} ry={2.7 + big} fill="#fff" stroke={OUT} stroke-width="0.8" />
      {wild && (
        <path d={`M${cx - 2.6},${cy + 0.4} l1.2,-0.2 l0.5,0.6 M${cx + 2.5},${cy + 0.9} l-1.1,-0.5`} stroke="#e0504a" stroke-width="0.35" fill="none" opacity="0.8" />
      )}
      {wild ? (
        <>
          <circle cx={cx + 0.1} cy={cy + 0.2 + dy} r="1.05" fill={IRIS} />
          <circle cx={cx + 0.1} cy={cy + 0.2 + dy} r="0.5" fill={OUT} />
        </>
      ) : (
        <>
          <circle cx={cx} cy={cy + 0.2 + dy} r="1.35" fill={IRIS} />
          <circle cx={cx} cy={cy + 0.2 + dy} r="0.65" fill={OUT} />
          <circle cx={cx + 0.45} cy={cy - 0.25 + dy} r="0.38" fill="#fff" />
        </>
      )}
      <path
        d={`M${cx - 3.1 - big},${cy - 0.6} Q${cx},${cy - 4.1 - big * 1.6} ${cx + 3.1 + big},${cy - 0.6}`}
        stroke={OUT}
        stroke-width="1.2"
        fill="none"
        stroke-linecap="round"
      />
    </>
  );
}

/** Squeezed shut with laughter: ^ ^ and laugh lines at the outer corners. */
function LaughEye() {
  const cx = EX;
  return (
    <>
      <path
        d={`M${cx - 2.9},${EY + 0.9} Q${cx - 0.2},${EY - 2.6} ${cx + 2.8},${EY + 0.9}`}
        stroke={OUT}
        stroke-width="1.5"
        fill="none"
        stroke-linecap="round"
      />
      <path d={`M${cx - 3.8},${EY - 0.8} l-1.3,-0.6 M${cx - 3.9},${EY + 0.7} l-1.4,0.1`} stroke={SKIN_LN} stroke-width="0.7" stroke-linecap="round" />
    </>
  );
}

/** Shut in bliss: calm downward arcs with a lash at the outer corner. */
function BlissEye() {
  const cx = EX;
  return (
    <path
      d={`M${cx - 2.8},${EY - 0.3} Q${cx},${EY + 2.3} ${cx + 2.7},${EY - 0.3} M${cx - 2.8},${EY - 0.3} l-0.8,-0.5`}
      stroke={OUT}
      stroke-width="1.35"
      fill="none"
      stroke-linecap="round"
    />
  );
}

/** Both eyes for a mood. Open eyes sit in `.tal-blink` (an optional CSS blink). */
export function Eyes({ mood, look }: { mood: TalMood; look: TalLook }) {
  const down = look === 'down';
  if (look === 'bliss' && mood === 'neutral') {
    return (
      <>
        <BlissEye />
        <Mirror>
          <BlissEye />
        </Mirror>
      </>
    );
  }
  if (mood === 'laugh') {
    return (
      <>
        <LaughEye />
        <Mirror>
          <LaughEye />
        </Mirror>
      </>
    );
  }
  if (mood === 'shock' || mood === 'frenzy') {
    const wild = mood === 'frenzy';
    const dy = down ? 1 : 0;
    return (
      <g class="tal-blink">
        <WideEye wild={wild} dy={dy} big={wild ? 0.3 : 0} />
        <Mirror>
          <WideEye wild={wild} dy={dy} />
        </Mirror>
      </g>
    );
  }
  // neutral or smug: half-lidded; smug side-eyes the viewer's right
  const smug = mood === 'smug';
  const lid = (smug ? 0.6 : 0.15) + (down ? 0.35 : 0);
  const dx = smug ? 0.75 : 0;
  const dy = down ? 0.4 : 0;
  return (
    <g class="tal-blink">
      <HalfEye lid={lid} dx={dx} dy={dy} glow={down} />
      <Mirror>
        <HalfEye lid={lid} dx={-dx} dy={dy} glow={down} />
      </Mirror>
    </g>
  );
}

/** A thick, straight brow on the viewer's left. */
const BROW = 'M17.8,24.1 C18.6,23.1 21.8,22.6 27.2,22.4 C27.9,22.9 28,24.2 27.4,24.8 C22.6,24.6 19.6,24.8 18.2,25.2 C17.7,25 17.6,24.5 17.8,24.1 Z';

/** One brow, moved up by `up` and tilted by `tilt` degrees about its inner end (+ lifts the outer end). */
function Brow({ up = 0, tilt = 0, hair }: { up?: number; tilt?: number; hair: string }) {
  return <path d={BROW} fill={hair} transform={`translate(0 ${-up}) rotate(${tilt} 27.4 23.6)`} />;
}

/** [left, right] brow positions per mood, as { up, tilt }. */
const BROWS: Record<TalMood, [{ up: number; tilt: number }, { up: number; tilt: number }]> = {
  neutral: [
    { up: 0, tilt: 0 },
    { up: 0, tilt: 0 },
  ],
  laugh: [
    { up: 1.4, tilt: -5 },
    { up: 1.4, tilt: -5 },
  ],
  smug: [
    { up: -0.5, tilt: 3 },
    { up: 3, tilt: -9 },
  ],
  shock: [
    { up: 3.6, tilt: -7 },
    { up: 3.6, tilt: -7 },
  ],
  frenzy: [
    { up: 1.6, tilt: 13 },
    { up: 1.6, tilt: 13 },
  ],
};

/** Both brows for a mood. */
export function Brows({ mood, hair }: { mood: TalMood; hair: string }) {
  const [l, r] = BROWS[mood];
  return (
    <>
      <Brow {...l} hair={hair} />
      <Mirror>
        <Brow {...r} hair={hair} />
      </Mirror>
    </>
  );
}

/** The mouth for a mood, drawn over the beard (full lips, the top one mostly under the mustache). */
export function Mouth({ mood, look }: { mood: TalMood; look: TalLook }) {
  if (look === 'bliss' && mood === 'neutral') {
    return (
      <>
        <path d="M27,43.4 C28.6,45.8 31.4,45.8 33,43.4 C31.4,44.1 28.6,44.1 27,43.4 Z" fill={LIPS} />
        <path d="M25.6,42.2 C27.8,44.4 32.2,44.4 34.4,42.2" stroke={LIPS_LN} stroke-width="1.1" fill="none" stroke-linecap="round" />
      </>
    );
  }
  switch (mood) {
    case 'laugh':
      return (
        <>
          <path d="M24.4,45 C25.8,49.6 34.2,49.6 35.6,45" stroke={LIPS} stroke-width="1.7" fill="none" stroke-linecap="round" />
          <path
            d="M23.6,41.6 C24.4,49.8 35.6,49.8 36.4,41.6 C32.4,42.6 27.6,42.6 23.6,41.6 Z"
            fill={MOUTH}
            stroke={LIPS_LN}
            stroke-width="0.8"
            stroke-linejoin="round"
          />
          <path d="M24.3,42 C27.8,42.9 32.2,42.9 35.7,42 C35.6,43 35.3,43.6 35,43.9 C31.8,44.5 28.2,44.5 25,43.9 C24.7,43.6 24.4,43 24.3,42 Z" fill="#fff" />
          <path d="M26.6,47.5 C27.8,45.5 32.2,45.5 33.4,47.5 C31.8,48.6 28.2,48.6 26.6,47.5 Z" fill={TONGUE} />
        </>
      );
    case 'smug':
      return (
        <>
          <path d="M26.4,43.6 C28.2,46.2 32.6,45.6 34.4,42.6 C31.8,43.8 28.6,44.1 26.4,43.6 Z" fill={LIPS} />
          <path d="M28.6,44.9 q1.6,0.3 3.2,-0.4" stroke="#f1b2a6" stroke-width="0.55" fill="none" stroke-linecap="round" />
          <path d="M25.4,43 C28,44.1 32.2,43.6 35.2,41.4 C35.6,41.1 35.9,40.8 36,40.4" stroke={LIPS_LN} stroke-width="1.1" fill="none" stroke-linecap="round" />
        </>
      );
    case 'shock':
      return <ellipse cx="30" cy="44.8" rx="2.5" ry="3.3" fill={MOUTH} stroke={LIPS} stroke-width="1.5" />;
    case 'frenzy':
      return (
        <>
          <path d="M23.2,44 C24.8,49.4 35.2,49.4 36.8,44" stroke={LIPS} stroke-width="1.5" fill="none" stroke-linecap="round" />
          <path
            d="M22.2,41.2 C23.6,48.8 36.4,48.8 37.8,41.2 C33.2,42.6 26.8,42.6 22.2,41.2 Z"
            fill="#fff"
            stroke={LIPS_LN}
            stroke-width="0.9"
            stroke-linejoin="round"
          />
          <path
            d="M23,43.9 C27.4,45.1 32.6,45.1 37,43.9 M25.8,42.3 L26,46.2 M28.4,42.6 L28.4,47 M31.6,42.6 L31.6,47 M34.2,42.3 L34,46.2"
            stroke="#b9b1a8"
            stroke-width="0.5"
            fill="none"
          />
        </>
      );
    default:
      return (
        <>
          <path d="M25.8,42.9 C27.6,45.9 32.4,45.9 34.2,42.9 C32,43.6 28,43.6 25.8,42.9 Z" fill={LIPS} />
          <path d="M28.3,44.6 q1.7,0.45 3.4,0" stroke="#f1b2a6" stroke-width="0.6" fill="none" stroke-linecap="round" />
          <path d="M24.6,41.4 C27,43.5 33,43.5 35.4,41.4" stroke={LIPS_LN} stroke-width="1.1" fill="none" stroke-linecap="round" />
        </>
      );
  }
}

/** Cheek blush (above the beard line), stronger when he laughs or loses it. */
export function Blush({ mood }: { mood: TalMood }) {
  const o = mood === 'laugh' || mood === 'frenzy' ? 0.5 : 0.28;
  return (
    <>
      <ellipse cx="19.6" cy="33.6" rx="2.5" ry="1.3" fill="#e0806a" opacity={o} />
      <ellipse cx="40.4" cy="33.6" rx="2.5" ry="1.3" fill="#e0806a" opacity={o} />
    </>
  );
}

/** Per-mood extras on top of the face: tears of joy, a smug glint, a jolt, sweat and flush. */
export function MoodExtras({ mood }: { mood: TalMood }) {
  switch (mood) {
    case 'laugh':
      return (
        <>
          <Drop x={17.4} y={31.6} s={0.75} />
          <Drop x={42.6} y={31.6} s={0.75} />
        </>
      );
    case 'smug':
      return <Sparkle x={47.2} y={16.4} r={2.4} fill="#fff6c4" />;
    case 'shock':
      return (
        <Pair>
          <path d="M8.6,9.4 l-3,-2.4 M6.8,14.2 l-3.6,-0.8 M11.6,5.6 l-1.8,-3" stroke="#fff" stroke-width="1.1" stroke-linecap="round" />
        </Pair>
      );
    case 'frenzy':
      return (
        <>
          <path d="M17,33.8 l1.3,-1.6 M18.9,34.2 l1.3,-1.6 M20.8,34.6 l1.3,-1.6" stroke="#c8483f" stroke-width="0.7" stroke-linecap="round" opacity="0.8" />
          <path d="M39.2,34.6 l1.3,-1.6 M41.1,34.2 l1.3,-1.6 M43,33.8 l1.3,-1.6" stroke="#c8483f" stroke-width="0.7" stroke-linecap="round" opacity="0.8" />
          <g class="tal-sweat">
            <Drop x={47.4} y={17.6} s={1.25} fill="#bde8ff" stroke="#2b7bb9" />
          </g>
        </>
      );
    default:
      return null;
  }
}
