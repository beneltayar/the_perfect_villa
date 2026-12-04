import type { GameDef } from '../gameDef';
import { INFL_GLOBALS } from './config';
import { influencerModule } from './logic';
import { InfluencerView } from './InfluencerView';

export const influencerGame: GameDef = {
  id: 'influencer',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return influencerModule;
  },
  get globals() {
    return INFL_GLOBALS;
  },
  get View() {
    return InfluencerView;
  },
};
