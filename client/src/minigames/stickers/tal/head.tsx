import type { OutfitId } from '../config';
import { Blush, Brows, Eyes, MoodExtras, Mouth } from './moods';
import { HeadWear } from './outfits';
import { BEARD, BEARD_HI, GLOW, HAIR, HAIR_HI, OUT, SKIN, SKIN_LN, SKIN_SH, type TalLook, type TalMood } from './palette';

/** The face: a little longer than the other friends', with room for the beard. */
const FACE = 'M30,9.4 C40.6,9.4 46.4,17.4 46.4,28.6 C46.4,41.2 39.6,52.4 30,52.4 C20.4,52.4 13.6,41.2 13.6,28.6 C13.6,17.4 19.4,9.4 30,9.4 Z';

/** The hair behind the head: swept back over the ears and falling to the jaw on both sides. */
const BACK_HAIR =
  'M18.4,44.6 C16.2,47.4 12.8,48.4 10.2,47 C11.6,44.6 11.2,41.6 10.2,39 C8.4,34 8.2,27 9.2,21 C10.8,10.8 18.8,3.6 30,3.4 C41.2,3.6 49.2,10.8 50.8,21 C51.8,27 51.6,34 49.8,39 C48.8,41.6 48.4,44.6 49.8,47 C47.2,48.4 43.8,47.4 41.6,44.6 Z';

/** The swept-back top: a high, combed-back mass with a soft M hairline. */
const FRONT_HAIR =
  'M14.2,25.4 C12.2,22 11.4,17.4 12.4,13.4 C14.4,6.4 21.4,2.6 30,2.6 C38.6,2.6 45.6,6.4 47.6,13.4 C48.6,17.4 47.8,22 45.8,25.4 C45.4,22.6 44.8,20.4 43.6,18.6 C42.4,16.6 40,15 36.8,14.2 C34.6,13.6 32.2,13.2 30,13.4 C27.8,13.2 25.4,13.6 23.2,14.2 C20,15 17.6,16.6 16.4,18.6 C15.2,20.4 14.6,22.6 14.2,25.4 Z';

/** A full, trimmed beard with the mustache, cut in a neat line across the cheeks. */
const BEARD_D =
  'M13.7,25 C13.4,34 14.4,42 18.2,47.2 C21.4,51.6 25.6,54.2 30,54.2 C34.4,54.2 38.6,51.6 41.8,47.2 C45.6,42 46.6,34 46.3,25 L44.6,25.4 C44.8,30.4 44.2,34.4 42.2,37 C40.6,39 37.6,39.8 35.2,39.6 C33.6,38.8 31.6,38.4 30,38.8 C28.4,38.4 26.4,38.8 24.8,39.6 C22.4,39.8 19.4,39 17.8,37 C15.8,34.4 15.2,30.4 15.4,25.4 Z';
const BEARD_EDGE = 'M13.7,25 C13.4,34 14.4,42 18.2,47.2 C21.4,51.6 25.6,54.2 30,54.2 C34.4,54.2 38.6,51.6 41.8,47.2 C45.6,42 46.6,34 46.3,25';

/** Loose strands flying off when he's in a frenzy (drawn behind the hair, outlined so they read on dark). */
const WILD =
  'M22,5 C20.6,1.6 18,-0.6 15,-0.8 M26.4,3 C25.8,-0.6 26.8,-3.4 28.8,-5 M32,2.8 C33,-0.6 35.4,-2.6 38,-3 M37.4,4.4 C40,1.8 43,1.2 45.6,2.2 M11.6,18 C8.8,16.4 7.2,14 7,11.4 M48.4,18 C51.2,16.4 52.8,14 53,11.4 M10,26.4 C7.4,26.6 5.6,25.4 4.6,23.4 M50,26.4 C52.6,26.6 54.4,25.4 55.4,23.4';
function WildHair() {
  return (
    <g fill="none" stroke-linecap="round">
      <path d={WILD} stroke={OUT} stroke-width="2.6" />
      <path d={WILD} stroke={HAIR} stroke-width="1.3" />
    </g>
  );
}

/**
 * Tal's head in the shared 60-wide face box: hair swept back and tucked behind his ears, thick
 * straight brows, relaxed half-lidded brown eyes, a strong nose, a full trimmed beard and full lips.
 * Mood sets the face; outfit adds its head cue (beret, shades, crown, cheek sticker).
 */
