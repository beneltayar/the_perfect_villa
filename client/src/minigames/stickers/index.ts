import type { GameDef } from '../gameDef';
import { stageUnlocking } from '../../engine/hub';
import type { GameState } from '../../engine/state';
import { STICKERS_GLOBALS } from './config';
import { canBuy, nextFashion, nextOffice, nextPlan, stickersModule, tierOf, upgReady, type NextRung } from './logic';
import { StickersView } from './StickersView';

const climbable = (s: GameState, next: NextRung | null): boolean => !!next && next.tier <= tierOf(s) && canBuy(s, next.cost);

export const stickersGame: GameDef = {
  id: 'stickers',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return stickersModule;
  },
  get globals() {
    return STICKERS_GLOBALS;
  },
  get View() {
    return StickersView;
  },
  tutorial: [
    {
      id: 'stickers-new',
      get text() {
        return `Villa stage ${stageUnlocking('stickers') + 1} opened Tal's Sticker Factory! His pack is empty. Tap ＋ New sticker to create the first one.`;
      },
      targets: ['nav-map', 'map-stickers', 'stk-new'],
      view: 'stickers',
      done: (s) => !!s.games.stickers.draft || Object.keys(s.games.stickers.owned).length > 0,
    },
    {
      id: 'stickers-first',
      text: 'It came out ruined! Smash each button as it lights up, before the time runs out. Then add your own touch with the sliders and save it to the pack.',
      targets: ['stk-studio', 'stk-save'],
      view: 'stickers',
      done: (s) => Object.keys(s.games.stickers.owned).length > 0,
    },
    {
      id: 'stickers-send',
      text: 'Now tap the sticker to send it. Every send earns 💬 Stickers Sent. Tap fast to fill the spam meter (it drains when you stop), and when it is full, hit SPAM!',
      targets: ['stk-sticker'],
      view: 'stickers',
      done: (s) => s.games.stickers.taps > 0,
    },
  ],
  // Upgrades tab: the WhatsApp API, the wardrobe, Daniella Corp's office supplies and the rest.
  upgradesReady: (s) => climbable(s, nextPlan(s)) || climbable(s, nextFashion(s)) || climbable(s, nextOffice(s)) || upgReady(s),
};
