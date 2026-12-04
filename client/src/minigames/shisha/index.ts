import type { GameDef } from '../gameDef';
import { SHISHA_GLOBALS } from './config';
import { shishaModule } from './logic';
import { ShishaView } from './ShishaView';

export const shishaGame: GameDef = {
  id: 'shisha',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return shishaModule;
  },
  get globals() {
    return SHISHA_GLOBALS;
  },
  get View() {
    return ShishaView;
  },
};
