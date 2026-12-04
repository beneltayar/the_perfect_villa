/**
 * "Something new to buy" dots for mini-game tabs. Only finite things count (upgrades with a max,
 * one-off unlocks, capped globals); endless buys like shelves or Eli's meals never light a dot.
 */
import type { CurrencyId, MinigameId } from '../content/roster';
import type { Decimal } from '../engine/decimal';
import { globalCostOf, globalLevel, globalsFor, isMaxed } from '../engine/globals';
import type { GameState } from '../engine/state';
import { UPGRADES } from '../minigames/otaku/config';
import * as otaku from '../minigames/otaku/logic';
import { CASINO_UPGRADES } from '../minigames/casino/config';
import * as casino from '../minigames/casino/logic';
import { BS_UPGRADES } from '../minigames/battlestation/config';
import * as bs from '../minigames/battlestation/logic';
import { CELEBS, IRIT_UPGRADES } from '../minigames/influencer/config';
import * as infl from '../minigames/influencer/logic';
import { AMIT_UPGRADES, ARTS } from '../minigames/gallery/config';
import * as gal from '../minigames/gallery/logic';
import { FARM_UPGRADES, VARIETIES } from '../minigames/farm/config';
import * as farm from '../minigames/farm/logic';
import { FLAVORS, SHISHA_UPGRADES } from '../minigames/shisha/config';
import * as shisha from '../minigames/shisha/logic';
import { SPACE_UPGRADES } from '../minigames/space/config';
import * as space from '../minigames/space/logic';
import { CREW, PARTY_UPGRADES } from '../minigames/party/config';
import * as party from '../minigames/party/logic';
import { LAW_UPGRADES, STAFF } from '../minigames/law/config';
import * as law from '../minigames/law/logic';

const can = (s: GameState, cur: CurrencyId, cost: Decimal | null | undefined): boolean => !!cost && s.currencies[cur].gte(cost);

/** Any global upgrade of this game that isn't maxed and you can afford. */
export function globalsReady(s: GameState, game: MinigameId): boolean {
  return globalsFor(s, game).some((g) => !isMaxed(s, g) && can(s, g.currency, globalCostOf(g, globalLevel(s, g.id))));
}

/** The game's upgrade tab (Upgrades, Irit, Amit, Shed, Schneider, Mission Control). */
export function upgradesReady(s: GameState, game: MinigameId): boolean {
  switch (game) {
    case 'otaku': {
      const u = s.games.otaku.upg;
      return UPGRADES.some((d) => d.tier <= otaku.tierOf(s) && u[d.id] < d.max && can(s, 'sakura', otaku.upgradeCost(d.id, u[d.id])));
    }
    case 'casino': {
      const u = s.games.casino.upg;
      return CASINO_UPGRADES.some((d) => d.tier <= casino.tierOf(s) && u[d.id] < d.max && can(s, 'chips', casino.upgradeCost(d.id, u[d.id])));
    }
    case 'battlestation': {
      const u = s.games.battlestation.upg;
      return BS_UPGRADES.some((d) => d.tier <= bs.tierOf(s) && u[d.id] < d.max && can(s, 'bits', bs.upgradeCost(s, d.id)));
    }
    case 'influencer': {
      const u = s.games.influencer.upg;
      return IRIT_UPGRADES.some((d) => d.tier <= infl.tierOf(s) && u[d.id] < d.max && can(s, 'followers', infl.upgradeCost(d.id, u[d.id])));
    }
    case 'gallery': {
      const u = s.games.gallery.upg;
      return AMIT_UPGRADES.some((d) => d.tier <= gal.tierOf(s) && u[d.id] < d.max && can(s, 'inspiration', gal.upgradeCost(d.id, u[d.id])));
    }
    case 'farm': {
      const u = s.games.farm.upg;
      const spr = farm.nextSprinkler(s);
      if (spr && farm.sprinklersUnlocked(s) && spr.tier <= farm.tierOf(s) && can(s, 'cabbage', spr.cost)) return true;
      return FARM_UPGRADES.some((d) => farm.upgradeShown(s, d.id) && u[d.id] < d.max && can(s, 'cabbage', farm.upgradeCost(d.id, u[d.id])));
    }
    case 'shisha': {
      const u = s.games.shisha.upg;
      const tier = shisha.tierOf(s);
      const seat = shisha.nextSeat(s);
      const waiter = shisha.nextWaiter(s);
      if (seat && seat.tier <= tier && can(s, 'puffs', seat.cost)) return true;
      if (waiter && waiter.tier <= tier && can(s, 'puffs', waiter.cost)) return true;
      if (tier >= 2 && can(s, 'puffs', shisha.nextVip(s))) return true;
      return SHISHA_UPGRADES.some((d) => shisha.upgradeShown(s, d.id) && u[d.id] < d.max && can(s, 'puffs', shisha.upgradeCost(d.id, u[d.id])));
    }
    case 'space': {
      const r = s.games.space;
      const tier = space.tierOf(s);
      const slot = space.nextSlot(s);
      const pilot = space.nextAutopilot(s);
      if (slot && slot.tier <= tier && can(s, 'miles', slot.cost)) return true;
      if (!r.autoLaunch && can(s, 'miles', space.autoLaunchCost())) return true;
      if (pilot && pilot.tier <= tier && can(s, 'miles', pilot.cost)) return true;
      return spaceUpgReady(s, 'control');
    }
    case 'party': {
      if (CREW.some((c) => !s.games.party.crew[c.id] && can(s, 'vibes', party.crewCost(c.id)))) return true;
      return partyUpgReady(s, ['blast', 'decor']);
    }
    case 'law': {
      if (STAFF.some((x) => !s.games.law.staff[x.id] && can(s, 'fees', law.staffCost(x.id)))) return true;
      return lawUpgReady(s, ['library']);
    }
  }
}

