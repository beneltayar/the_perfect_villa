/**
 * Sticker Factory sounds, synthesised (see ui/juice). None of them copies a real messaging app's tones.
 *
 * Tal's phone has three ringer modes: normal (sound and vibration), vibrate (vibration only) and
 * silent (neither). Sound on or off is the whole game's setting (ui/juice); which quiet mode it is
 * belongs to the factory.
 */
import { PENTA, buzz as vibrate, noise, setSound, soundOn, tone } from '../../../ui/juice';

export type Ringer = 'normal' | 'vibrate' | 'silent';
export const RINGERS: Ringer[] = ['normal', 'vibrate', 'silent'];
const QUIET_KEY = 'perfect-villa:stk-quiet';

/** The mode the phone is in. */
export function ringer(): Ringer {
  if (soundOn()) return 'normal';
  try {
    return localStorage.getItem(QUIET_KEY) === 'silent' ? 'silent' : 'vibrate';
  } catch {
    return 'vibrate';
  }
}

export function setRinger(mode: Ringer): void {
  setSound(mode === 'normal');
  try {
    if (mode !== 'normal') localStorage.setItem(QUIET_KEY, mode);
  } catch {
    /* storage unavailable */
  }
  if (mode === 'vibrate') vibrate([60, 40, 60, 40, 120]);
}

/** Vibration, unless the phone is on silent. */
function buzz(pattern: number | number[]): void {
  if (ringer() !== 'silent') vibrate(pattern);
}

/** A sticker sent; `streak` counts quick sends in a row (climbs a pentatonic ladder, then trills). */
export function sendSound(streak: number): void {
  const i = streak < PENTA.length ? streak : PENTA.length - 2 + (streak % 2);
  tone(PENTA[i] / 2, 0.07, 'sine', 0.07, 0, 1.6);
  buzz(6);
}

/** The Sticker Bot or the AI sent one: a soft blip, no vibration (there are far too many). */
export function botSound(): void {
  tone(PENTA[3] / 2 + Math.random() * 30, 0.05, 'sine', 0.035, 0, 1.5);
}

/** "⏩ Forwarded many times" (×5): a sparkly arpeggio. */
export function critSound(): void {
  [5, 7, 10].forEach((n, i) => tone(PENTA[n], 0.14, 'triangle', 0.05, i * 0.055));
  buzz([15, 30, 25]);
}

/** A message lands in the chat: two soft blips. */
export function messageSound(): void {
  tone(587, 0.06, 'triangle', 0.035);
  tone(880, 0.08, 'triangle', 0.03, 0.075);
}

/** A new sticker finishes loading: a thunk, then a chime. */
export function madeSound(): void {
  tone(120, 0.14, 'sine', 0.12, 0, 0.5);
  tone(PENTA[7], 0.3, 'triangle', 0.045, 0.12);
  buzz([20, 30, 40]);
}

/** Spam Session starts: a rising sweep. */
export function spamSound(): void {
  tone(220, 0.45, 'triangle', 0.05, 0, 3.2);
  tone(PENTA[6], 0.16, 'triangle', 0.04, 0.46);
  buzz([30, 40, 30, 40, 80]);
}

/** The leak: a TV-news sting (two chords and a drum, never a siren). */
export function leakSound(): void {
  [294, 370, 440].forEach((f) => tone(f, 0.16, 'triangle', 0.04));
  [330, 415, 494].forEach((f) => tone(f, 0.8, 'triangle', 0.04, 0.24));
  tone(73, 0.7, 'sine', 0.14, 0.24, 0.85);
  noise(0.2, 150, 0.06, 0.24, 'lowpass');
  buzz([80, 60, 200]);
}

/** Something bought. */
export function buySound(): void {
  tone(PENTA[4], 0.07, 'triangle', 0.05);
  tone(PENTA[7], 0.15, 'triangle', 0.05, 0.065);
  buzz(10);
}
