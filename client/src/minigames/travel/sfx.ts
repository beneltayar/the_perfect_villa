/** Travel agency sounds, synthesised (see ui/juice). */
import { PENTA, buzz, noise, tone } from '../../ui/juice';

/** A tourist hops in: a soft seat thump. */
export function boardSound(): void {
  tone(140, 0.07, 'sine', 0.06, 0, 0.7);
}

/** The engine turns over and pulls away. */
export function departSound(): void {
  tone(70, 0.5, 'sawtooth', 0.025, 0, 1.6);
  noise(0.35, 400, 0.03, 0.05);
}

/** The camera shutter. */
export function shutterSound(): void {
  noise(0.03, 5000, 0.05, 0, 'bandpass');
  noise(0.04, 3000, 0.04, 0.06, 'bandpass');
  buzz(6);
}

/** A new species in the Field Guide. */
export function newSpeciesSound(): void {
  [0, 4, 7].forEach((k, i) => tone(PENTA[k], 0.14, 'triangle', 0.045, 0.08 + i * 0.07));
}

/** The jeep is back and the tourists pay. */
export function tripSound(): void {
  tone(PENTA[2], 0.1, 'triangle', 0.04);
  tone(PENTA[5], 0.16, 'triangle', 0.04, 0.08);
}

/** A destination is open. */
export function scoutedSound(): void {
  [0, 2, 4, 7, 9].forEach((k, i) => tone(PENTA[k], 0.18, 'triangle', 0.05, i * 0.08));
  buzz([30, 30, 60]);
}

export function scoutFailSound(): void {
  tone(PENTA[3], 0.18, 'triangle', 0.04);
  tone(PENTA[0], 0.26, 'triangle', 0.04, 0.16);
}

/** Golden Hour: a warm swell. */
export function goldenSound(): void {
  [262, 330, 392, 523].forEach((f, i) => tone(f, 0.9, 'sine', 0.03, i * 0.09));
  buzz([40, 30, 80]);
}

export function buySound(): void {
  tone(PENTA[3], 0.08, 'square', 0.03);
  tone(PENTA[6], 0.12, 'square', 0.03, 0.06);
}
