import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Tap or swipe across the field. Bare soil gets planted with the selected seed, a 💧 thirsty seedling gets watered, a ripe cabbage gets harvested. Crops only grow while their soil is wet.',
    at: '.field',
  },
  {
    text: 'Pick a seed here. Every variety does something to the 8 tiles around it (the line below says what), and numbers on bare soil show how much planting there would help. 🪏 pulls a crop up.',
    at: '.farm-tools',
  },
  {
    text: 'Feed Eli cabbages: every helping makes every crop earn more.',
    at: '.eli-card',
  },
  {
    text: 'Cabbage Rain: every tile watered and crops grow twice as fast for 30 seconds. Then Eli needs a rest.',
    at: '.boost-card',
  },
  {
    text: "Learn new varieties in Seeds. The Shed has sprinklers (they keep the tiles around them wet), the Harvest Basket and the Seed Drill: with all three on a tile, it farms itself, even while you're away.",
    at: '.tabs',
  },
];
