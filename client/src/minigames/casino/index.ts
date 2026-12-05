import type { GameDef } from '../gameDef';
import { CASINO_GLOBALS } from './config';
import { casinoModule } from './logic';
import { CasinoView } from './CasinoView';
import { HOW_TO } from './howto';

export const casinoGame: GameDef = {
  id: 'casino',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return casinoModule;
  },
  get globals() {
    return CASINO_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return CasinoView;
  },
};
