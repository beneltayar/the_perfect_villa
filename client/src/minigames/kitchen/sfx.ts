/** Kitchen sounds, synthesised (see ui/juice). */
import { PENTA, buzz, noise, tone } from '../../ui/juice';

/** A leaf slaps onto the board. */
export function leafSound(): void {
  noise(0.05, 1800, 0.035, 0, 'lowpass');
}

/** A torn leaf goes in the bin. */
export function binSound(): void {
  noise(0.08, 900, 0.03);
}

/** The filling plops in. */
export function spoonSound(): void {
  tone(220, 0.08, 'sine', 0.05, 0, 0.6);
}

/** A side folds over. */
export function foldSound(): void {
  noise(0.03, 2600, 0.03, 0, 'bandpass');
}

/** One turn of the roll: higher when it's on the beat. */
export function turnSound(onBeat: boolean): void {
  tone(onBeat ? PENTA[5] : PENTA[1], 0.07, 'triangle', 0.04);
  if (onBeat) buzz(8);
}

/** A finished roll: a little fanfare for a Perfect, a pop for a burst. */
export function rollSound(grade: string): void {
  if (grade === 'perfect') [0, 4, 7].forEach((k, i) => tone(PENTA[k], 0.12, 'triangle', 0.045, i * 0.06));
  else if (grade === 'good') tone(PENTA[4], 0.12, 'triangle', 0.04);
  else if (grade === 'loose') tone(PENTA[2], 0.12, 'sine', 0.035);
  else {
    noise(0.18, 600, 0.05);
    buzz(40);
  }
}

/** "Kapara!": five Perfects in a row. */
export function kaparaSound(): void {
  [0, 2, 4, 7, 9].forEach((k, i) => tone(PENTA[k], 0.14, 'triangle', 0.05, i * 0.06));
  buzz([20, 20, 40]);
}

/** The lid goes on and the pot starts to bubble. */
export function cookSound(): void {
  noise(0.4, 300, 0.03, 0, 'lowpass');
  tone(110, 0.3, 'sine', 0.03, 0.05, 0.8);
}

/** The pot is ready: a kitchen timer ding. */
export function dingSound(): void {
  tone(1320, 0.4, 'sine', 0.03);
}

/** The flip: a whoosh, then a thump (and a chime when it's clean). */
export function flipSound(clean: boolean): void {
  noise(0.15, 1200, 0.04, 0, 'bandpass');
  tone(90, 0.12, 'sine', 0.06, 0.13);
  if (clean) [4, 7].forEach((k, i) => tone(PENTA[k], 0.2, 'triangle', 0.045, 0.2 + i * 0.08));
}

/** A recipe passed the tasting. */
export function tastedSound(): void {
  [0, 2, 4, 7, 9].forEach((k, i) => tone(PENTA[k], 0.18, 'triangle', 0.05, i * 0.08));
  buzz([30, 30, 60]);
}

export function tasteFailSound(): void {
  tone(PENTA[3], 0.18, 'triangle', 0.04);
  tone(PENTA[0], 0.26, 'triangle', 0.04, 0.16);
}

/** Friday Rush: candles and a crowd at the door. */
export function rushSound(): void {
  [262, 330, 392, 523].forEach((f, i) => tone(f, 0.7, 'triangle', 0.03, i * 0.08));
  buzz([40, 30, 80]);
}

export function buySound(): void {
  tone(PENTA[3], 0.08, 'square', 0.03);
  tone(PENTA[6], 0.12, 'square', 0.03, 0.06);
}
