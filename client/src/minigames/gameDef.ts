import type { ComponentType } from 'preact';
import type { MinigameId } from '../content/roster';
import type { TutStep } from '../content/tutorial';
import type { GameState } from '../engine/state';
import type { GlobalUpgradeDef, MinigameModule } from '../engine/types';

/**
 * Everything the rest of the game needs from one mini game. Each game folder exports one of these
 * from its `index.ts`, and `games.ts` lists them in unlock order. To add a game, see CONTRIBUTING.md.
 */
export interface GameDef {
  id: MinigameId;
  /** Ticks the game and declares its exports. */
  module: MinigameModule;
  /** Its global upgrades (Villa Coin conversion, offline efficiency, offline time...). */
  globals: GlobalUpgradeDef[];
  /** Its screen. */
  View: ComponentType;
  /** Tutorial steps shown when the game opens (in order, after every earlier game's). */
  tutorial?: TutStep[];
  /** The "?" beside the title: a short How To Play tour, one card at a time (ui/HowTo.tsx). */
  howTo?: HowToCard[];
  /** Red tab dots: something new and finite to buy on the game's upgrade tab / catalogue tab. */
  upgradesReady?(s: GameState): boolean;
  catalogueReady?(s: GameState): boolean;
}

/**
 * One card of a game's How To Play tour. `at` is a CSS selector inside the game's screen: the tour
 * scrolls it into view and an arrow points at it. `tab` opens that tab (0 is the first) before the
 * card shows. `when` hides a card until the part it talks about exists (a later tier).
 */
export interface HowToCard {
  text: string;
  at?: string;
  tab?: number;
  when?(s: GameState): boolean;
}
