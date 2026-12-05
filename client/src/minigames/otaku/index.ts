import type { GameDef } from '../gameDef';
import { OTAKU_GLOBALS } from './config';
import { otakuModule } from './logic';
import { OtakuView } from './OtakuView';
import { HOW_TO } from './howto';

export const otakuGame: GameDef = {
  id: 'otaku',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return otakuModule;
  },
  get globals() {
    return OTAKU_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return OtakuView;
  },
};
