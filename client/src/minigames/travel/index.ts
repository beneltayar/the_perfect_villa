import type { GameDef } from '../gameDef';
import type { Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import { STAFF, TRAVEL_GLOBALS, TRAVEL_UPGRADES, type TravelUpgId } from './config';
import { nextVehicle, staffCost, tierOf, travelModule, upgradeCost, upgradeShown } from './logic';
import { TravelView } from './TravelView';
import { HOW_TO } from './howto';

const can = (s: GameState, cost: Decimal | null | undefined) => !!cost && s.currencies.marks.gte(cost);

function upgReady(s: GameState, ids: TravelUpgId[]): boolean {
  const u = s.games.travel.upg;
  return TRAVEL_UPGRADES.some((d) => ids.includes(d.id) && upgradeShown(s, d.id) && u[d.id] < d.max && can(s, upgradeCost(d.id, u[d.id])));
}

export const travelGame: GameDef = {
  id: 'travel',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return travelModule;
  },
  get globals() {
    return TRAVEL_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return TravelView;
  },
  tutorial: [
    {
      id: 'travel-trip',
      text: "Villa stage 10 opened Artyum & Nastia's Wild Israel Tours! Tap tourists into the jeep, send it off, then tap the animals that peek out in the viewfinder: every photo adds to the trip's 🥾 Trail Marks.",
      targets: ['nav-map', 'map-travel', 'travel-jeep-mikhmoret'],
      view: 'travel',
      done: (s) => s.games.travel.trips > 0 || s.games.travel.dests.mikhmoret?.phase === 'trip',
    },
  ],
  // Staff tab: hires and the trail cameras' night vision.
  upgradesReady: (s) => STAFF.some((x) => !s.games.travel.staff[x.id] && can(s, staffCost(x.id))) || upgReady(s, ['nightvision']),
  // Agency tab: the next vehicle and the couple's upgrades.
  catalogueReady: (s) => {
    const v = nextVehicle(s);
    if (v && v.tier <= tierOf(s) && can(s, v.cost)) return true;
    return upgReady(s, ['hummus', 'stories', 'lens', 'boots', 'sunset', 'lodge', 'procam']);
  },
};
