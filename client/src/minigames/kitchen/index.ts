import type { GameDef } from '../gameDef';
import type { Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import { GRANDMAS, HELPERS, KITCHEN_GLOBALS, KITCHEN_UPGRADES, type KitchenUpgId } from './config';
import { grandmaCost, grandmaShown, helperCost, kitchenModule, nextCookware, tierOf, upgradeCost, upgradeShown } from './logic';
import { KitchenView } from './KitchenView';
import { HOW_TO } from './howto';

const can = (s: GameState, cost: Decimal | null | undefined) => !!cost && s.currencies.rolls.gte(cost);

function upgReady(s: GameState, ids: KitchenUpgId[]): boolean {
  const u = s.games.kitchen.upg;
  return KITCHEN_UPGRADES.some((d) => ids.includes(d.id) && upgradeShown(s, d.id) && u[d.id] < d.max && can(s, upgradeCost(d.id, u[d.id])));
}

export const kitchenGame: GameDef = {
  id: 'kitchen',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return kitchenModule;
  },
  get globals() {
    return KITCHEN_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return KitchenView;
  },
  tutorial: [
    {
      id: 'kitchen-roll',
      text: "Villa stage 11 opened Roni's Grape Leaves! Lay a leaf, hold to spoon the filling and let go in the green band, fold both sides, then tap three times as the ring meets the circle. Three on the beat make a Perfect roll.",
      targets: ['nav-map', 'map-kitchen', 'kitchen-board'],
      view: 'kitchen',
      done: (s) => Object.values(s.games.kitchen.rolled).some((n) => n > 0),
    },
  ],
  // Table tab: grandmas, helpers and Tea & Gossip.
  upgradesReady: (s) =>
    GRANDMAS.some((g) => grandmaShown(s, g.id) && !s.games.kitchen.grandmas[g.id] && can(s, grandmaCost(g.id))) ||
    HELPERS.some((h) => !s.games.kitchen.helpers[h.id] && can(s, helperCost(h.id))) ||
    upgReady(s, ['gossip']),
  // Pantry tab: cookware and Roni's upgrades.
  catalogueReady: (s) => {
    const c = nextCookware(s);
    if (c && c.tier <= tierOf(s) && can(s, c.cost)) return true;
    return upgReady(s, ['mint', 'lemon', 'brine', 'spoon', 'pressure', 'vineyard', 'platter']);
  },
};
