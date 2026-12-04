import type { MinigameId } from '../content/roster';
import type { MinigameModule } from '../engine/types';
import { games } from './games';

// A function (not a top-level constant) so import cycles resolve lazily.
export function getModules(): MinigameModule[] {
  return games().map((g) => g.module);
}

export function getModule(id: MinigameId): MinigameModule | undefined {
  return getModules().find((m) => m.id === id);
}