/** The game's catalogue tab (Agency, Sketchbook, Seeds, Menu, Hangar): a new thing to unlock. */
export function catalogueReady(s: GameState, game: MinigameId): boolean {
  switch (game) {
    case 'influencer':
      return CELEBS.some((c) => !infl.isSigned(s, c.id) && infl.isAvailable(s, c) && can(s, 'followers', infl.signCost(c)));
    case 'gallery':
      return ARTS.some((a) => !gal.isLearned(s, a.id) && gal.isAvailable(s, a) && can(s, 'inspiration', gal.learnCost(a)));
    case 'farm':
      return VARIETIES.some((v) => !farm.isLearned(s, v.id) && farm.isAvailable(s, v) && can(s, 'cabbage', farm.learnCost(v)));
    case 'shisha': {
      const pipe = shisha.nextPipe(s);
      if (pipe && pipe.tier <= shisha.tierOf(s) && can(s, 'puffs', pipe.cost)) return true;
      return FLAVORS.some((f) => !shisha.isLearned(s, f.id) && shisha.isAvailable(s, f) && can(s, 'puffs', shisha.learnCost(f)));
    }
    case 'space': {
      const tier = space.tierOf(s);
      const eng = space.nextEngine(s);
      const fins = space.nextFins(s);
      const boost = space.nextBooster(s);
      if (eng && space.isAvailable(s, eng.e) && can(s, 'miles', eng.cost)) return true;
      if (fins && fins.tier <= tier && can(s, 'miles', fins.cost)) return true;
      if (boost && boost.tier <= tier && can(s, 'miles', boost.cost)) return true;
      return spaceUpgReady(s, 'hangar');
    }
    case 'party': {
      const bar = party.nextBar(s);
      if (bar && bar.tier <= party.tierOf(s) && can(s, 'vibes', bar.cost)) return true;
      return partyUpgReady(s, ['lights', 'sound', 'turntables', 'elite', 'playlist']);
    }
    case 'law': {
      const off = law.nextOffice(s);
      if (off && off.tier <= law.tierOf(s) && can(s, 'fees', off.cost)) return true;
      return lawUpgReady(s, ['coffee', 'suits', 'witnesses', 'pointing', 'corner', 'evidence']);
    }
    default:
      return false;
  }
}

function spaceUpgReady(s: GameState, tab: 'hangar' | 'control'): boolean {
  const u = s.games.space.upg;
  return SPACE_UPGRADES.some((d) => d.tab === tab && space.upgradeShown(s, d.id) && u[d.id] < d.max && can(s, 'miles', space.upgradeCost(d.id, u[d.id])));
}

function partyUpgReady(s: GameState, ids: string[]): boolean {
  const u = s.games.party.upg;
  return PARTY_UPGRADES.some((d) => ids.includes(d.id) && party.upgradeShown(s, d.id) && u[d.id] < d.max && can(s, 'vibes', party.upgradeCost(d.id, u[d.id])));
}

function lawUpgReady(s: GameState, ids: string[]): boolean {
  const u = s.games.law.upg;
  return LAW_UPGRADES.some((d) => ids.includes(d.id) && law.upgradeShown(s, d.id) && u[d.id] < d.max && can(s, 'fees', law.upgradeCost(d.id, u[d.id])));
}

/** Any of the game's tabs has a dot (for the map). */
export const anyReady = (s: GameState, game: MinigameId): boolean => upgradesReady(s, game) || catalogueReady(s, game) || globalsReady(s, game);
