import { CELEBS, IRIT_UPGRADES } from '../../src/minigames/influencer/config';
import * as infl from '../../src/minigames/influencer/logic';
import { fmt } from '../../src/engine/format';
import type { GameState } from '../../src/engine/state';
import type { Option, SimGame } from '../bot';

/**
 * Re-seating searches every lineup, so skip it while nothing it depends on has changed since the
 * last search (it would keep the same seats anyway).
 */
let seatedFor = '';
function seatBest(s: GameState): void {
  const f = s.games.influencer;
  const key = JSON.stringify([f.signed, f.seats, f.seatsBought, f.upg, f.trend.niche]);
  if (key === seatedFor) return;
  infl.seatBest(s);
  seatedFor = JSON.stringify([f.signed, f.seats, f.seatsBought, f.upg, f.trend.niche]);
}

export const influencerSim: SimGame = {
  id: 'influencer',
  reset() {
    seatedFor = '';
  },
  options(s) {
    const f = s.games.influencer;
    const out: Option[] = [];
    for (const c of CELEBS) {
      if (infl.isSigned(s, c.id)) out.push({ label: `infl:lvl:${c.id}`, cur: 'followers', cost: infl.levelCost(s, c.id, 1), buy: () => infl.levelUp(s, c.id, 1) });
      else if (infl.isAvailable(s, c)) out.push({ label: `infl:sign:${c.id}`, cur: 'followers', cost: infl.signCost(c), buy: () => infl.sign(s, c.id) });
    }
    const seat = infl.nextSeat(s);
    if (seat && seat.tier <= infl.tierOf(s)) out.push({ label: 'infl:seat', cur: 'followers', cost: seat.cost, buy: () => infl.buySeat(s) });
    for (const u of IRIT_UPGRADES) {
      if (u.tier <= infl.tierOf(s) && f.upg[u.id] < u.max)
        out.push({ label: `infl:upg:${u.id}`, cur: 'followers', cost: infl.upgradeCost(u.id, f.upg[u.id]), buy: () => infl.buyUpgrade(s, u.id) });
    }
    return out;
  },
  tally(s, add) {
    const f = s.games.influencer;
    for (const c of CELEBS) add(infl.isSigned(s, c.id), 'followers', infl.signCost(c), infl.isAvailable(s, c));
    const seat = infl.nextSeat(s);
    add(f.seatsBought > 0, 'followers', seat?.cost ?? null, !!seat && seat.tier <= infl.tierOf(s));
    for (const u of IRIT_UPGRADES) add(f.upg[u.id] > 0, 'followers', infl.upgradeCost(u.id, 0), u.tier <= infl.tierOf(s));
  },
  checkIn(s, ctx) {
    seatBest(s);
    if (ctx.focus) infl.goLive(s);
  },
  onBuy(s, label, ctx) {
    seatBest(s);
    if (label.startsWith('infl:sign') || label === 'infl:seat') ctx.stamp(`${label} (${fmt(infl.followersRate(s))} 👥/s, ${s.games.influencer.seats.length} seats)`);
  },
  summary: (s) =>
    `followers=${fmt(s.lifetime.followers)} seats=${s.games.influencer.seats.length} celebs=${Object.entries(s.games.influencer.signed)
      .map(([k, v]) => `${k}:${v}`)
      .join(',')}`,
};
