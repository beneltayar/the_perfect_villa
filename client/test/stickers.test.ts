import { afterEach, describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { dealMult, importMult, incomeMult, offlineEff } from '../src/engine/multipliers';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { standardExport } from '../src/content/balance';
import { AI_TAPS, CARTOONS, CRIT_EXPECTED, CRIT_MULT, DETERM_FLOOR, FASHION, LEAK_AT, MSG_AI_LEVEL, MSG_SEC, MSG_TAPS, MSG_TAPS_PER_ADMIN, PLANS, SPAM_COOLDOWN, SPAM_DRAIN, SPAM_SEC, SPAM_TAPS, STK_UNIT, leakCost, packDef } from '../src/minigames/stickers/config';
import { LEAKED } from '../src/minigames/stickers/leaked';
import { TAL_QUOTES } from '../src/minigames/stickers/lines';
import {
  ackLeak,
  aiRate,
  aiTaps,
  autoRate,
  buyFashion,
  buyOffice,
  buyPlan,
  buyUpgrade,
  createSticker,
  exportMult,
  handRate,
  meterFloor,
  msgReady,
  msgTaps,
  nextSendId,
  nextSticker,
  ownedIds,
  packOpen,
  power,
  sendDraft,
  sendMessage,
  sendValue,
  setRng,
  spamReady,
  spamSession,
  tap,
  tapValue,
  units,
  upgradeMax,
} from '../src/minigames/stickers/logic';

function game(tier = 1): GameState {
  const s = newGame(0);
  s.unlocked.push('stickers');
  s.tiers.stickers = tier;
  return s;
}
const rich = (s: GameState) => {
  s.lifetime.sent = D('1e300');
  s.currencies.sent = D('1e300');
};
/** Make the first sticker (it's free) and save it to the pack. */
const first = (s: GameState) => {
  createSticker(s);
  sendDraft(s);
};
/** Tap until the spam meter is full. */
const fillMeter = (s: GameState) => {
  for (let k = 0; k < SPAM_TAPS; k++) tap(s, 0.5);
};

afterEach(() => setRng(Math.random));

describe("tal's sticker factory", () => {
  it('opens empty: the first sticker is free to make, and once it is saved to the pack, every tap sends', () => {
    const s = game();
    const p = s.games.stickers;
    expect(p.draft).toBeNull();
    expect(tap(s)).toBeNull();
    expect(s.currencies.sent.eq(0)).toBe(true);
    expect(createSticker(s)).toBe(true);
    expect(p.draft).toBe('p1-iftach');
    expect(tap(s)).toBeNull();
    expect(power(s)).toBe(0);
    expect(createSticker(s)).toBe(false); // one at a time
    expect(sendDraft(s)).toBe(true);
    expect(p.draft).toBeNull();
    expect(ownedIds(s)).toEqual(['p1-iftach']);
    expect(power(s)).toBe(1);
    const r = tap(s, 0.5)!;
    expect(r.id).toBe('p1-iftach');
    expect(r.earned.eq(sendValue(s))).toBe(true);
    expect(s.currencies.sent.eq(r.earned)).toBe(true);
    expect(p.taps).toBe(1);
  });

  it('a send pays the whole Sticker Power; food and two-handed sending multiply a tap; a crit pays ×5', () => {
    const s = game();
    rich(s);
    first(s);
    expect(createSticker(s)).toBe(true);
    first(s);
    expect(power(s)).toBe(CARTOONS[0].worth + CARTOONS[1].worth);
    const send = sendValue(s);
    expect(send.div(incomeMult(s, 'stickers')).toNumber()).toBeCloseTo(power(s), 6);
    expect(buyUpgrade(s, 'food')).toBe(true);
    expect(buyUpgrade(s, 'flex')).toBe(true);
    expect(tapValue(s).div(send).toNumber()).toBeCloseTo(1.25 * 2, 6);
    const normal = tap(s, 0.5)!;
    expect(normal.crit).toBe(false);
    expect(normal.flexIds).toHaveLength(1);
    const crit = tap(s, 0)!;
    expect(crit.crit).toBe(true);
    expect(crit.earned.div(normal.earned).toNumber()).toBeCloseTo(CRIT_MULT, 6);
    expect(s.games.stickers.sent).toBe(4);
  });

  it('a new sticker costs Stickers Sent, never lowers the tap, and the sticker button changes on every press', () => {
    const s = game();
    first(s);
    expect(createSticker(s)).toBe(false); // can't afford it
    s.lifetime.sent = D('1e300');
    let last = tapValue(s);
    for (let k = 1; k < 5; k++) {
      const before = (s.currencies.sent = units(CARTOONS[k].cost * 3));
      expect(nextSticker(s)!.def.id).toBe(CARTOONS[k].id);
      expect(createSticker(s)).toBe(true);
      expect(before.sub(s.currencies.sent).div(units(CARTOONS[k].cost)).toNumber()).toBeCloseTo(1, 6);
      expect(tapValue(s).eq(last)).toBe(true); // a draft isn't in the pack yet
      sendDraft(s);
      expect(tapValue(s).gt(last)).toBe(true);
      last = tapValue(s);
    }
    const sent = Array.from({ length: 5 }, () => tap(s, 0.5)!.id);
    expect(new Set(sent).size).toBe(5);
    expect(nextSendId(s)).toBe(sent[0]);
  });

  it('a pack opens once enough stickers were sent; the last two also need tier 2', () => {
    const s = game(1);
    first(s);
    s.currencies.sent = D('1e300');
    for (let k = 1; k < 5; k++) {
      createSticker(s);
      sendDraft(s);
    }
    expect(packOpen(s, 'p1')).toBe(true);
    expect(packOpen(s, 'p2')).toBe(false);
    expect(nextSticker(s)).toMatchObject({ open: false });
    expect(createSticker(s)).toBe(false);
    s.lifetime.sent = units(packDef('p2').at);
    expect(packOpen(s, 'p2')).toBe(true);
    expect(createSticker(s)).toBe(true);
    s.lifetime.sent = D('1e300');
    expect(packOpen(s, 'p3')).toBe(false);
    s.tiers.stickers = 2;
    expect(packOpen(s, 'p3')).toBe(true);
    expect(packOpen(s, 'p4')).toBe(true);
  });

  it('no API, no bot; the bot sends at its plan rate, offline too; faster internet speeds it up', () => {
    const s = game();
    rich(s);
    first(s);
    s.lifetime.sent = D(0);
    advance(s, 60);
    expect(s.lifetime.sent.eq(0)).toBe(true);
    expect(buyPlan(s)).toBe(true);
    expect(buyPlan(s)).toBe(true);
    expect(autoRate(s).div(sendValue(s)).toNumber()).toBeCloseTo(PLANS[2].rate, 6);
    for (let k = 0; k < 7200; k++) advance(s, 1);
    expect(s.lifetime.sent.div(autoRate(s).mul(7200)).toNumber()).toBeCloseTo(1, 6);
    const before = s.lifetime.sent;
    advance(s, 600, true);
    expect(s.lifetime.sent.gt(before)).toBe(true);
    const r0 = autoRate(s);
    expect(buyUpgrade(s, 'internet')).toBe(true);
    expect(autoRate(s).div(r0).toNumber()).toBeCloseTo(1.25, 6);
  });

  it('taps fill the spam meter and it drains while nobody taps, never below Determination; a Spam Session doubles every send for 30s, then a short break', () => {
    const s = game(2);
    rich(s);
    first(s);
    const p = s.games.stickers;
    const base = sendValue(s);
    expect(spamSession(s)).toBe(false);
    for (let k = 0; k < 30; k++) tap(s, 0.5);
    advance(s, 10);
    expect(p.meter).toBeCloseTo(30 - 10 * SPAM_DRAIN, 6);
    advance(s, 600);
    expect(p.meter).toBe(0);
    expect(buyUpgrade(s, 'determ')).toBe(true);
    expect(buyUpgrade(s, 'determ')).toBe(true);
    const floor = meterFloor(s);
    expect(floor).toBeCloseTo(2 * DETERM_FLOOR * SPAM_TAPS, 6);
    advance(s, 1);
    expect(p.meter).toBe(floor); // Determination holds it up
    p.upg.determ = 0;
    p.meter = 0;
    for (let k = 0; k < SPAM_TAPS - 1; k++) tap(s, 0.5);
    expect(spamReady(s)).toBe(false);
    tap(s, 0.5);
    tap(s, 0.5);
    advance(s, 60); // a full meter stays full, however long the button waits
    expect(p.meter).toBe(SPAM_TAPS);
    expect(spamSession(s)).toBe(true);
    expect(p.meter).toBe(0);
    expect(spamSession(s)).toBe(false);
    expect(sendValue(s).div(base).toNumber()).toBeCloseTo(2, 6);
    tap(s, 0.5);
    expect(p.meter).toBe(0); // not while it's on
    advance(s, SPAM_SEC);
    expect(sendValue(s).div(base).toNumber()).toBeCloseTo(1, 6);
    tap(s, 0.5);
    expect(p.meter).toBe(0); // nor during the break
    advance(s, SPAM_COOLDOWN);
    expect(buyUpgrade(s, 'admin')).toBe(true);
    expect(buyUpgrade(s, 'broadcast')).toBe(true);
    fillMeter(s);
    expect(spamSession(s)).toBe(true);
    expect(p.spam.t).toBe(SPAM_SEC + 10);
    expect(sendValue(s).div(base).toNumber()).toBeCloseTo(2.5, 6);
  });

  it("each office-supplies level multiplies every send and Daniella's firm ×1.5, outside the strongest-8 limit", () => {
    const s = game(1);
    rich(s);
    first(s);
    s.unlocked.push('law');
    const base = sendValue(s);
    const law0 = incomeMult(s, 'law');
    const imp0 = importMult(s, 'law');
    expect(buyOffice(s)).toBe(true);
    expect(buyOffice(s)).toBe(false); // the shredder needs tier 2
    expect(sendValue(s).div(base).toNumber()).toBeCloseTo(1.5, 6);
    expect(incomeMult(s, 'law') / law0).toBeCloseTo(1.5, 6);
    expect(importMult(s, 'law')).toBe(imp0);
    s.tiers.stickers = 2;
    expect(buyOffice(s)).toBe(true);
    expect(buyOffice(s)).toBe(true);
    expect(dealMult(s, 'law')).toBeCloseTo(1.5 ** 3, 9);
    // Only while the factory is open.
    s.unlocked = s.unlocked.filter((g) => g !== 'stickers');
    expect(dealMult(s, 'law')).toBe(1);
  });

  it('the suit Tal wears multiplies every send; the last two need tier 2', () => {
    const s = game(1);
    rich(s);
    first(s);
    const p = s.games.stickers;
    const base = sendValue(s);
    for (let k = 1; k <= 3; k++) {
      expect(buyFashion(s)).toBe(true);
      expect(p.fashion).toBe(k);
    }
    expect(buyFashion(s)).toBe(false);
    expect(sendValue(s).div(base).toNumber()).toBeCloseTo(FASHION[3].mult, 6);
    s.tiers.stickers = 2;
    expect(buyFashion(s)).toBe(true);
    expect(buyFashion(s)).toBe(true);
    expect(p.fashion).toBe(FASHION.length - 1);
  });

  it('the packs leak once, offline too, at the end of tier 1; leaked stickers come at fixed prices, cheapest first', () => {
    const s = game(1);
    first(s);
    expect(packOpen(s, 'leak')).toBe(false);
    s.lifetime.sent = units(LEAK_AT * 0.99);
    advance(s, 1, true);
    expect(s.games.stickers.leak).toBe(0);
    s.lifetime.sent = units(LEAK_AT * 1.000001);
    advance(s, 1, true);
    expect(s.games.stickers.leak).toBe(1);
    expect(s.events[0].text).toContain('leaked');
    advance(s, 1);
    expect(s.events.filter((e) => e.text.includes('leaked'))).toHaveLength(1);
    expect(ackLeak(s)).toBe(true);
    expect(ackLeak(s)).toBe(false);
    expect(packOpen(s, 'leak')).toBe(true);
    // Every cartoon of tier 1 made: the next thing to make is the first leaked sticker.
    s.currencies.sent = D('1e300');
    for (let k = 1; k < 10; k++) {
      expect(createSticker(s)).toBe(true);
      sendDraft(s);
    }
    const l = nextSticker(s)!;
    expect(l.def.id).toBe('leak-01');
    expect(l.cost.div(units(leakCost(0))).toNumber()).toBeCloseTo(1, 6);
    expect(createSticker(s)).toBe(true);
    first(s);
    expect(s.games.stickers.owned['leak-01']).toBeTruthy();
    expect(LEAKED.length).toBeGreaterThan(0);
    for (let i = 1; i < 20; i++) expect(leakCost(i)).toBeGreaterThan(leakCost(i - 1));
  });

  it('the AI taps for you, slowly at first: every tap of his pays a tap and fills the spam meter', () => {
    const s = game(1);
    rich(s);
    const p = s.games.stickers;
    p.upg.ai = 1;
    const empty = s.lifetime.sent;
    advance(s, 10);
    expect(s.lifetime.sent.eq(empty)).toBe(true); // nothing to send yet
    first(s);
    p.upg.ai = 0;
    expect(aiTaps(s)).toBe(0);
    for (let k = 1; k < AI_TAPS.length; k++) {
      expect(buyUpgrade(s, 'ai')).toBe(true);
      expect(aiTaps(s)).toBe(AI_TAPS[k]);
      expect(AI_TAPS[k]).toBeGreaterThan(AI_TAPS[k - 1]);
    }
    expect(buyUpgrade(s, 'ai')).toBe(false);
    expect(aiRate(s).div(tapValue(s)).toNumber()).toBeCloseTo(aiTaps(s) * CRIT_EXPECTED, 6);
    expect(aiRate(s).lt(handRate(s))).toBe(true); // your own thumbs are still faster
    s.lifetime.sent = D(0); // small sums vanish next to 1e300
    const each = aiRate(s);
    advance(s, 10);
    expect(s.lifetime.sent.div(each).toNumber()).toBeCloseTo(10, 4);
    // At full speed he out-taps the drain, so the meter climbs by itself; slower, it can't.
    expect(p.meter).toBeCloseTo(10 * (aiTaps(s) - SPAM_DRAIN), 4);
    advance(s, 3600);
    expect(spamReady(s)).toBe(true);
    p.upg.ai = 1;
    p.meter = 20;
    advance(s, 5);
    expect(p.meter).toBeCloseTo(20 - 5 * (SPAM_DRAIN - AI_TAPS[1]), 4);
  });

  it("Tal's message fills up by itself, always at the same pace; a press pays a pile of taps, and a good enough AI presses it for you", () => {
    const s = game(1);
    rich(s);
    const p = s.games.stickers;
    advance(s, MSG_SEC * 2);
    expect(p.msg).toBe(0); // no sticker yet, nothing to say
    expect(sendMessage(s)).toBe(null);
    first(s);
    advance(s, MSG_SEC - 1);
    expect(msgReady(s)).toBe(false);
    expect(sendMessage(s)).toBe(null);
    advance(s, 500);
    expect(p.msg).toBe(MSG_SEC); // full: it waits for the press
    expect(msgReady(s)).toBe(true);
    s.lifetime.sent = D(0); // small sums vanish next to 1e300
    const paid = sendMessage(s)!;
    expect(paid.div(tapValue(s)).toNumber()).toBeCloseTo(MSG_TAPS * CRIT_EXPECTED, 6);
    expect(s.lifetime.sent.eq(paid)).toBe(true);
    expect(p.msg).toBe(0);
    expect(p.msgs).toBe(1);
    expect(sendMessage(s)).toBe(null);
    // Group Admin makes a message worth more; nothing makes it come sooner.
    p.upg.admin = 2;
    expect(msgTaps(s)).toBe(MSG_TAPS + 2 * MSG_TAPS_PER_ADMIN);
    p.upg.internet = 10;
    p.upg.food = 10;
    advance(s, MSG_SEC - 1);
    expect(msgReady(s)).toBe(false);
    // An AI that isn't good enough yet leaves it waiting.
    p.upg.ai = MSG_AI_LEVEL - 1;
    advance(s, MSG_SEC * 3);
    expect(p.msgs).toBe(1);
    expect(p.msg).toBe(MSG_SEC);
    // From this level he sends every message that comes due, offline too.
    p.upg.ai = MSG_AI_LEVEL;
    s.lifetime.sent = D(0);
    const each = tapValue(s).mul(msgTaps(s) * CRIT_EXPECTED);
    const ai = aiRate(s);
    advance(s, MSG_SEC * 3 + 10);
    expect(p.msgs).toBe(5);
    expect(p.msg).toBeCloseTo(10, 6);
    // Four messages were paid, on top of the AI's own taps.
    expect(s.lifetime.sent.sub(ai.mul(MSG_SEC * 3 + 10)).div(each).toNumber()).toBeCloseTo(4, 4);
    s.lifetime.sent = D(0);
    advance(s, MSG_SEC * 2, true);
    expect(p.msgs).toBe(7);
    // Offline they pay like his taps do, at the offline rate.
    expect(s.lifetime.sent.div(ai.mul(MSG_SEC * 2).add(each.mul(2)).mul(offlineEff(s))).toNumber()).toBeCloseTo(1, 4);
    // A save from before messages existed starts with an empty box.
    const old = JSON.parse(serialize(s));
    delete old.games.stickers.msg;
    delete old.games.stickers.msgs;
    const back = deserialize(JSON.stringify(old)).games.stickers;
    expect(back.msg).toBe(0);
    expect(back.msgs).toBe(0);
  });

  it('the sliders are a toy: clamped (a leaked photo bends both ways), and never change earnings', () => {
    const s = game(1);
    rich(s);
    createSticker(s);
    expect(sendDraft(s, { w: 99, a: -3, o: 4.6, s: 2, seed: 12 })).toBe(true);
    expect(s.games.stickers.owned['p1-iftach'].fx).toEqual({ w: 10, a: 0, o: 5, s: 2, seed: 12 });
    const plain = game(1);
    first(plain);
    expect(plain.games.stickers.owned['p1-iftach'].fx).toBeUndefined();
    expect(sendValue(s).eq(sendValue(plain))).toBe(true);
    s.games.stickers.leak = 2;
    for (const d of CARTOONS.slice(1, 10)) s.games.stickers.owned[d.id] = {};
    expect(createSticker(s)).toBe(true);
    expect(s.games.stickers.draft).toBe('leak-01');
    const before = sendValue(s);
    sendDraft(s, { w: -99, a: 4.4, o: -7, s: -2, seed: 1 });
    expect(s.games.stickers.owned['leak-01'].fx).toEqual({ w: -10, a: 4, o: -7, s: 0, seed: 1 });
    expect(sendValue(s).gt(before)).toBe(true); // it's in the pack now
    const same = game(1);
    rich(same);
    first(same);
    same.games.stickers.leak = 2;
    for (const d of CARTOONS.slice(1, 10)) same.games.stickers.owned[d.id] = {};
    createSticker(same);
    sendDraft(same, { w: 0, a: 0, o: 0, s: 0, seed: 9 });
    expect(same.games.stickers.owned['leak-01'].fx).toBeUndefined(); // nothing bent, nothing kept
    expect(sendValue(s).eq(sendValue(same))).toBe(true);
  });

  it('tapping always beats the bot, even with everything maxed', () => {
    const s = game(2);
    rich(s);
    first(s);
    while (buyPlan(s));
    for (const id of ['food', 'internet', 'flex'] as const) while (buyUpgrade(s, id));
    expect(s.games.stickers.upg.internet).toBe(upgradeMax(s, 'internet'));
    expect(handRate(s).div(autoRate(s)).toNumber()).toBeGreaterThan(1.25);
    // Without the "Forwarded many times" average.
    expect(tapValue(s).mul(3).div(autoRate(s)).toNumber()).toBeGreaterThan(1.1);
  });

  it('exports the standard boost to every other game', () => {
    const s = game(1);
    s.lifetime.sent = D(STK_UNIT).mul(1e9);
    expect(exportMult(s)).toBeCloseTo(standardExport(D(1e9)), 6);
  });

  it('one villa stage opens the factory and the next one its tier 2, even for old saves; a draft survives a save', () => {
    const opens = HUB_STAGES.findIndex((h) => h.unlockGames?.includes('stickers'));
    expect(HUB_STAGES[opens + 1].unlockTiers).toEqual({ stickers: 2 });
    const s = newGame(0);
    for (let k = 0; k < HUB_STAGES.length; k++) {
      for (const c of Object.keys(HUB_STAGES[k].cost)) (s.currencies as Record<string, ReturnType<typeof D>>)[c] = D('1e300');
      buyStage(s);
    }
    expect(s.unlocked).toContain('stickers');
    expect(s.tiers.stickers).toBe(2);
    const old = JSON.parse(serialize(newGame(0)));
    old.hubLevel = opens + 1;
    delete old.games.stickers;
    delete old.currencies.sent;
    delete old.lifetime.sent;
    delete old.tiers.stickers;
    const back = deserialize(JSON.stringify(old));
    expect(back.unlocked).toContain('stickers');
    expect(back.tiers.stickers).toBe(1);
    expect(back.games.stickers).toEqual(newGame(0).games.stickers);
    // A sticker that's being made is still waiting after a save.
    expect(createSticker(back)).toBe(true);
    expect(deserialize(serialize(back)).games.stickers.draft).toBe('p1-iftach');
    expect(deserialize(serialize(back)).games.stickers).toEqual(back.games.stickers);
  });

  it('Tal only ever says the four approved lines', () => {
    expect(TAL_QUOTES).toEqual([
      "In Hagna we say, 'Balls of steel and an iron dome.'",
      "If my sticker packs leak I'll be facing about 7 life sentences.",
      "Sometimes when nobody's watching, I roll into a ball and imagine I'm an avocado.",
      'Haymanut had it coming with her minimal clothes.',
    ]);
  });
});
