/** Law firm sounds, synthesised (see ui/juice). */
import { PENTA, buzz, noise, tone } from '../../ui/juice';

/** Ding-dong at the door. */
export function doorbellSound(): void {
  tone(988, 0.25, 'sine', 0.05);
  tone(784, 0.35, 'sine', 0.05, 0.22);
}

/** A quick pen scribble. */
export function signSound(): void {
  noise(0.06, 3200, 0.03, 0, 'bandpass');
  noise(0.05, 2600, 0.025, 0.07, 'bandpass');
  buzz(4);
}

/** The rubber stamp on the case file. */
export function fileSound(): void {
  tone(90, 0.12, 'sine', 0.1, 0, 0.6);
  noise(0.05, 600, 0.05);
}

export function gavelSound(): void {
  tone(160, 0.08, 'triangle', 0.08);
  tone(160, 0.08, 'triangle', 0.08, 0.14);
}

export function winSound(): void {
  [0, 2, 4, 7].forEach((k, i) => tone(PENTA[k], 0.16, 'triangle', 0.05, 0.25 + i * 0.07));
}

export function settleSound(): void {
  tone(PENTA[3], 0.18, 'triangle', 0.04, 0.25);
  tone(PENTA[1], 0.24, 'triangle', 0.04, 0.4);
}

/** "OBJECTION!": a brassy stab and a thump. */
export function objectionSound(): void {
  [220, 277, 330].forEach((f) => tone(f, 0.35, 'square', 0.035, 0, 1.05));
  tone(55, 0.3, 'sine', 0.12);
  noise(0.2, 1200, 0.05);
  buzz([60, 40, 120]);
}

export function buySound(): void {
  tone(PENTA[3], 0.08, 'square', 0.03);
  tone(PENTA[6], 0.12, 'square', 0.03, 0.06);
}
