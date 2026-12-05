import type { GameDef } from '../gameDef';
import type { Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import { EYE_GLOBALS, EYE_UPGRADES, HELPERS, READERS, type EyeUpgId } from './config';
import { evilEyeModule, helperCost, nextSalt, readerCost, readerShown, tierOf, upgradeCost, upgradeShown } from './logic';
import { EvilEyeView } from './EvilEyeView';
import { HOW_TO } from './howto';

const can = (s: GameState, cost: Decimal | null | undefined) => !!cost && s.currencies.blessings.gte(cost);

function upgReady(s: GameState, ids: EyeUpgId[]): boolean {
  const u = s.games.evileye.upg;
  return EYE_UPGRADES.some((d) => ids.includes(d.id) && upgradeShown(s, d.id) && u[d.id] < d.max && can(s, upgradeCost(d.id, u[d.id])));
}

export const evilEyeGame: GameDef = {
  id: 'evileye',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return evilEyeModule;
  },
  get globals() {
    return EYE_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return EvilEyeView;
  },
  tutorial: [
    {
      id: 'evileye-read',
      text: "Villa stage 13 opened Yanna's Evil Eye Removal! Pinch salt onto the burner, catch every grain that pops off, then pick what the burnt shape means and sweep it away. Every pop caught and the right reading make a Clear one.",
      targets: ['nav-map', 'map-evileye', 'evileye-pan'],
      view: 'evileye',
      done: (s) => Object.values(s.games.evileye.readings).some((n) => n > 0),
    },
  ],
  // Table tab: readers, helpers and Turkish Coffee.
  upgradesReady: (s) =>
    READERS.some((g) => readerShown(s, g.id) && !s.games.evileye.readers[g.id] && can(s, readerCost(g.id))) ||
    HELPERS.some((h) => !s.games.evileye.helpers[h.id] && can(s, helperCost(h.id))) ||
    upgReady(s, ['coffee']),
  // Pantry tab: the salts and Yanna's charms.
  catalogueReady: (s) => {
    const c = nextSalt(s);
    if (c && c.tier <= tierOf(s) && can(s, c.cost)) return true;
    return upgReady(s, ['nazar', 'hamsa', 'rue', 'string', 'burner', 'pan', 'candles']);
  },
};
