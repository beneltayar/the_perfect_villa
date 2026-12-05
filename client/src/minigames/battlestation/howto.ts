import type { HowToCard } from '../gameDef';

/** The "?" beside the title: How To Play, one card at a time (ui/HowTo.tsx). */
export const HOW_TO: HowToCard[] = [
  {
    text: "This is the workbench. The motherboard's edges have coloured sockets, and every plug on a part must sit on a socket of the same colour.",
    at: '.bench',
  },
  {
    text: 'Buy a part from the Supplier, then drag it onto the bench (or tap where it should go). Rotate it until it says ✅ Fits, then plug it in.',
    at: '.supplier-title',
  },
  {
    text: "Your rig's output is Compute × Memory × Graphics × Storage × FPGA × Bus, so a balanced rig beats a lopsided one.",
    at: '.card.rig',
  },
  {
    text: "Parts are yours for good: they can't be sold. Tap a part on the bench to move or unplug it; an unplugged part waits in the Supplier with a Use button.",
    at: '.bench',
  },
  {
    text: 'A bigger workbench fits bigger motherboards.',
    at: '.card.bench-upg',
  },
  {
    text: 'WiFi Surge: Benel reboots the router and every Bit flows twice as fast for 30 seconds. Then the router needs a rest.',
    at: '.boost-card',
  },
  {
    text: 'Upgrades makes the parts stronger. A red dot on a tab means you can afford something there.',
    at: '.tabs',
  },
];
