import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Customers wait at the door, each wearing a colour. Tap one, then a couch: a couch of their own colour pays ×2. Anyone left waiting too long walks out.',
    at: '.door',
  },
  {
    text: 'Seated, they order a flavour (the bubble over their head).',
    at: '.bar-floor',
  },
  {
    text: 'Pick that flavour at the counter, then tap them to serve it. While they smoke they pay every second, and they tip when they leave.',
    at: '.counter',
  },
  {
    text: 'Schneider smokes your best taste on his big couch: it always earns, even with the bar empty.',
    at: '.schneider-couch',
  },
  {
    text: 'Puff Puff Pass: puffs ×2 and nobody walks out, for 30 seconds. Then Schneider needs a rest.',
    at: '.boost-card',
  },
  {
    text: "The Menu has new tastes and pipes, and Schneider's tab the waiters (they seat and serve for you, even while you're away), more couches and more. A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
