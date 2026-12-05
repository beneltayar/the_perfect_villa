import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: 'Every destination has a jeep. Tap tourists aboard, then send it off: the trip pays a fare when it gets back.',
    at: '.jeep-stage',
  },
  {
    text: "Artyum and Nastia ride along in one jeep (tap a pin on the map, or 📷 Ride along) and its trip shows here. Animals peek out for about a second: tap one to photograph it. Every photo adds to that trip's tips.",
    at: '.viewfinder-card',
  },
  {
    text: 'A new destination opens once the couple scouts it: photograph its signature animal three times before the time runs out.',
    at: '.scout-card',
    when: (s) => Object.values(s.games.travel.dests).some((j) => !j.scouted),
  },
  {
    text: 'Bigger Bus fits more tourists. Every 25, 50, 100… levels doubles it.',
    at: '.card.jeep .btn.buy',
  },
  {
    text: 'Golden Hour: trips pay ×2 and animals come out more often, for 30 seconds. Then the light needs a rest.',
    at: '.boost-card',
  },
  {
    text: "Staff fills and sends the jeeps and photographs animals for you. The Agency has new destinations and upgrades, and the Guide every species you've photographed (each first photo adds to every fare). A red dot on a tab means you can afford something there.",
    at: '.tabs',
  },
];
