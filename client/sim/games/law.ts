import { LAWYERS, LAW_UPGRADES, OFFICES, STAFF } from '../../src/minigames/law/config';
import * as law from '../../src/minigames/law/logic';
import { fmt } from '../../src/engine/format';
import { incomeMult } from '../../src/engine/multipliers';
import type { Option, SimGame } from '../bot';

/**
 * Daniella's Law Firm: the reference example for a new game's sim bot (see CONTRIBUTING.md).
 * `options` lists every purchase, `tally` counts items for the progression chart, and `tick` plays
 * the manual steps the way a real player would. Like every bot, it fires the game's temporary
 * boost only while this is the newest game (`ctx.focus`).
 */
export const lawSim: SimGame = {
  id: 'law',
  options(s) {
    const f = s.games.law;
    const tier = law.tierOf(s);
    const out: Option[] = [];
    const next = law.nextLawyer(s);
    if (next && law.isAvailable(s, next.l)) out.push({ label: `law:hire:${next.l.id}`, cur: 'fees', cost: next.cost, buy: () => law.hireLawyer(s) });
    for (const l of law.hired(s)) out.push({ label: `law:train:${l.id}`, cur: 'fees', cost: law.trainCost(s, l.id, 1), buy: () => law.train(s, l.id, 1) });
    const off = law.nextOffice(s);
    if (off && off.tier <= tier) out.push({ label: 'law:office', cur: 'fees', cost: off.cost, buy: () => law.moveOffice(s) });
    for (const x of STAFF) if (!f.staff[x.id]) out.push({ label: `law:staff:${x.id}`, cur: 'fees', cost: law.staffCost(x.id), buy: () => law.hireStaff(s, x.id) });
    for (const u of LAW_UPGRADES)
      if (law.upgradeShown(s, u.id) && f.upg[u.id] < u.max)
        out.push({ label: `law:upg:${u.id}`, cur: 'fees', cost: law.upgradeCost(u.id, f.upg[u.id]), buy: () => law.buyUpgrade(s, u.id) });
    return out;
  },
  tally(s, add) {
    const f = s.games.law;
    const tier = law.tierOf(s);
    const next = law.nextLawyer(s);
    LAWYERS.slice(1).forEach((l) => add(!!f.desks[l.id], 'fees', next?.l.id === l.id ? next.cost : null, law.isAvailable(s, l)));
    const off = law.nextOffice(s);
    OFFICES.slice(1).forEach((o, i) => add(f.office > i, 'fees', off?.i === i + 1 ? off.cost : null, o.tier <= tier));
    for (const x of STAFF) add(f.staff[x.id], 'fees', law.staffCost(x.id));
    for (const u of LAW_UPGRADES) add(f.upg[u.id] > 0, 'fees', law.upgradeCost(u.id, 0), law.upgradeShown(s, u.id));
  },
  // Run the firm: the active player taps about 3 times a second and objects whenever Daniella can;
  // the semi-idle one works every desk at each check-in.
  tick(s, ctx) {
    const desks = law.hired(s).map((l) => l.id).reverse();
    if (ctx.bot.active) {
      let taps = (ctx.mem.taps ?? 0) + 3 * ctx.dt;
      for (const id of desks) while (taps >= 1 && law.nextStep(s, id)) taps--;
      ctx.mem.taps = Math.min(taps, 3);
      if (ctx.focus) law.object(s);
    } else if (ctx.sinceCheck >= 0 && ctx.sinceCheck < ctx.dt) {
      for (const id of desks) for (let k = 0; k < 8 && law.nextStep(s, id); k++);
      if (ctx.focus) law.object(s);
    }
  },
  onBuy(s, label, ctx) {
    if (label.startsWith('law:hire') || label === 'law:office' || label.startsWith('law:staff'))
      ctx.stamp(`${label} (${fmt(law.fullRate(s))} ⚖️/s by hand, auto ${fmt(law.autoRate(s))}, ${s.games.law.cases} cases, law boost ×${fmt(incomeMult(s, 'law'))})`);
  },
  report: (s) =>
    `law: ${fmt(law.fullRate(s))} ⚖️/s by hand, auto ${fmt(law.autoRate(s))}, ${law.hired(s).length} lawyers (${law
      .hired(s)
      .map((l) => s.games.law.desks[l.id].level)
      .join('/')}), office ${s.games.law.office}, upg ${JSON.stringify(s.games.law.upg)}`,
  summary: (s) => {
    const f = s.games.law;
    return `fees=${fmt(s.lifetime.fees)} lawyers=${law.hired(s).map((l) => `${l.id}:${f.desks[l.id].level}`).join(',')} office=${f.office} staff=${JSON.stringify(f.staff)} lawUpg=${JSON.stringify(f.upg)} cases=${f.cases} won=${f.won}`;
  },
};
