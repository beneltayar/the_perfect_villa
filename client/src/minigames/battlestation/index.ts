import type { GameDef } from '../gameDef';
import { BS_GLOBALS } from './config';
import { battlestationModule } from './logic';
import { BattlestationView } from './BattlestationView';

export const battlestationGame: GameDef = {
  id: 'battlestation',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return battlestationModule;
  },
  get globals() {
    return BS_GLOBALS;
  },
  get View() {
    return BattlestationView;
  },
};
