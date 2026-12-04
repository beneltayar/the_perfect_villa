import { afterEach, describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { COOK_SEC, GRADE_WORTH, GRANDKIDS_CLEAN, POT_SIZE, STREAK_BONUS, TASTE_NEED, TASTE_SEC, grandmaDef } from '../src/minigames/kitchen/config';
import {
  BEAT_AT,
  autoRate,
  binLeaf,
  boardRoom,
  buyRecipe,
  cook,
  coreOut,
  flip,
  flipMult,
  fold,
  fridayRush,
  hireGrandma,
  hireHelper,
  isOnBeat,
  layLeaf,
  potValue,
  rollTurn,
  setRng,
  spoon,
  startTasting,
} from '../src/minigames/kitchen/logic';

function game(tier = 2): GameState {
  const s = newGame(0);
  s.unlocked.push('kitchen');
  s.tiers.kitchen = tier;
  return s;
}
const rich = (s: GameState) => {
  s.lifetime.rolls = D('1e300');
  s.currencies.rolls = D('1e300');
};
/** Roll one leaf by hand: filling `fill`, `hits` of the three turns on the beat. */
function roll(s: GameState, hits = 3, fill = 0.7): void {
  expect(layLeaf(s)).toBe(true);
  if (s.games.kitchen.board.step === 'core') expect(coreOut(s, 0.7)).toBe(true);
  expect(spoon(s, fill)).toBe(true);
  if (s.games.kitchen.board.step === 'fold') {
    expect(rollTurn(s, true)).toBe(false); // fold first
    expect(fold(s, 'L')).toBe(true);
    expect(fold(s, 'L')).toBe(false);
    expect(fold(s, 'R')).toBe(true);
  }
  for (let i = 0; i < 3; i++) expect(rollTurn(s, i < hits)).toBe(true);
}
const lastGrade = (s: GameState) => s.games.kitchen.rolled;

afterEach(() => setRng(Math.random));

describe("roni's grape leaves", () => {
  it('a roll by hand: lay, fill, fold, roll; the beat decides the grade', () => {
    setRng(() => 0.9); // no torn leaves
    const s = game();
    roll(s, 3);
    roll(s, 2);
    roll(s, 1);
    roll(s, 3, 0.3); // too little filling: loose
    roll(s, 3, 0.9); // overstuffed: at best good
    expect(lastGrade(s)).toEqual({ perfect: 1, good: 2, loose: 2, burst: 0 });
    const pot = s.games.kitchen.pots.classic;
    expect(pot.load.rolls).toBe(5);
    expect(pot.load.worth).toBeCloseTo(2 + 1.4 * 2 + 1 * 2);
    // Past a full leaf the filling bursts out: nothing goes in the pot.
    layLeaf(s);
    spoon(s, 1.2);
    expect(s.games.kitchen.rolled.burst).toBe(1);
    expect(pot.load.rolls).toBe(5);
  });

  it('the beat window sits where the ring meets the circle', () => {
    const s = game();
    expect(isOnBeat(s, BEAT_AT)).toBe(true);
    expect(isOnBeat(s, BEAT_AT + 0.05)).toBe(true);
    expect(isOnBeat(s, BEAT_AT - 0.3)).toBe(false);
  });

  it('a torn leaf can be binned before filling', () => {
    setRng(() => 0.01); // torn
    const s = game();
    layLeaf(s);
    expect(s.games.kitchen.board.torn).toBe(true);
    expect(binLeaf(s)).toBe(true);
    expect(s.games.kitchen.board.step).toBe('leaf');
  });

  it('a full pot cooks, then the flip pays: a clean one pays more', () => {
    setRng(() => 0.9);
    const s = game();
    for (let i = 0; i < POT_SIZE; i++) roll(s, 3);
    const pot = s.games.kitchen.pots.classic;
    // Five Perfects in a row: "Kapara!", twice in twelve.
    expect(pot.load.bonus).toBeCloseTo(2 * STREAK_BONUS);
    // A full pot: the next roll goes on the tray.
    roll(s, 3);
    expect(pot.tray.rolls).toBe(1);
    expect(flip(s, 'classic', true)).toBe(false); // not cooked yet
    expect(cook(s, 'classic')).toBe(true);
    advance(s, COOK_SEC);
    expect(pot.phase).toBe('ready');
    const value = potValue(s, 'classic');
    expect(flip(s, 'classic', true)).toBe(true);
    const want = value.mul(POT_SIZE * GRADE_WORTH.perfect * (1 + 2 * STREAK_BONUS) * flipMult(s));
    expect(s.lifetime.rolls.div(want).toNumber()).toBeCloseTo(1, 6);
    // The tray becomes the next pot.
    expect(pot.phase).toBe('filling');
    expect(pot.load.rolls).toBe(1);
    expect(s.games.kitchen.pots_served).toBe(1);
  });

  it('a full pot of Perfects in a row writes a page in the Recipe Book', () => {
    setRng(() => 0.9);
    const s = game();
    for (let i = 0; i < POT_SIZE - 1; i++) roll(s, 3);
    roll(s, 2); // breaks the run
    expect(s.games.kitchen.book.classic).toBeUndefined();
    cook(s, 'classic');
    advance(s, COOK_SEC);
    flip(s, 'classic', false);
    for (let i = 0; i < POT_SIZE; i++) roll(s, 3);
    expect(s.games.kitchen.book.classic).toBe(true);
  });

  it('a new recipe opens once Savta has tasted three Perfects of it', () => {
    setRng(() => 0.9);
    const s = game();
    rich(s);
    expect(buyRecipe(s)).toBe(true);
    const tomato = s.games.kitchen.pots.tomato;
    expect(tomato.tasted).toBe(false);
    // Run out of time: nothing opens.
    expect(startTasting(s, 'tomato')).toBe(true);
    roll(s, 3);
    advance(s, TASTE_SEC + 0.1);
    expect(s.games.kitchen.taste).toBeNull();
    expect(tomato.tasted).toBe(false);
    // Again, properly.
    startTasting(s, 'tomato');
    roll(s, 2); // not Perfect: doesn't count
    for (let k = 0; k < TASTE_NEED; k++) roll(s, 3);
    expect(tomato.tasted).toBe(true);
    expect(s.games.kitchen.recipe).toBe('tomato');
    // Tasting rolls are eaten, not cooked.
    expect(tomato.load.rolls).toBe(0);
  });

  it('the grandmas and the helpers run the whole kitchen by themselves', () => {
    setRng(() => 0.9); // the grandkids miss the clean flip
    const s = game();
    rich(s);
    expect(hireGrandma(s, 'mazal')).toBe(true);
    for (const id of ['timer', 'grandkids'] as const) expect(hireHelper(s, id)).toBe(true);
    s.currencies.rolls = D(0);
    s.lifetime.rolls = D(0);
    const fill = POT_SIZE * grandmaDef('mazal').every;
    advance(s, fill + COOK_SEC + 0.01);
    const pot = s.games.kitchen.pots.classic;
    expect(pot.served).toBe(1);
    expect(s.lifetime.rolls.div(potValue(s, 'classic').mul(POT_SIZE * GRADE_WORTH.good)).toNumber()).toBeCloseTo(1, 4);
    // Average rate: Mazal's worth per second, with the grandkids' clean flips half the time.
    const per = (GRADE_WORTH.good / grandmaDef('mazal').every) * (1 + (flipMult(s) - 1) * GRANDKIDS_CLEAN);
    expect(autoRate(s).div(potValue(s, 'classic')).toNumber()).toBeCloseTo(per, 6);
  });

  it("Savta Shoshana's council lifts every grandma a grade", () => {
    const s = game();
    rich(s);
    hireGrandma(s, 'raya');
    advance(s, grandmaDef('raya').every);
    expect(s.games.kitchen.pots.classic.load.worth).toBeCloseTo(GRADE_WORTH.loose);
    hireGrandma(s, 'shoshana');
    s.games.kitchen.pots.classic.load = { rolls: 0, worth: 0, bonus: 0 };
    advance(s, 30);
    const want = 30 * (GRADE_WORTH.good / grandmaDef('raya').every + GRADE_WORTH.perfect / grandmaDef('shoshana').every);
    expect(s.games.kitchen.pots.classic.load.worth).toBeCloseTo(want, 6);
  });

  it('Friday Rush doubles what pots pay, then needs a rest', () => {
    setRng(() => 0.9);
    const s = game();
    for (let i = 0; i < POT_SIZE; i++) roll(s, 2);
    cook(s, 'classic');
    advance(s, COOK_SEC);
    expect(fridayRush(s)).toBe(true);
    expect(fridayRush(s)).toBe(false);
    const value = potValue(s, 'classic');
    flip(s, 'classic', false);
    expect(s.lifetime.rolls.div(value.mul(POT_SIZE * GRADE_WORTH.good * 2)).toNumber()).toBeCloseTo(1, 6);
  });

  it('nothing to roll into when the pot and the tray are both full', () => {
    setRng(() => 0.9);
    const s = game();
    for (let i = 0; i < 2 * POT_SIZE; i++) roll(s, 2);
    expect(boardRoom(s)).toBe(false);
    expect(layLeaf(s)).toBe(false);
  });

  it('vegetables are cored before filling, and coring too deep tears them', () => {
    setRng(() => 0.9);
    const s = game();
    rich(s);
    s.games.kitchen.pots.pepper = { ...s.games.kitchen.pots.classic, tasted: true, load: { rolls: 0, worth: 0, bonus: 0 }, tray: { rolls: 0, worth: 0, bonus: 0 } };
    s.games.kitchen.recipe = 'pepper';
    roll(s, 3);
    expect(s.games.kitchen.rolled.perfect).toBe(1);
    layLeaf(s);
    expect(s.games.kitchen.board.step).toBe('core');
    coreOut(s, 1.1);
    expect(s.games.kitchen.rolled.burst).toBe(1);
  });

  it('opens with villa stage 11, The Mahshi Table with stage 12, and survives a save', () => {
    const s = newGame(0);
    const i11 = HUB_STAGES.findIndex((h) => h.id === 'pond');
    expect(HUB_STAGES[i11].unlockGames).toContain('kitchen');
    expect(HUB_STAGES[i11 + 1].unlockTiers?.kitchen).toBe(2);
    s.hubLevel = i11;
    s.unlocked = ['otaku', 'casino', 'battlestation', 'influencer', 'gallery', 'farm', 'shisha', 'space', 'party', 'law', 'travel'];
    for (const c of Object.keys(s.currencies) as (keyof typeof s.currencies)[]) s.currencies[c] = D('1e300');
    expect(buyStage(s)).toBeTruthy();
    expect(s.unlocked).toContain('kitchen');
    expect(s.tiers.kitchen).toBe(1);
    s.games.kitchen.book.classic = true;
    s.games.kitchen.pots.classic.load.rolls = 3.5;
    const back = deserialize(serialize(s));
    expect(back.games.kitchen.book.classic).toBe(true);
    expect(back.games.kitchen.pots.classic.load.rolls).toBe(3.5);
    // An older save without the kitchen gets a fresh one.
    const old = JSON.parse(serialize(s));
    delete old.games.kitchen;
    delete old.currencies.rolls;
    const migrated = deserialize(JSON.stringify(old));
    expect(migrated.games.kitchen.pots.classic.tasted).toBe(true);
    expect(migrated.currencies.rolls.toNumber()).toBe(0);
  });
});
