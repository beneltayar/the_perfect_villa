/**
 * The 📦 Leaked pack: the group's real stickers (the repo owner approved them for this public repo).
 * Ordered tame to wild; slot i costs leakCost(i). Each `new URL(…, import.meta.url)` must stay a
 * literal so Vite bundles the file (and the sim, which loads this under Node, never reads it).
 * Never use import.meta.glob or a static .webp import here: the sim would crash.
 */
export interface LeakedSticker {
  src: string;
  /** What it says or shows, in English (alt text; the sticker itself is in Hebrew). */
  alt: string;
}

export const LEAKED: LeakedSticker[] = [
  { src: new URL('./leaked/01.webp', import.meta.url).href, alt: '"No cabbage?"' },
  { src: new URL('./leaked/02.webp', import.meta.url).href, alt: '"Cyber" (bubble bath edition)' },
  { src: new URL('./leaked/03.webp', import.meta.url).href, alt: 'Tortoise mode' },
  { src: new URL('./leaked/04.webp', import.meta.url).href, alt: 'I choose you!' },
  { src: new URL('./leaked/05.webp', import.meta.url).href, alt: '"When the landlord asks to turn off the techno"' },
  { src: new URL('./leaked/06.webp', import.meta.url).href, alt: '"Living the dream" (Skuchi)' },
  { src: new URL('./leaked/07.webp', import.meta.url).href, alt: 'Island Boys' },
  { src: new URL('./leaked/08.webp', import.meta.url).href, alt: '"Ligma Balls"' },
  { src: new URL('./leaked/09.webp', import.meta.url).href, alt: 'Gym selfie, campaign edition' },
  { src: new URL('./leaked/10.webp', import.meta.url).href, alt: 'Lei and fresh nails' },
  { src: new URL('./leaked/11.webp', import.meta.url).href, alt: '"Little sausage"' },
  { src: new URL('./leaked/12.webp', import.meta.url).href, alt: '"Fans only"' },
  { src: new URL('./leaked/13.webp', import.meta.url).href, alt: 'Niqab, keffiyeh and a moustache' },
  { src: new URL('./leaked/14.webp', import.meta.url).href, alt: '"Lick me, daddy"' },
  { src: new URL('./leaked/15.webp', import.meta.url).href, alt: '"The committee has reviewed your size…"' },
];
