import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Roll grape leaves on the board: lay a leaf, hold to spoon the filling (let go in the green band), fold both sides, then tap three times as the ring meets the circle. On the beat makes a Perfect roll.',
    at: '.board-card',
  },
  {
    text: 'Rolls go into the pot of the recipe on the board. A full pot cooks, then flip it onto the platter: tap when the plate is level for a clean flip.',
    at: '.pot-card',
  },
  {
    text: 'Bigger Pot makes a recipe pay more. Every 25, 50, 100… levels doubles it.',
    at: '.pot-card .btn.buy',
  },
  {
    text: 'Friday Rush: every pot pays ×2 and the grandmas roll twice as fast, for 30 seconds. Then the family needs a rest.',
    at: '.boost-card',
  },
  {
    text: "The Table has the grandmas, who roll for you (even while you're away). The Pantry has new recipes and upgrades, and the Book Savta's recipes. A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
