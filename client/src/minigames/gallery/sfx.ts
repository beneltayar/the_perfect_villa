/** Gallery sounds, synthesised (see ui/juice). */
import { buzz, noise, tone } from '../../ui/juice';

/** Opening Night: two champagne glasses clink, then a murmur of applause. */
export function openingSound(): void {
  tone(2093, 0.4, 'sine', 0.05);
  tone(2637, 0.35, 'sine', 0.04, 0.09);
  for (let k = 0; k < 6; k++) noise(0.05, 1800 + Math.random() * 1200, 0.04, 0.35 + k * 0.07);
  buzz([15, 40, 15]);
}
