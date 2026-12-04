import { BAR_MENU, CREW, HALLS, PARTY_UPGRADES } from '../../src/minigames/party/config';
import * as party from '../../src/minigames/party/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame } from '../bot';

export const partySim: SimGame = {
  id: 'party',
  options(s) {
    const p = s.games.party;
    const tier = party.tierOf(s);
    const out: Option[] = [];
    const hall = party.nextHall(s);
    if (hall && party.isAvailable(s, hall.h)) out.push({ label: `party:hall:${hall.h.id}`, cur: 'vibes', cost: hall.cost, buy: () => party.buyHall(s) });
    for (const h of party.owned(s)) out.push({ label: `party:expand:${h.id}`, cur: 'vibes', cost: party.expandCost(s, h.id, 1), buy: () => party.expand(s, h.id, 1) });
    const bar = party.nextBar(s);
    if (bar && bar.tier <= tier) out.push({ label: 'party:bar', cur: 'vibes', cost: bar.cost, buy: () => party.buyBar(s) });
    for (const c of CREW) if (!p.crew[c.id]) out.push({ label: `party:crew:${c.id}`, cur: 'vibes', cost: party.crewCost(c.id), buy: () => party.hireCrew(s, c.id) });
    for (const u of PARTY_UPGRADES)
      if (party.upgradeShown(s, u.id) && p.upg[u.id] < u.max)
        out.push({ label: `party:upg:${u.id}`, cur: 'vibes', cost: party.upgradeCost(u.id, p.upg[u.id]), buy: () => party.buyUpgrade(s, u.id) });
    return out;
  },
  tally(s, add) {
    const p = s.games.party;
    const tier = party.tierOf(s);
    const hall = party.nextHall(s);
    HALLS.slice(1).forEach((h) => add(!!p.halls[h.id], 'vibes', hall?.h.id === h.id ? hall.cost : null, party.isAvailable(s, h)));
    const bar = party.nextBar(s);
    BAR_MENU.slice(1).forEach((b, i) => add(p.bar > i, 'vibes', bar?.i === i + 1 ? bar.cost : null, b.tier <= tier));
    for (const c of CREW) add(p.crew[c.id], 'vibes', party.crewCost(c.id));
    for (const u of PARTY_UPGRADES) add(p.upg[u.id] > 0, 'vibes', party.upgradeCost(u.id, 0), party.upgradeShown(s, u.id));
  },
  // Throw parties: the active player taps about 4 times a second and DJs whenever Ido can; the
  // semi-idle one runs through every hall's steps at each check-in.
  tick(s, ctx) {
    const halls = party.owned(s).map((h) => h.id).reverse();
    if (ctx.bot.active) {
      let taps = (ctx.mem.taps ?? 0) + 4 * ctx.dt;
      for (const id of halls) while (taps >= 1 && party.nextStep(s, id)) taps--;
      ctx.mem.taps = Math.min(taps, 4);
      if (ctx.focus) party.djSet(s);
    } else if (ctx.sinceCheck >= 0 && ctx.sinceCheck < ctx.dt) {
      for (const id of halls) for (let k = 0; k < 12 && party.nextStep(s, id); k++);
      if (ctx.focus) party.djSet(s);
    }
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('party:hall') || label === 'party:bar' || label.startsWith('party:crew'))
      ctx.stamp(`${label} (${fmt(party.fullRate(s))} 🪩/s all partying, auto ${fmt(party.autoRate(s))}, ${s.games.party.parties} parties, party boost ×${fmt(incomeMult(s, 'party'))})`);
  },
  report: (s) =>
    `party: ${fmt(party.fullRate(s))} 🪩/s all partying, auto ${fmt(party.autoRate(s))}, ${party.owned(s).length} halls (${party
      .owned(s)
      .map((h) => s.games.party.halls[h.id].level)
      .join('/')}), bar ${s.games.party.bar}, upg ${JSON.stringify(s.games.party.upg)}`,
  summary: (s) => {
    const p = s.games.party;
    return `vibes=${fmt(s.lifetime.vibes)} halls=${party.owned(s).map((h) => `${h.id}:${p.halls[h.id].level}`).join(',')} bar=${p.bar} crew=${JSON.stringify(p.crew)} partyUpg=${JSON.stringify(p.upg)} parties=${p.parties}`;
  },
};
