/** Party sounds, synthesised (see ui/juice). */
import { PENTA, buzz, noise, tone } from '../../ui/juice';

export function bookSound(): void {
  tone(PENTA[2], 0.06, 'square', 0.03);
  tone(PENTA[4], 0.09, 'square', 0.03, 0.05);
}

export function ticketSound(): void {
  tone(1500, 0.05, 'square', 0.025);
  tone(2000, 0.08, 'triangle', 0.03, 0.04);
  buzz(5);
}

export function barSound(): void {
  noise(0.07, 2600, 0.05, 0, 'highpass');
  tone(320, 0.12, 'sine', 0.05, 0.02, 1.8);
}

export function setupSound(): void {
  noise(0.12, 1800, 0.04, 0, 'highpass');
}

export function partyStartSound(): void {
  [0, 2, 4, 7].forEach((k, i) => tone(PENTA[k], 0.18, 'triangle', 0.05, i * 0.06));
  tone(55, 0.3, 'sine', 0.08, 0, 0.7);
  buzz([20, 30, 20]);
}

export function partyEndSound(): void {
  noise(0.35, 900, 0.03, 0, 'bandpass');
}

/** Ido drops the beat: a falling sweep into three kicks. */
export function djDropSound(): void {
  tone(880, 0.5, 'sawtooth', 0.03, 0, 0.12);
  [0.5, 0.75, 1].forEach((w) => tone(60, 0.18, 'sine', 0.12, w, 0.5));
  buzz([40, 210, 40, 210, 60]);
}

export function buySound(): void {
  tone(PENTA[3], 0.08, 'square', 0.03);
  tone(PENTA[6], 0.12, 'square', 0.03, 0.06);
}
