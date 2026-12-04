/** Bar sounds, synthesised (see ui/juice). */
import { PENTA, buzz, noise, tone } from '../../ui/juice';

export function pickSound(): void {
  tone(660, 0.06, 'sine', 0.05, 0, 1.3);
}

/** A cushion thump. */
export function seatSound(match: boolean): void {
  tone(130, 0.14, 'sine', 0.09, 0, 0.7);
  noise(0.1, 300, 0.07, 0, 'lowpass');
  if (match) {
    tone(PENTA[2], 0.12, 'triangle', 0.06, 0.06);
    tone(PENTA[4], 0.16, 'triangle', 0.06, 0.13);
  }
}

/** Water bubbling in the base. */
export function serveSound(): void {
  for (let k = 0; k < 6; k++) tone(220 + Math.random() * 260, 0.07, 'sine', 0.05, k * 0.06, 1.8);
  buzz(10);
}

export function wrongSound(): void {
  tone(200, 0.12, 'square', 0.03);
  tone(150, 0.18, 'square', 0.03, 0.1);
  buzz([20, 30, 20]);
}

export function tipSound(big: boolean): void {
  tone(PENTA[5], 0.1, 'triangle', 0.06);
  tone(PENTA[7], 0.18, 'triangle', 0.06, 0.07);
  if (big) tone(PENTA[9], 0.22, 'triangle', 0.06, 0.14);
}

export function walkoutSound(): void {
  tone(330, 0.3, 'triangle', 0.04, 0, 0.6);
}

export function coalSound(): void {
  noise(0.25, 900, 0.07, 0, 'highpass');
  tone(90, 0.2, 'sine', 0.05, 0, 1.4);
}

/** Puff Puff Pass: the hookah bubbles, then a long exhale. */
export function passSound(): void {
  for (let k = 0; k < 5; k++) tone(180 + Math.random() * 120, 0.08, 'sine', 0.05, k * 0.09, 1.8);
  noise(0.8, 900, 0.05, 0.45, 'lowpass');
  buzz([20, 20, 20]);
}
