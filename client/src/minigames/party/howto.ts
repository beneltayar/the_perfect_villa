import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Every hall runs a party. Book it, then sell the Tickets, stock the Bar and Set up (in any order). The party starts by itself and pays 🪩 Vibes while the crowd dances, then the hall needs a quick clean-up.',
    at: '.hall-stage',
  },
  {
    text: 'Expand a hall to fit more guests. Every 25, 50, 100… levels doubles it.',
    at: '.card.hall .btn.buy',
  },
  {
    text: 'Drop a DJ set: every party ×2 for 30 seconds. Then Ido needs a break.',
    at: '.dj-booth',
  },
  {
    text: "The Crew takes steps off your hands in every hall: with all four, parties run while you're away. Ido's tab has the bar menu and more. A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
