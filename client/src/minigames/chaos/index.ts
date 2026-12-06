import type { GameDef } from '../gameDef';
import { stageUnlocking } from '../../engine/hub';
import type { GameState } from '../../engine/state';
import { CHAOS_GLOBALS } from './config';
import { canBuy, chaosModule, nextArena, nextBulk, nextChannel, nextTiv, nextWord, tierOf, upgReady, type NextRung } from './logic';
import { ChaosView } from './ChaosView';
import { HOW_TO } from './howto';
import { TUT } from './lines';

const climbable = (s: GameState, next: NextRung | null): boolean => !!next && next.tier <= tierOf(s) && canBuy(s, next.cost);

export const chaosGame: GameDef = {
  id: 'chaos',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return chaosModule;
  },
  get globals() {
    return CHAOS_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return ChaosView;
  },
  tutorial: [
    {
      id: 'chaos-find',
      get text() {
        return TUT.find(stageUnlocking('chaos') + 1);
      },
      targets: ['nav-map', 'map-chaos', 'chs-next'],
      view: 'chaos',
      done: (s) => !!s.games.chaos.draft || Object.keys(s.games.chaos.owned).length > 0,
    },
    {
      id: 'chaos-stock',
      text: TUT.stock,
      targets: ['chs-find'],
      view: 'chaos',
      done: (s) => Object.keys(s.games.chaos.owned).length > 0,
    },
    {
      id: 'chaos-spam',
      text: TUT.spam,
      targets: ['chs-send'],
      view: 'chaos',
      done: (s) => s.games.chaos.fires > 0,
    },
    {
      id: 'chaos-reorder',
      text: TUT.reorder,
      targets: ['chs-out'],
      view: 'chaos',
      done: (s) => s.games.chaos.orders > 0,
    },
  ],
  // Upgrades tab: Bulking Season, the arenas, Channel 14, Tiv Taam, the words and the rest. (Protein per Serving lives on the Fridge screen.)
  upgradesReady: (s) =>
    climbable(s, nextBulk(s)) || climbable(s, nextArena(s)) || climbable(s, nextChannel(s)) || climbable(s, nextTiv(s)) || climbable(s, nextWord(s)) || upgReady(s),
};
