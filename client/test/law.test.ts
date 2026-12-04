import { afterEach, describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { ROSTER } from '../src/content/roster';
import { importMult } from '../src/engine/multipliers';
import { AVG_CASE, COURT_SEC, OBJ_COOLDOWN, PAGES, PARALEGAL_SEC, RECESS_SEC, SETTLE, caseDef } from '../src/minigames/law/config';
import {
  autoCycleSec,
  autoRate,
  deskFee,
  fileCase,
  hireLawyer,
  hireStaff,
  meet,
  moveOffice,
  nextStep,
  object,
  setRng,
  signPage,
  train,
} from '../src/minigames/law/logic';

function game(tier = 2): GameState {
  const s = newGame(0);
  s.unlocked.push('law');
  s.tiers.law = tier;
  return s;
}
const rich = (s: GameState) => {
  s.lifetime.fees = D('1e300');
  s.currencies.fees = D('1e300');
};

afterEach(() => setRng(Math.random));

describe('law firm', () => {
  it('a case by hand: meet, sign every page, file; the hearing pays the fee for a win', () => {
    setRng(() => 0.45); // the contract dispute, and a win at 60%
    const s = game();
    const d = s.games.law.desks.daniella;
    expect(signPage(s, 'daniella')).toBe(false); // nobody at the desk yet
    expect(meet(s, 'daniella')).toBe(true);
    expect(d.case).toBe('contract');
    expect(fileCase(s, 'daniella')).toBe(false); // not signed
    for (let i = 0; i < PAGES; i++) expect(signPage(s, 'daniella')).toBe(true);
    expect(fileCase(s, 'daniella')).toBe(true);
    expect(d.phase).toBe('court');
    advance(s, COURT_SEC);
    expect(d.phase).toBe('recess');
    expect(d.won).toBe(true);
    expect(s.lifetime.fees.div(deskFee(s, 'daniella')).toNumber()).toBeCloseTo(1, 6);
    advance(s, RECESS_SEC);
    expect(d.phase).toBe('door');
    expect(s.games.law.cases).toBe(1);
  });

  it('a lost case still settles; "Objection!" wins it and doubles the fee, then needs a break', () => {
    setRng(() => 0.99); // the patent war, and a loss
    const lose = game();
    while (nextStep(lose, 'daniella'));
    advance(lose, COURT_SEC);
    expect(lose.games.law.desks.daniella.won).toBe(false);
    expect(lose.lifetime.fees.div(deskFee(lose, 'daniella')).toNumber()).toBeCloseTo(caseDef('patent').mult * SETTLE, 6);
    const win = game();
    while (nextStep(win, 'daniella'));
    expect(object(win)).toBe(true);
    expect(object(win)).toBe(false);
    advance(win, COURT_SEC);
    expect(win.games.law.desks.daniella.won).toBe(true);
    expect(win.lifetime.fees.div(deskFee(win, 'daniella')).toNumber()).toBeCloseTo(caseDef('patent').mult * 2, 6);
    advance(win, OBJ_COOLDOWN + 20);
    expect(object(win)).toBe(true);
  });

  it('without staff a desk waits; nextStep walks it through one tap at a time', () => {
    const s = game();
    advance(s, 100);
    expect(s.games.law.desks.daniella.phase).toBe('door');
    let taps = 0;
    while (nextStep(s, 'daniella')) taps++;
    expect(taps).toBe(1 + PAGES + 1);
  });

  it('the full staff runs every desk on its own, offline too, at about the advertised rate', () => {
    const s = game();
    rich(s);
    for (const x of ['reception', 'runner', 'paralegal'] as const) expect(hireStaff(s, x)).toBe(true);
    expect(hireLawyer(s)).toBe(true);
    expect(autoCycleSec(s)).toBeCloseTo(PARALEGAL_SEC + COURT_SEC + RECESS_SEC);
    s.lifetime.fees = D(0);
    let i = 0;
    const seq = [0.1, 0.3, 0.5, 0.7, 0.9];
    setRng(() => seq[i++ % seq.length]);
    for (let k = 0; k < 7200; k++) advance(s, 1);
    expect(s.lifetime.fees.div(autoRate(s).mul(7200)).toNumber()).toBeCloseTo(1, 1);
    const before = s.games.law.cases;
    advance(s, 600, true);
    expect(s.games.law.cases).toBeGreaterThan(before);
    expect(AVG_CASE).toBeCloseTo(1);
  });

  it('lawyers, training and offices make fees bigger; new lawyers wait for lifetime Fees and tier 2', () => {
    const s = game(1);
    s.currencies.fees = D('1e300');
    expect(hireLawyer(s)).toBe(false);
    s.lifetime.fees = D('1e300');
    const base = deskFee(s, 'daniella');
    expect(train(s, 'daniella', 24)).toBe(true);
    expect(moveOffice(s)).toBe(true);
    expect(deskFee(s, 'daniella').div(base).toNumber()).toBeCloseTo(25 * 2 * 1.5);
    for (let k = 0; k < 20; k++) hireLawyer(s);
    expect(Object.keys(s.games.law.desks)).toHaveLength(5);
    s.tiers.law = 2;
    expect(hireLawyer(s)).toBe(true);
  });

  it('villa stage 9 opens the firm and stage 10 Big Law, even for old saves; it survives a save mid-case', () => {
    const s = newGame(0);
    for (let k = 0; k < 10; k++) {
      for (const c of Object.keys(HUB_STAGES[k].cost)) (s.currencies as Record<string, ReturnType<typeof D>>)[c] = D('1e300');
      buyStage(s);
    }
    expect(s.unlocked).toContain('law');
    expect(s.tiers.law).toBe(2);
    const old = JSON.parse(serialize(newGame(0)));
    old.hubLevel = 9;
    delete old.games.law;
    delete old.currencies.fees;
    delete old.lifetime.fees;
    const back = deserialize(JSON.stringify(old));
    expect(back.unlocked).toContain('law');
    meet(back, 'daniella');
    signPage(back, 'daniella');
    expect(deserialize(serialize(back)).games.law).toEqual(back.games.law);
  });

  it('outside boosts come from the 8 strongest games, so opening a tenth never lowers them', () => {
    const s = newGame(0);
    for (const g of ROSTER.slice(0, 9)) if (!s.unlocked.includes(g.id)) s.unlocked.push(g.id);
    for (const c of Object.keys(s.lifetime)) (s.lifetime as Record<string, ReturnType<typeof D>>)[c] = D('1e200');
    const before = importMult(s, 'otaku');
    s.unlocked.push('law');
    expect(importMult(s, 'otaku')).toBeGreaterThanOrEqual(before);
    expect(importMult(s, 'otaku')).toBeCloseTo(before, -Math.log10(before) + 6);
  });
});
