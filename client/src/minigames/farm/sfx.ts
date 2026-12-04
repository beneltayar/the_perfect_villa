/** Farm sounds, synthesised (see ui/juice). */
import { PENTA, buzz, noise, tone } from '../../ui/juice';

export function plantSound(): void {
  tone(300 + Math.random() * 80, 0.09, 'sine', 0.07, 0, 1.9);
  noise(0.05, 500, 0.05, 0, 'lowpass');
}

export function waterSound(): void {
  noise(0.25, 1600 + Math.random() * 800, 0.08);
  tone(900 + Math.random() * 300, 0.06, 'sine', 0.015, 0.05, 1.6);
}

/** A crunchy pick; every pick in one swipe climbs a note. */
export function harvestSound(combo: number): void {
  noise(0.07, 2600, 0.1, 0, 'highpass');
  tone(PENTA[Math.min(combo, PENTA.length - 1)], 0.15, 'triangle', 0.07, 0.02);
  buzz(8);
}

export function giantSound(): void {
  [0, 2, 4, 7, 9].forEach((n, k) => tone(PENTA[n], 0.2, 'triangle', 0.08, k * 0.06));
  buzz([30, 40, 60]);
}

export function comboSound(n: number): void {
  const top = Math.min(10, 4 + Math.floor(n / 3));
  [0, 2, 4, top].forEach((i, k) => tone(PENTA[i], 0.22, 'triangle', 0.07, k * 0.07));
}

export function munchSound(): void {
  [0, 0.12, 0.24].forEach((t) => noise(0.07, 1300 + Math.random() * 600, 0.12, t));
}

export function digSound(): void {
  tone(150, 0.12, 'square', 0.03, 0, 0.5);
  noise(0.12, 350, 0.08, 0, 'lowpass');
}

export function clunkSound(): void {
  tone(240, 0.1, 'square', 0.03, 0, 0.6);
  noise(0.3, 1700, 0.05, 0.08);
}

/** Cabbage Rain: a rumble of thunder, then the downpour. */
export function rainSound(): void {
  tone(55, 0.7, 'sine', 0.12, 0, 0.6);
  noise(0.5, 180, 0.08, 0, 'lowpass');
  noise(1.6, 2400, 0.05, 0.25);
  buzz([40, 30, 60]);
}
