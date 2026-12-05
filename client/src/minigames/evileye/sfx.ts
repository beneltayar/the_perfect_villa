/** Evil eye sounds, synthesised (see ui/juice). */
import { PENTA, buzz, noise, tone } from '../../ui/juice';

/** A pinch of salt onto the burner. */
export function pinchSound(): void {
  noise(0.06, 5200, 0.03, 0, 'highpass');
}

/** The salt circle closes (or doesn't). */
export function circleSound(closed: boolean): void {
  noise(0.25, 3800, 0.025, 0, 'bandpass');
  if (closed) tone(PENTA[6], 0.2, 'sine', 0.035, 0.2);
}

/** A grain pops off the hot burner. */
export function crackleSound(): void {
  noise(0.025, 4200, 0.04, 0, 'bandpass');
}

/** Caught it, or it landed as a black spot. */
export function catchSound(caught: boolean): void {
  if (caught) {
    tone(PENTA[5], 0.06, 'triangle', 0.04);
    buzz(6);
  } else tone(140, 0.1, 'sine', 0.04, 0, 0.6);
}

/** The dybbuk laughs at you. */
export function fooledSound(): void {
  tone(180, 0.18, 'sawtooth', 0.03, 0, 0.6);
  tone(150, 0.2, 'sawtooth', 0.03, 0.16, 0.6);
  buzz(30);
}

/** A card picked: the grade of the reading. */
export function readSound(grade: string): void {
  if (grade === 'clear') [0, 4, 7].forEach((k, i) => tone(PENTA[k], 0.12, 'triangle', 0.045, i * 0.06));
  else if (grade === 'cloudy') tone(PENTA[4], 0.12, 'triangle', 0.04);
  else noise(0.18, 600, 0.05);
}

/** Down the toilet: three flushes. */
export function pourSound(): void {
  [0, 0.12, 0.24].forEach((t) => noise(0.12, 700, 0.035, t, 'lowpass'));
}

/** "Tfu tfu tfu!" */
export function tfuSound(): void {
  [0, 0.11, 0.22].forEach((t) => noise(0.05, 2400, 0.05, t));
  tone(PENTA[7], 0.2, 'triangle', 0.04, 0.3);
}

/** Wedding Season: darbuka and a ululation. */
export function weddingSound(): void {
  [0, 0.15, 0.3, 0.38].forEach((t, i) => tone(i % 2 ? 260 : 110, 0.08, 'sine', 0.08, t, 0.5));
  for (let i = 0; i < 8; i++) tone(i % 2 ? 1240 : 1100, 0.06, 'sine', 0.025, 0.45 + i * 0.06);
  buzz([40, 30, 40]);
}

export function blessedSound(): void {
  [0, 2, 4, 7, 9].forEach((k, i) => tone(PENTA[k], 0.16, 'triangle', 0.045, i * 0.07));
}

export function buySound(): void {
  tone(PENTA[3], 0.08, 'square', 0.03);
  tone(PENTA[6], 0.12, 'square', 0.03, 0.06);
}
