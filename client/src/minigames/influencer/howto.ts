import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Only celebs in seats post and earn 👥 Followers. Level each one up (Lv +): every 25, 50, 100… levels doubles them.',
    at: '.seats',
  },
  {
    text: 'One niche trends at a time (×3), and the feed moves on every few minutes. Celebs of the same niche in seats collab for a bonus. When the trend moves, tap ✨ Best lineup.',
    at: '.card.feed',
  },
  {
    text: 'Go 🔴 live: everyone earns ×3 for 30 seconds. Then Irit needs a break.',
    at: '.live-btn',
  },
  {
    text: 'Sign new celebs at the Agency: each one is a much bigger deal than the last. A benched celeb keeps their levels and can come back any time.',
    at: '.tabs .tab:nth-child(2)',
  },
  {
    text: "Irit's tab has her upgrades, and Global the ones for the whole game. A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
