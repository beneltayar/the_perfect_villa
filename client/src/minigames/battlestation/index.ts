import type { GameDef } from '../gameDef';
import { BS_GLOBALS } from './config';
import { battlestationModule } from './logic';
import { BattlestationView } from './BattlestationView';
import { HOW_TO } from './howto';

export const battlestationGame: GameDef = {
  id: 'battlestation',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return battlestationModule;
  },
  get globals() {
    return BS_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return BattlestationView;
  },
};
