import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Pick a bet, then Deal a hand of blackjack. Hit for another card, Stand to stop, or Double your bet for one last card. Closest to 21 without going over wins.',
    at: '.bj-controls',
  },
  {
    text: 'Every hand you finish heats up your Hot Streak, which multiplies all casino income. Bigger bets heat it more. It cools down when you stop, so play a hand every so often.',
    at: '.card.streak',
  },
  {
    text: 'Slot machines and tables earn 🎲 Chips on their own. Buy more of them, or a new kind when you can afford it.',
    at: '.card.gen .btn.buy',
  },
  {
    text: 'The Smoke Lounge: light a cigar for a timed boost to the whole casino. Each cigar gives a different one.',
    at: '.card.lounge',
    when: (s) => (s.tiers.casino ?? 0) >= 2,
  },
  {
    text: 'Upgrades makes the machines and the streak stronger. Global has upgrades for the whole game. A red dot on a tab means you can afford something there.',
    at: '.tabs',
  },
];
