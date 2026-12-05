import type { GameDef } from '../gameDef';
import { FARM_GLOBALS } from './config';
import { farmModule } from './logic';
import { FarmView } from './FarmView';
import { HOW_TO } from './howto';

export const farmGame: GameDef = {
  id: 'farm',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return farmModule;
  },
  get globals() {
    return FARM_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return FarmView;
  },
};
