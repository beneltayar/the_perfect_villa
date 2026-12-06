import type { HowToCard } from '../gameDef';
import { ITEMS } from './config';
import { HOW } from './lines';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). All on the Fridge tab. */
export const HOW_TO: HowToCard[] = [
  { text: HOW.fridge, at: '.chs-fridge' },
  // Not while an item is being looked for (the shops cover the fridge), nor once the fridge is full.
  { text: HOW.next, at: '.chs-next', when: (s) => !s.games.chaos.draft && Object.keys(s.games.chaos.owned).length < ITEMS.length },
  { text: HOW.phone, at: '.chs-phone', when: (s) => !s.games.chaos.draft },
  { text: HOW.tabs, at: '.tabs' },
];
