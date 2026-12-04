import type { MinigameId } from '../content/roster';
import type { MinigameModule } from '../engine/types';
import { otakuModule } from './otaku/logic';
import { casinoModule } from './casino/logic';
import { battlestationModule } from './battlestation/logic';
import { influencerModule } from './influencer/logic';
import { galleryModule } from './gallery/logic';
import { farmModule } from './farm/logic';
import { shishaModule } from './shisha/logic';
import { spaceModule } from './space/logic';
import { partyModule } from './party/logic';
import { lawModule } from './law/logic';

// A function (not a top-level constant) so import cycles resolve lazily.
export function getModules(): MinigameModule[] {
  return [otakuModule, casinoModule, battlestationModule, influencerModule, galleryModule, farmModule, shishaModule, spaceModule, partyModule, lawModule];
}

export function getModule(id: MinigameId): MinigameModule | undefined {
  return getModules().find((m) => m.id === id);
}
