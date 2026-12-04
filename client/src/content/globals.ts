import type { GlobalUpgradeDef } from '../engine/types';
import { games } from '../minigames/games';

let cache: GlobalUpgradeDef[] | null = null;

/** Every global upgrade from every mini game (read lazily: the games import the engine). */
export function allGlobals(): GlobalUpgradeDef[] {
  return (cache ??= games().flatMap((g) => g.globals));
}
