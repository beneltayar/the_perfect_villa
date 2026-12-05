import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Tap to launch. After the countdown the engine burns for 8 seconds: keep tapping, fast! Every tap opens the throttle and it slides back on its own. Every km flown pays 🌙 Moon Miles.',
    at: '.launch-sky',
  },
  {
    text: 'Satellites: tap Deploy while the rocket is up. Each one in orbit adds +50% Moon Miles for a few minutes.',
    at: '.orbit-strip',
    when: (s) => s.games.space.slots > 0,
  },
  {
    text: 'Rocket Fuel makes the rocket faster: +10% per barrel, doubling at milestones.',
    at: '.coal-card',
  },
  {
    text: "The Hangar has engines, fins, boosters and bigger tanks, and Control the launch crew and the autopilot, who fly for you (even while you're away). A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
