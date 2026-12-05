import type { GameDef } from '../gameDef';
import type { Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import { CREW, PARTY_GLOBALS, PARTY_UPGRADES, type PartyUpgId } from './config';
import { crewCost, nextBar, partyModule, tierOf, upgradeCost, upgradeShown } from './logic';
import { PartyView } from './PartyView';
import { HOW_TO } from './howto';

const can = (s: GameState, cost: Decimal | null | undefined) => !!cost && s.currencies.vibes.gte(cost);

function upgReady(s: GameState, ids: PartyUpgId[]): boolean {
  const u = s.games.party.upg;
  return PARTY_UPGRADES.some((d) => ids.includes(d.id) && upgradeShown(s, d.id) && u[d.id] < d.max && can(s, upgradeCost(d.id, u[d.id])));
}

export const partyGame: GameDef = {
  id: 'party',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return partyModule;
  },
  get globals() {
    return PARTY_GLOBALS;
  },
  get howTo() {
    return HOW_TO;
  },
  get View() {
    return PartyView;
  },
  tutorial: [
    {
      id: 'party-book',
      text: "Villa stage 8 opened Ido's Party Empire! Book the living room, then sell the tickets, stock the bar and set up (any order). The party starts by itself and pays 🪩 Vibes while it runs.",
      targets: ['nav-map', 'map-party', 'party-hall-living'],
      view: 'party',
      done: (s) => s.games.party.parties > 0 || s.games.party.halls.living?.phase === 'party',
    },
  ],
  // Crew tab: hires and the crew's own upgrades.
  upgradesReady: (s) => CREW.some((c) => !s.games.party.crew[c.id] && can(s, crewCost(c.id))) || upgReady(s, ['blast', 'decor']),
  // Ido tab: the next bar menu and Ido's upgrades.
  catalogueReady: (s) => {
    const bar = nextBar(s);
    if (bar && bar.tier <= tierOf(s) && can(s, bar.cost)) return true;
    return upgReady(s, ['lights', 'sound', 'turntables', 'elite', 'playlist']);
  },
};
