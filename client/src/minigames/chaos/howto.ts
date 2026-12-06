import type { HowToCard } from '../gameDef';
import { ITEMS } from './config';
import { HOW } from './lines';
import { nextItem, servingOpen } from './logic';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). All on the Fridge tab. */
export const HOW_TO: HowToCard[] = [
  { text: HOW.rules, at: '.chs-stage' },
  { text: HOW.fridge, at: '.chs-fridge' },
  { text: HOW.chaos, at: '.chs-idan' },
  // Not while an item is being looked for (the shops cover the fridge), nor once the fridge is full.
  // The note on the door says what's next; the shelf itself shows only once it can be bought.
  {
    text: HOW.next,
    at: '.chs-note',
    when: (s) => !s.games.chaos.draft && Object.keys(s.games.chaos.owned).length < ITEMS.length && !!nextItem(s)?.open,
  },
  { text: HOW.serving, at: '.chs-serving', when: servingOpen },
  { text: HOW.phone, at: '.chs-phone', when: (s) => !s.games.chaos.draft },
  { text: HOW.tabs, at: '.tabs' },
];
