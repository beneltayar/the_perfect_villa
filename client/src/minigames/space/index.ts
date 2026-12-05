import type { GameDef } from '../gameDef';
import { SPACE_GLOBALS } from './config';
import { spaceModule } from './logic';
import { SpaceView } from './SpaceView';
import { HOW_TO } from './howto';

export const spaceGame: GameDef = {
  id: 'space',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return spaceModule;
  },
  get globals() {
    return SPACE_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return SpaceView;
  },
};
