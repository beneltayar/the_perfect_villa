/** Launch pad sounds, synthesised (see ui/juice). */
import { PENTA, buzz, noise, tone } from '../../ui/juice';

/** A short roar for every tap: lower and louder as the throttle opens. */
export function thrustSound(thr: number): void {
  noise(0.09, 260 + 500 * thr, 0.05 + 0.05 * thr, 0, 'lowpass');
  tone(70 + 60 * thr, 0.08, 'sawtooth', 0.02, 0, 0.8);
  buzz(6);
}

export function countdownBeep(final = false): void {
  tone(final ? 1320 : 880, final ? 0.25 : 0.09, 'square', 0.035);
}

export function liftoffSound(): void {
  noise(0.9, 400, 0.12, 0, 'lowpass');
  tone(60, 0.8, 'sawtooth', 0.04, 0, 1.6);
  buzz([30, 30, 60]);
}

export function cutoffSound(): void {
  tone(220, 0.25, 'triangle', 0.04, 0, 0.5);
}

export function landmarkSound(): void {
  tone(PENTA[4], 0.1, 'triangle', 0.05);
  tone(PENTA[7], 0.16, 'triangle', 0.05, 0.08);
}

export function recordSound(): void {
  [2, 4, 6, 8, 10].forEach((k, i) => tone(PENTA[k], 0.16, 'triangle', 0.06, i * 0.08));
  buzz([20, 40, 20, 40, 60]);
}

export function deploySound(): void {
  tone(1200, 0.06, 'sine', 0.05);
  tone(1600, 0.08, 'sine', 0.05, 0.07);
  tone(2400, 0.2, 'sine', 0.04, 0.14, 0.7);
}

export function chuteSound(): void {
  noise(0.18, 1400, 0.06, 0, 'highpass');
}

export function landSound(): void {
  noise(0.25, 300, 0.06, 0, 'lowpass');
}

export function partSound(): void {
  tone(PENTA[3], 0.08, 'square', 0.03);
  tone(PENTA[6], 0.12, 'square', 0.03, 0.06);
  noise(0.08, 2200, 0.04, 0.02, 'highpass');
}
