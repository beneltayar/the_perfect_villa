import type { GameState } from '../engine/state';
import type { MinigameId } from './roster';
import { games } from '../minigames/games';

export interface TutStep {
  id: string;
  text: string;
  /** data-tut ids to highlight. */
  targets: string[];
  view?: 'hub' | MinigameId;
  done(s: GameState): boolean;
  /** Info step: shows a "Got it" button instead of waiting for an action. */
  ack?: boolean;
}

/** The opening steps, up to the Space Agency. Later games bring their own steps (GameDef.tutorial). */
const BASE: TutStep[] = [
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
  {
    id: 'casino-deal',
    text: "Skuchi's Smoke & Chips Casino is open! Machines earn 🎲 Chips on their own. Deal a hand of blackjack: every hand you finish heats up your Hot Streak.",
    targets: ['nav-map', 'map-casino', 'bj-deal'],
    view: 'casino',
    done: (s) => s.games.casino.handsPlayed >= 1,
  },
  {
    id: 'casino-streak',
    text: 'A hot streak multiplies all casino income, but it cools down. Play a hand between restocks to stay hot. Now buy a Blackjack Table.',
    targets: ['buy-blackjack'],
    view: 'casino',
    done: (s) => s.games.casino.gens.blackjack >= 1,
  },
  {
    id: 'synergy',
    text: "The shop and the casino boost each other permanently: more 🌸 earned makes chips flow faster, and the other way round. Push both and neither one slows down. Check 'Boosts' in the Villa. Use the 🗺️ Map to move between buildings.",
    targets: [],
    done: () => false,
    ack: true,
  },
  {
    id: 'bs-floppy',
    text: "Villa stage 2 opened Benel's Battlestation! Parts plug into the motherboard's coloured sockets. Buy a Floppy Drive and plug it into the yellow IDE socket.",
    targets: ['nav-map', 'map-battlestation', 'bs-buy-floppy', 'bs-plug'],
    view: 'battlestation',
    done: (s) =>
      s.games.battlestation.bench > 0 ||
      s.games.battlestation.items.some((i) => i.placed && i.id !== 'breadboard' && i.id !== 'potato'),
  },
  {
    id: 'infl-sign',
    text: "Villa stage 3 opened Irit's Influencer Hub! Celebs in seats post and earn 👥 Followers. Sign Gym Bro Gal at the Agency.",
    targets: ['nav-map', 'map-influencer', 'infl-tab-agency', 'infl-sign-gal'],
    view: 'influencer',
    done: (s) => Object.keys(s.games.influencer.signed).length > 1,
  },
  {
    id: 'infl-trend',
    text: 'Celebs in the trending niche earn ×3, and same-niche celebs collab for a bonus. When the trend moves on, tap ✨ Best lineup. Going 🔴 live boosts everyone for 30 seconds.',
    targets: ['infl-live'],
    view: 'influencer',
    done: () => false,
    ack: true,
  },
  {
    id: 'gal-paint',
    text: "Villa stage 4 opened Amit's Gallery! Tap 🖌️ Paint and trace each line from the green dot. The closer you stay, the more the painting earns in ✨ Inspiration.",
    targets: ['nav-map', 'map-gallery', 'gal-paint-0'],
    view: 'gallery',
    done: (s) => s.games.gallery.frames.some((f) => f.art),
  },
  {
    id: 'farm-plant',
    text: "Villa stage 5 opened Eli's Cabbage Farm! Tap bare soil to plant, tap a seedling to water it, tap a ripe cabbage to harvest. Or just swipe across the whole field.",
    targets: ['nav-map', 'map-farm', 'farm-tile-0'],
    view: 'farm',
    done: (s) => s.games.farm.harvests > 0,
  },
  {
    id: 'shisha-serve',
    text: "Villa stage 6 opened Schneider's Shisha Bar! Tap a customer at the door, then a couch (their own colour pays double). Then pick the flavour they want at the counter and tap them to serve it.",
    targets: ['nav-map', 'map-shisha', 'shisha-door'],
    view: 'shisha',
    done: (s) => s.games.shisha.customers.some((c) => c.phase === 'smoke') || s.games.shisha.served > 0,
  },
  {
    id: 'space-launch',
    text: "Villa stage 7 opened Avramoon's Space Agency! Tap the rocket to launch, then keep tapping as fast as you can: faster taps, more thrust. Every km flown pays 🌙 Moon Miles.",
    targets: ['nav-map', 'map-space', 'space-pad'],
    view: 'space',
    done: (s) => s.games.space.flights > 0,
  },
];

let cache: TutStep[] | null = null;
/** Every step in order: the opening ones, then each game's own (read lazily: the games import this file). */
export function tutorialSteps(): TutStep[] {
  if (!cache) {
    const seen = new Set(BASE.map((x) => x.id));
    cache = [...BASE, ...games().flatMap((g) => (g.tutorial ?? []).filter((x) => !seen.has(x.id)))];
  }
  return cache;
}

/** Dismiss an info step. */
export function ackTutorial(s: GameState): void {
  if (tutorialSteps()[s.tutorial.step]?.ack) s.tutorial.step++;
  advanceTutorial(s);
}

/** Move the tutorial forward past any completed steps. */
export function advanceTutorial(s: GameState): void {
  while (s.tutorial.step < tutorialSteps().length && tutorialSteps()[s.tutorial.step].done(s)) s.tutorial.step++;
}

export function currentTutStep(s: GameState): TutStep | null {
  if (s.tutorial.skipped) return null;
  const step = tutorialSteps()[s.tutorial.step];
  if (!step) return null;
  if (step.view && step.view !== 'hub' && !s.unlocked.includes(step.view)) return null;
  return step;
}
