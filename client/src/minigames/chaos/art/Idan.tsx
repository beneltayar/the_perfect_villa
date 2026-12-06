import { ARENAS } from '../config';

// Always `new URL(..., import.meta.url)` with the path written out, never a static import or
// import.meta.glob: Vite needs the literal, and the sim and the tests load this folder in Node.
const BASE = new URL('./idan/base.webp', import.meta.url).href;
const CHEW = new URL('./idan/chew.webp', import.meta.url).href;
const SHOUT = new URL('./idan/shout.webp', import.meta.url).href;
/** What he wears in each arena after the first (where he is as his friend drew him). */
const FIT = [
  null,
  new URL('./idan/fit-1.webp', import.meta.url).href,
  new URL('./idan/fit-2.webp', import.meta.url).href,
  new URL('./idan/fit-3.webp', import.meta.url).href,
  new URL('./idan/fit-4.webp', import.meta.url).href,
];
/** His moustache: a strong one from the army on. */
const TASH = [
  null,
  new URL('./idan/tash-1.webp', import.meta.url).href,
  new URL('./idan/tash-2.webp', import.meta.url).href,
  new URL('./idan/tash-3.webp', import.meta.url).href,
  new URL('./idan/tash-4.webp', import.meta.url).href,
];
/** In tier 2 it grows into a beard, and then a bigger one. */
const BEARD = [null, null, null, new URL('./idan/beard-1.webp', import.meta.url).href, new URL('./idan/beard-2.webp', import.meta.url).href];

export type IdanMood = 'calm' | 'chew' | 'shout';

const layer = (src: string, cls = '') => <i class={cls} style={{ backgroundImage: `url(${src})` }} />;

/**
 * Idan, as a friend once drew him in blue pen: only the pen lines of his head, chest and arms, cut
 * out of the page and come to life. Every picture is a strip of three frames of the same lines,
 * each bent a little differently, and the CSS steps through them, so he never quite holds still.
 * Everything else is a see-through strip laid over the first: the arena's clothes (coloured in
 * with a marker), a beard, the mouth opening mid-bite, the jaw dropping and the brows coming down
 * while the Send button burns, and on top a pen-scribbled moustache. The mood strips stay in the
 * page (hidden), so a bite never waits for a download.
 */
export function Idan({ arena = 'class', mood = 'calm' }: { arena?: string; mood?: IdanMood }) {
  const i = Math.max(0, ARENAS.findIndex((a) => a.id === arena));
  const fit = FIT[i];
  const beard = BEARD[i];
  const tash = TASH[i];
  return (
    <div class={'chs-doodle ' + mood} role="img" aria-label="Idan, a blue pen doodle come to life">
      {layer(BASE)}
      {fit && layer(fit)}
      {beard && layer(beard)}
      {layer(CHEW, 'chs-l-chew')}
      {layer(SHOUT, 'chs-l-shout')}
      {tash && layer(tash)}
    </div>
  );
}
