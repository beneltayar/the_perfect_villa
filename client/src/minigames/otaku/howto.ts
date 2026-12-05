import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Customers buy from your shelves and every sale earns 🌸 Sakura. When a shelf runs empty, tap Restock: an empty shelf sells nothing.',
    at: '.btn.restock',
  },
  {
    text: 'Buy more shelves to sell faster (×1, ×10 or Max at a time). Every 25, 50, 100… of a kind doubles them. Open a new category when you can afford it: each one sells for much more.',
    at: '.card.shelf .btn.buy',
  },
  {
    text: 'Iftach shouts from behind the counter when something needs you.',
    at: '.otaku-counter',
  },
  {
    text: "From the villa's first stage a new anime season drops now and then: one category gets a burst of demand and a better price. Stock up on it, or preorder.",
    at: '.hype',
    when: (s) => (s.tiers.otaku ?? 1) >= 2,
  },
  {
    text: "Upgrades has the Part-timer, who restocks empty shelves for you (even while you're away), and more. A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
