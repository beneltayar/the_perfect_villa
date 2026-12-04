import { newBoost, type Boost } from '../../engine/boost';
import type { Grade, GrandmaId, HelperId, KitchenUpgId } from './config';

/** Rolls in one pot (or on the tray waiting for the next pot). Fractional while grandmas roll. */
export interface PotLoad {
  rolls: number;
  /** Sum of the rolls' worth (Perfect 2, Good 1.4, Loose 1). */
  worth: number;
  /** Extra pay from Perfect streaks that landed here (+0.1 each). */
  bonus: number;
}

/** filling → cooking (full, on the stove) → ready (cooked, waiting for the flip) → filling. */
export type PotPhase = 'filling' | 'cooking' | 'ready';

export interface Pot {
  /** Bigger Pot level (pots pay × this, with milestone doublings). */
  level: number;
  /** False until a grandma has tasted three Perfect rolls of it. */
  tasted: boolean;
  phase: PotPhase;
  /** Seconds cooking, or seconds since it was ready (the plate swings). */
  t: number;
  load: PotLoad;
  /** Rolls made while the pot cooks: they go in next. */
  tray: PotLoad;
  /** Perfect rolls in a row by hand for this recipe (a full pot of them is a Recipe Book page). */
  run: number;
  /** What the last pot paid and whether the flip was clean (shown for a moment). */
  lastPay: string;
  lastClean: boolean;
  served: number;
}

/** The roll on the board right now. */
export type BoardStep = 'leaf' | 'fill' | 'fold' | 'core' | 'roll';

export interface Board {
  step: BoardStep;
  torn: boolean;
  /** How much filling went in (0..1), how deep the vegetable was cored. */
  fill: number;
  core: number;
  folds: { L: boolean; R: boolean };
  turns: number;
  hits: number;
}

export interface KitchenState {
  pots: Record<string, Pot>;
  /** The recipe on Roni's board: her rolls go into its pot. */
  recipe: string;
  board: Board;
  /** A grandma tasting a new recipe: roll TASTE_NEED Perfects of it before time runs out. */
  taste: { id: string; t: number; perfect: number } | null;
  /** Perfect rolls in a row by hand (any recipe; every 5 a grandma shouts). */
  streak: number;
  /** Index into COOKWARE. */
  cookware: number;
  grandmas: Record<GrandmaId, boolean>;
  helpers: Record<HelperId, boolean>;
  upg: Record<KitchenUpgId, number>;
  rush: Boost;
  /** Savta's Recipe Book: recipes with a page (a full pot of Perfects in a row by hand). */
  book: Record<string, boolean>;
  /** Hand-rolled rolls by grade, pots served, clean flips. */
  rolled: Record<Grade, number>;
  pots_served: number;
  clean: number;
  buyAmt: 1 | 10 | 'max';
}

export const emptyLoad = (): PotLoad => ({ rolls: 0, worth: 0, bonus: 0 });

export const newPot = (tasted = false): Pot => ({
  level: 1,
  tasted,
  phase: 'filling',
  t: 0,
  load: emptyLoad(),
  tray: emptyLoad(),
  run: 0,
  lastPay: '0',
  lastClean: false,
  served: 0,
});

export const newBoard = (): Board => ({ step: 'leaf', torn: false, fill: 0, core: 0, folds: { L: false, R: false }, turns: 0, hits: 0 });

export function newKitchen(): KitchenState {
  return {
    pots: { classic: newPot(true) },
    recipe: 'classic',
    board: newBoard(),
    taste: null,
    streak: 0,
    cookware: 0,
    grandmas: { mazal: false, rivka: false, naima: false, raya: false, shoshana: false },
    helpers: { timer: false, grandkids: false },
    upg: { mint: 0, lemon: 0, brine: 0, spoon: 0, pressure: 0, gossip: 0, vineyard: 0, platter: 0 },
    rush: newBoost(),
    book: {},
    rolled: { perfect: 0, good: 0, loose: 0, burst: 0 },
    pots_served: 0,
    clean: 0,
    buyAmt: 1,
  };
}
