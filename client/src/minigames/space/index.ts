import type { GameDef } from '../gameDef';
import { SPACE_GLOBALS } from './config';
import { spaceModule } from './logic';
import { SpaceView } from './SpaceView';

export const spaceGame: GameDef = {
  id: 'space',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return spaceModule;
  },
  get globals() {
    return SPACE_GLOBALS;
  },
  get View() {
    return SpaceView;
  },
};
