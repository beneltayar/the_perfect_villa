import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Every frame holds one painting. Tap 🖌️ Paint, pick a design, and trace each line from its green dot. Cover the line and stay close to it: the better the painting, the more ✨ Inspiration it earns.',
    at: '.wall .frame-card',
  },
  {
    text: 'Gild a frame to multiply what its painting earns. Gold costs more for finer art, so a new design needs new gilding.',
    at: '.wall .frame-card .btn.buy',
  },
  {
    text: 'Opening Night: every painting earns ×2 for 30 seconds. Then Amit needs a rest.',
    at: '.boost-card',
  },
  {
    text: 'Learn new designs in the Sketchbook: each one is worth ×100 more, with more lines and less room for error. Then repaint your frames with it.',
    at: '.tabs .tab:nth-child(2)',
  },
  {
    text: "Amit's tab has his upgrades (a steadier hand, spotlights and more). A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
