/** Battlestation sounds, synthesised (see ui/juice). */
import { buzz, noise, tone } from '../../ui/juice';

/** WiFi Surge: a dial-up handshake that turns into a rising whoosh. */
export function surgeSound(): void {
  [0, 1, 2, 3, 4].forEach((k) => tone(420 + k * 160, 0.09, 'square', 0.025, k * 0.06, 1.4));
  noise(0.6, 3000, 0.05, 0.3, 'highpass');
  buzz([20, 30, 20]);
}
