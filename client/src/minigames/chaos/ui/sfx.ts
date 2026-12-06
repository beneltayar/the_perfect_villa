/**
 * Chaos Factory sounds, synthesised (see ui/juice): soft pops and plucks on the game's five-note
 * scale, nothing harsh, because Send gets hammered several times a second. A sound must never
 * break the game: every call is guarded.
 */
import { PENTA, buzz, noise, tone } from '../../../ui/juice';

function safe(fn: () => void): void {
  try {
    fn();
  } catch {
    /* no audio: carry on */
  }
}

const note = (i: number): number => PENTA[Math.max(0, Math.min(PENTA.length - 1, Math.round(i)))];

/**
 * A press on Send: a wet little pop. The fuller the button, the higher it pops (`juice` is 0 to
 * 1); on fire it rings at the top of the scale.
 */
export const pressSound = (juice: number, fire: boolean): void =>
  safe(() => {
    if (fire) {
      tone(note(8 + Math.floor(Math.random() * 3)), 0.07, 'triangle', 0.045, 0, 1.25);
      tone(note(4) / 2, 0.05, 'sine', 0.05, 0, 1.5);
    } else tone(note(juice * 8) / 2, 0.06, 'sine', 0.065, 0, 1.6);
    buzz(4);
  });

/** Idan ate one by himself: a low "nom", no vibration. */
export const munchSound = (): void =>
  safe(() => {
    const f = 150 + Math.random() * 30;
    tone(f, 0.05, 'sine', 0.03, 0, 0.8);
    tone(f * 0.9, 0.06, 'sine', 0.026, 0.08, 0.75);
  });

/** A tap on the phone with nothing in the fridge: a hollow knock. */
export const emptySound = (): void =>
  safe(() => {
    tone(110, 0.09, 'sine', 0.07, 0, 0.6);
    buzz(12);
  });

/** A shelf just ran out: two notes going down. */
export const outSound = (): void =>
  safe(() => {
    tone(note(5), 0.09, 'triangle', 0.04);
    tone(note(2), 0.16, 'triangle', 0.04, 0.1);
  });

/** Restocked: it lands on the shelf, and a little ding. */
export const deliverySound = (): void =>
  safe(() => {
    tone(140, 0.07, 'sine', 0.08, 0, 0.6);
    tone(note(6), 0.07, 'triangle', 0.045, 0.05);
    tone(note(9), 0.14, 'triangle', 0.045, 0.11);
    buzz(14);
  });

/** Bought something. */
export const buySound = (): void =>
  safe(() => {
    tone(note(4), 0.08, 'triangle', 0.05);
    tone(note(6), 0.12, 'triangle', 0.05, 0.07);
  });

/** The right item at a shop, and a wrong one. */
export const rightSound = (): void =>
  safe(() => {
    tone(note(5), 0.07, 'triangle', 0.05);
    tone(note(8), 0.12, 'triangle', 0.05, 0.07);
  });
export const wrongSound = (): void =>
  safe(() => {
    tone(196, 0.1, 'triangle', 0.045, 0, 0.8);
    tone(156, 0.16, 'triangle', 0.04, 0.09, 0.8);
    buzz(25);
  });

/** The camera whips round to the next shop: a short whoosh. */
export const whipSound = (): void =>
  safe(() => {
    noise(0.2, 1500, 0.05);
    tone(260, 0.2, 'sine', 0.03, 0, 2.6);
  });

/** Found at the last shop and into the fridge: a little fanfare. */
export const foundSound = (): void =>
  safe(() => {
    [4, 6, 8, 11].forEach((n, i) => tone(note(n), 0.14, 'triangle', 0.055, i * 0.07));
    buzz([15, 30, 40]);
  });

/** The Send button catches fire: a whoosh, a thump and a chord going up. */
export const sessionSound = (): void =>
  safe(() => {
    noise(0.4, 420, 0.09, 0, 'lowpass');
    tone(82, 0.32, 'sine', 0.13, 0, 0.6);
    [5, 7, 10].forEach((n, i) => tone(note(n), 0.2, 'triangle', 0.05, 0.03 + i * 0.06));
    buzz([30, 30, 60]);
  });

/** The fire went out: it sighs. */
export const fireOutSound = (): void =>
  safe(() => {
    noise(0.3, 260, 0.05, 0, 'lowpass');
    tone(note(4), 0.22, 'sine', 0.04, 0, 0.5);
  });

/** A line lands in the group while it burns. */
export const chatSound = (): void =>
  safe(() => {
    tone(587, 0.05, 'triangle', 0.022);
    tone(880, 0.07, 'triangle', 0.02, 0.06);
  });

/** "Yoamashit...": three notes that trail off downwards. */
export const lineSound = (): void =>
  safe(() => {
    tone(196, 0.12, 'triangle', 0.05, 0, 0.92);
    tone(175, 0.12, 'triangle', 0.045, 0.13, 0.92);
    tone(147, 0.3, 'triangle', 0.04, 0.26, 0.7);
  });
