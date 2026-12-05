import type { GameDef } from '../gameDef';
import type { Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import { LAW_GLOBALS, LAW_UPGRADES, STAFF, type LawUpgId } from './config';
import { lawModule, nextOffice, staffCost, tierOf, upgradeCost, upgradeShown } from './logic';
import { LawView } from './LawView';
import { HOW_TO } from './howto';

const can = (s: GameState, cost: Decimal | null | undefined) => !!cost && s.currencies.fees.gte(cost);

function upgReady(s: GameState, ids: LawUpgId[]): boolean {
  const u = s.games.law.upg;
  return LAW_UPGRADES.some((d) => ids.includes(d.id) && upgradeShown(s, d.id) && u[d.id] < d.max && can(s, upgradeCost(d.id, u[d.id])));
}

export const lawGame: GameDef = {
  id: 'law',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return lawModule;
  },
  get globals() {
    return LAW_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return LawView;
  },
  tutorial: [
    {
      id: 'law-case',
      text: 'Villa stage 9 opened Daniella\'s Law Firm! Meet the client at the door, sign every page, then file it at court. Win and the firm earns ⚖️ Fees. Stuck? Shout "Objection!"',
      targets: ['nav-map', 'map-law', 'law-desk-daniella'],
      view: 'law',
      done: (s) => s.games.law.cases > 0 || s.games.law.desks.daniella?.phase === 'court',
    },
  ],
  // Staff tab: hires and the paralegal's library.
  upgradesReady: (s) => STAFF.some((x) => !s.games.law.staff[x.id] && can(s, staffCost(x.id))) || upgReady(s, ['library']),
  // Firm tab: the next office and Daniella's upgrades.
  catalogueReady: (s) => {
    const off = nextOffice(s);
    if (off && off.tier <= tierOf(s) && can(s, off.cost)) return true;
    return upgReady(s, ['coffee', 'suits', 'witnesses', 'pointing', 'corner', 'evidence']);
  },
};
