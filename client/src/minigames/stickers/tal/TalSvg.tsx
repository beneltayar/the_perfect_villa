import type { OutfitId } from '../config';
import { TalHead } from './head';
import { Torso } from './outfits';
import type { TalMood, TalPose } from './palette';
import { AvocadoPose, TwoHandPose, TypingPose } from './poses';

export type { TalMood, TalPose } from './palette';

/**
 * Tal: dark hair swept back and tucked behind his ears, thick straight brows, relaxed half-lidded
 * brown eyes, a strong nose, a full trimmed beard and full lips, in one of his six Bolder Fashion
 * Choices. `head` (viewBox 0 -8 60 72) is his face plus the outfit's collar; `body`, `typing`,
 * `twohand` and `avocado` use 0 -8 60 88. The extra room on top is for the crown and wild hair.
 * No ids or <defs>, so any number of Tals can share a page. Optional CSS hooks: `.tal-blink`,
 * `.tal-thumbs`, `.tal-boa`, `.tal-crown`, `.tal-sequins`, `.tal-sweat` (styles in styles.css, `stk-tal-live`).
 */
export function TalSvg({ mood = 'neutral', outfit = 'tee', pose = 'head', cls = '' }: { mood?: TalMood; outfit?: OutfitId; pose?: TalPose; cls?: string }) {
  return (
    <svg class={'tal-svg ' + cls} viewBox={pose === 'head' ? '0 -8 60 72' : '0 -8 60 88'} aria-label="Tal" data-mood={mood} data-outfit={outfit} data-pose={pose}>
      {pose === 'avocado' ? (
        <AvocadoPose mood={mood} outfit={outfit} />
      ) : (
        <>
          <Torso outfit={outfit} full={pose !== 'head'} />
          <TalHead mood={mood} outfit={outfit} look={pose === 'typing' ? 'down' : 'ahead'} />
          {pose === 'typing' && <TypingPose outfit={outfit} />}
          {pose === 'twohand' && <TwoHandPose outfit={outfit} />}
        </>
      )}
    </svg>
  );
}
