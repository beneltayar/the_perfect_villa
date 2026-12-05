import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Every lawyer has a desk. Meet the client to open a case, sign all five pages (each tap signs one), then file it at court.',
    at: '.desk-stage',
  },
  {
    text: 'The hearing runs by itself: win for the full fee, or settle for less. Then the next client walks in.',
    at: '.desk-stage',
  },
  {
    text: 'Train a lawyer for bigger fees. Every 25, 50, 100… levels doubles them.',
    at: '.card.desk .btn.buy',
  },
  {
    text: 'Shout Objection!: every case is won and pays more, for a few seconds. Then Daniella needs a break.',
    at: '.courtroom',
  },
  {
    text: "Staff meets, signs and files for you: with all three, the firm runs while you're away. The Firm tab has offices and upgrades. A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
