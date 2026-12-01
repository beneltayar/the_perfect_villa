import type { GameState } from '../engine/state';
import type { MinigameId } from './roster';

export interface TutStep {
  id: string;
  text: string;
  /** data-tut ids to highlight. */
  targets: string[];
  view?: 'hub' | MinigameId;
  done(s: GameState): boolean;
}

export const TUTORIAL: TutStep[] = [
  {
    id: 'restock',
    text: "Welcome to Iftach's Otaku Shop! Customers are lining up, but the manga shelf is empty. Tap Restock.",
    targets: ['restock-manga'],
    view: 'otaku',
    done: (s) => s.games.otaku.totalSold > 0 || s.games.otaku.shelves.manga.stock > 0,
  },
  {
    id: 'buy-manga',
    text: 'Every sale earns 🌸 Sakura. Buy a second manga shelf.',
    targets: ['buy-manga'],
    view: 'otaku',
    done: (s) => s.games.otaku.shelves.manga.owned >= 2,
  },
  {
    id: 'posters',
    text: 'Shelves empty fast, so restock them as soon as they run out. Playing actively earns far more than idling. Now open a Posters shelf.',
    targets: ['buy-posters'],
    view: 'otaku',
    done: (s) => s.games.otaku.shelves.posters.owned >= 1,
  },
  {
    id: 'parttimer',
    text: 'A Part-timer restocks empty shelves for you, slowly, even while you are away. Hire one in Upgrades.',
    targets: ['tab-upgrades', 'upg-parttimer'],
    view: 'otaku',
    done: (s) => s.games.otaku.upg.parttimer >= 1,
  },
  {
    id: 'villa',
    text: 'Part of everything you earn becomes 🪙 Villa Coins. Grow the shop, then go to the Hub and build the first stage of your Perfect Villa.',
    targets: ['nav-hub', 'hub-buy'],
    view: 'hub',
    done: (s) => s.hubLevel >= 1,
  },
];

/** Move the tutorial forward past any completed steps. */
export function advanceTutorial(s: GameState): void {
  while (s.tutorial.step < TUTORIAL.length && TUTORIAL[s.tutorial.step].done(s)) s.tutorial.step++;
}

export function currentTutStep(s: GameState): TutStep | null {
  if (s.tutorial.skipped) return null;
  return TUTORIAL[s.tutorial.step] ?? null;
}