export function TalHead({ mood, outfit, look = 'ahead' }: { mood: TalMood; outfit: OutfitId; look?: TalLook }) {
  return (
    <g class="tal-head">
      {mood === 'frenzy' && <WildHair />}
      <path d={BACK_HAIR} fill={HAIR} stroke={OUT} stroke-width="1" stroke-linejoin="round" />
      <path
        d="M12.2,38 C13,41 13,43.6 12.2,46 M47.8,38 C47,41 47,43.6 47.8,46"
        stroke={HAIR_HI}
        stroke-width="0.6"
        fill="none"
        stroke-linecap="round"
        opacity="0.8"
      />
      {/* ears, in front of the tucked hair */}
      <ellipse cx="13.3" cy="30.8" rx="3.4" ry="5.6" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <ellipse cx="46.7" cy="30.8" rx="3.4" ry="5.6" fill={SKIN} stroke={OUT} stroke-width="1.2" />
      <path d="M12.6,28 q1.5,2.5 0.6,5.4 M47.4,28 q-1.5,2.5 -0.6,5.4" stroke={SKIN_SH} stroke-width="1" fill="none" stroke-linecap="round" />
      <path d={FACE} fill={SKIN} stroke={OUT} stroke-width="1.3" />
      <Blush mood={mood} />
      {look === 'down' && (
        <>
          <ellipse cx="30" cy="37.4" rx="16" ry="10" fill={GLOW} opacity="0.07" />
          <ellipse cx="30" cy="37.8" rx="12" ry="7.2" fill={GLOW} opacity="0.07" />
          <ellipse cx="30" cy="38" rx="8.4" ry="4.8" fill={GLOW} opacity="0.08" />
        </>
      )}
      {/* the beard and mustache */}
      <path d={BEARD_D} fill={BEARD} />
      <path d={BEARD_EDGE} stroke={OUT} stroke-width="1.1" fill="none" />
      <path
        d="M18.6,41.4 q1,2.8 0.6,5.4 M23.4,47.4 q0.8,2.2 0.2,4.4 M36.6,47.4 q-0.8,2.2 -0.2,4.4 M41.4,41.4 q-1,2.8 -0.6,5.4 M16.2,31 q0.4,2.6 0,5 M43.8,31 q-0.4,2.6 0,5"
        stroke={BEARD_HI}
        stroke-width="0.85"
        fill="none"
        stroke-linecap="round"
      />
      <path d="M23.4,41.8 C25.4,40.1 28.2,40 30,40.7 C31.8,40 34.6,40.1 36.6,41.8" stroke={BEARD_HI} stroke-width="0.8" fill="none" stroke-linecap="round" />
      {/* a strong nose that rests on the mustache */}
      <path d="M26,35.6 C25,37 25.8,38.6 27.6,38.2 C28.4,39 31.6,39 32.4,38.2 C34.2,38.6 35,37 34,35.6 Z" fill={SKIN} />
      <path
        d="M28.3,28.4 C28,31.6 27,34.2 26,35.6 C25,37 25.8,38.6 27.6,38.2 C28.4,39 31.6,39 32.4,38.2 C34.2,38.6 35,37 34,35.6"
        stroke={SKIN_LN}
        stroke-width="1.1"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M27.5,37.3 q0.8,-0.6 1.6,0 M30.9,37.3 q0.8,-0.6 1.6,0" stroke={SKIN_LN} stroke-width="0.75" fill="none" stroke-linecap="round" />
      <ellipse cx="30.6" cy="35.9" rx="1.2" ry="0.75" fill="#fff" opacity="0.28" />
      <Mouth mood={mood} look={look} />
      <Eyes mood={mood} look={look} />
      <path d={FRONT_HAIR} fill={HAIR} stroke={OUT} stroke-width="1" stroke-linejoin="round" />
      {/* comb lines: straight back on top, swept round towards the ears at the sides */}
      <path
        d="M19.8,16.6 C17.4,13.4 15.2,11.8 12.8,12 M24.6,14 C23,10.6 21,8.6 18.6,7.6 M30,13.4 C29.8,10 30,7 30.6,4 M35.4,14 C37,10.6 39,8.6 41.4,7.6 M40.2,16.6 C42.6,13.4 44.8,11.8 47.2,12"
        stroke={HAIR_HI}
        stroke-width="0.7"
        fill="none"
        stroke-linecap="round"
        opacity="0.75"
      />
      <path d="M23.4,6.6 C26.8,5 33.2,5 36.6,6.6" stroke="#5c4739" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.75" />
      <Brows mood={mood} hair={HAIR} />
      <MoodExtras mood={mood} />
      <HeadWear outfit={outfit} mood={mood} />
    </g>
  );
}
