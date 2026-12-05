import { afterEach, describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { BUCKET_SIZE, CLIENT_AVG, GRADE_WORTH, HEAVY_MULT, INIT_NEED, INIT_SEC, PAGE_AT, POPS, STREAK_EVERY, STREAK_MULT, readerDef } from '../src/minigames/evileye/config';
import {
  autoRate,
  buyService,
  drawCircle,
  hireHelper,
  hireReader,
  notebookPages,
  pinch,
  pop,
  pour,
  pourBucket,
  readShape,
  readerGrade,
  serviceValue,
  setRng,
  startTrial,
  tapFake,
  weddingSeason,
} from '../src/minigames/evileye/logic';
import { newService } from '../src/minigames/evileye/state';

function game(tier = 2): GameState {
  const s = newGame(0);
  s.unlocked.push('evileye');
  s.tiers.evileye = tier;
  return s;
}
const rich = (s: GameState) => {
  s.lifetime.blessings = D('1e300');
  s.currencies.blessings = D('1e300');
};
const ey = (s: GameState) => s.games.evileye;

/** One reading by hand: `missed` pops dropped, the right card or not. Leaves it waiting to be poured. */
function read(s: GameState, missed = 0, right = true): void {
  const pan = ey(s).pan;
  while (pan.step === 'salt') expect(pinch(s)).toBe(true);
  if (pan.step === 'circle') drawCircle(s, true);
  expect(pan.step).toBe('heat');
  let i = 0;
  while (pan.step === 'heat') expect(pop(s, i++ >= missed)).toBe(true);
  expect(pan.step).toBe('read');
  expect(pan.choices).toContain(pan.shape);
  const card = right ? pan.shape : pan.choices.find((c) => c !== pan.shape)!;
  expect(readShape(s, card)).toBe(true);
}

afterEach(() => setRng(Math.random));

describe("yanna's evil eye removal", () => {
  it('a reading by hand: three pinches, catch the pops, read the shape, pour it away', () => {
    setRng(() => 0.9);
    const s = game();
    const pan = ey(s).pan;
    expect(pop(s, true)).toBe(false); // no pops before the salt is in
    pinch(s);
    pinch(s);
    expect(pan.step).toBe('salt');
    pinch(s);
    expect(pan.step).toBe('heat');
    for (let i = 0; i < POPS; i++) pop(s, true);
    expect(pan.step).toBe('read');
    expect(pan.choices).toHaveLength(3);
    expect(readShape(s, 'not-a-card')).toBe(false);
    readShape(s, pan.shape);
    expect(pan.grade).toBe('clear');
    const value = serviceValue(s, 'eye');
    expect(pour(s)).toBe(true);
    expect(s.lifetime.blessings.div(value.mul(GRADE_WORTH.clear)).toNumber()).toBeCloseTo(1, 6);
    expect(ey(s).readings.clear).toBe(1);
    expect(ey(s).pan.step).toBe('salt');
  });

  it('a missed pop or the wrong card makes it Cloudy; two slips make it Burnt', () => {
    setRng(() => 0.9);
    const s = game();
    read(s, 1);
    expect(ey(s).pan.grade).toBe('cloudy');
    pour(s);
    read(s, 0, false);
    expect(ey(s).pan.grade).toBe('cloudy');
    pour(s);
    read(s, 1, false);
    expect(ey(s).pan.grade).toBe('burnt');
    pour(s);
    expect(ey(s).readings).toEqual({ clear: 0, cloudy: 2, burnt: 1 });
  });

  it('the Red String forgives a missed pop', () => {
    setRng(() => 0.9);
    const s = game();
    ey(s).upg.string = 1;
    read(s, 1);
    expect(ey(s).pan.grade).toBe('clear');
  });

  it('a Heavy Eye has more pops and pays triple', () => {
    setRng(() => 0.9);
    const s = game();
    setRng(() => 0.01);
    pour(s); // nothing to pour yet
    ey(s).pan = { ...ey(s).pan, heavy: true };
    setRng(() => 0.9);
    read(s);
    expect(ey(s).pan.pops).toBe(5);
    pour(s);
    expect(s.lifetime.blessings.div(serviceValue(s, 'eye').mul(GRADE_WORTH.clear * HEAVY_MULT)).toNumber()).toBeCloseTo(1, 6);
  });

  it('every fifth Clear in a row pays extra: "Tfu tfu tfu!"', () => {
    setRng(() => 0.9);
    const s = game();
    const v = serviceValue(s, 'eye');
    for (let i = 0; i < STREAK_EVERY; i++) {
      read(s);
      pour(s);
    }
    expect(s.lifetime.blessings.div(v.mul(GRADE_WORTH.clear)).toNumber()).toBeCloseTo(STREAK_EVERY - 1 + STREAK_MULT, 6);
  });

  it('reading a shape Clear enough times writes a page in the Notebook', () => {
    setRng(() => 0.9);
    const s = game();
    for (let i = 0; i < PAGE_AT; i++) {
      read(s);
      pour(s);
    }
    expect(notebookPages(s)).toBe(1);
  });

  it('a new service opens once Yanna reads three Clear ones of it on trial', () => {
    setRng(() => 0.9);
    const s = game();
    rich(s);
    expect(buyService(s)).toBe(true);
    expect(ey(s).services.baby.blessed).toBe(false);
    expect(startTrial(s, 'baby')).toBe(true);
    const before = s.lifetime.blessings;
    for (let i = 0; i < INIT_NEED; i++) {
      read(s);
      pour(s);
    }
    expect(s.lifetime.blessings.eq(before)).toBe(true); // trial readings are free
    expect(ey(s).services.baby.blessed).toBe(true);
    expect(ey(s).service).toBe('baby');
    // A trial that runs out of time closes without opening it.
    buyService(s);
    startTrial(s, 'bride');
    advance(s, INIT_SEC + 0.1);
    expect(ey(s).init).toBe(null);
    expect(ey(s).services.bride.blessed).toBe(false);
  });

  it('spirits need a closed salt circle; a dybbuk’s fake pops count as misses', () => {
    setRng(() => 0.9);
    const s = game();
    ey(s).services.spirit = newService(true);
    ey(s).service = 'spirit';
    const pan = ey(s).pan;
    for (let i = 0; i < 3; i++) pinch(s);
    expect(pan.step).toBe('circle');
    drawCircle(s, false);
    for (let i = 0; i < POPS; i++) pop(s, true);
    readShape(s, pan.shape);
    expect(pan.grade).toBe('cloudy');
    pour(s);
    ey(s).services.dybbuk = newService(true);
    ey(s).service = 'dybbuk';
    for (let i = 0; i < 3; i++) pinch(s);
    drawCircle(s, true);
    expect(tapFake(s)).toBe(true);
    for (let i = 0; i < POPS; i++) pop(s, true);
    readShape(s, ey(s).pan.shape);
    expect(ey(s).pan.grade).toBe('cloudy');
    // No fakes in a plain evil eye.
    pour(s);
    ey(s).service = 'eye';
    for (let i = 0; i < 3; i++) pinch(s);
    expect(tapFake(s)).toBe(false);
  });

  it('the readers fill the bucket until it is poured; the kid pours the bucket, never Yanna’s pan', () => {
    setRng(() => 0.9);
    const s = game(1);
    rich(s);
    hireReader(s, 'ruti');
    s.lifetime.blessings = D(0);
    const blessings = s.lifetime.blessings;
    advance(s, readerDef('ruti').every * (BUCKET_SIZE + 5));
    expect(ey(s).bucket).toBeCloseTo(BUCKET_SIZE, 6); // full, and she waits
    expect(s.lifetime.blessings.eq(blessings)).toBe(true);
    expect(autoRate(s).eq(0)).toBe(true);
    expect(pourBucket(s)).toBe(true);
    expect(s.lifetime.blessings.gt(blessings)).toBe(true);
    // The kid pours by himself: the table runs alone.
    rich(s);
    hireHelper(s, 'kid');
    s.lifetime.blessings = D(0);
    const rate = autoRate(s);
    expect(rate.div(serviceValue(s, 'eye').mul((GRADE_WORTH.cloudy / readerDef('ruti').every) * CLIENT_AVG)).toNumber()).toBeCloseTo(1, 6);
    const b0 = s.lifetime.blessings;
    advance(s, 10);
    expect(s.lifetime.blessings.sub(b0).div(rate.mul(10)).toNumber()).toBeCloseTo(1, 4);
    // Yanna's own pan waits for her: the kid leaves it, and nothing pinches the salt in for her.
    read(s);
    advance(s, 10);
    expect(ey(s).pan.step).toBe('pour');
    expect(pour(s)).toBe(true);
    advance(s, 10);
    expect(ey(s).pan.step).toBe('salt');
    expect(ey(s).pan.pinches).toBe(0);
  });

  it("the Kabbalist lifts every reader a grade", () => {
    const s = game();
    rich(s);
    hireReader(s, 'lior');
    expect(readerGrade(s, 'lior')).toBe('burnt');
    hireReader(s, 'kabbalist');
    expect(readerGrade(s, 'lior')).toBe('cloudy');
    expect(readerGrade(s, 'kabbalist')).toBe('clear');
  });

  it('Wedding Season doubles what readings pay, then needs a rest', () => {
    setRng(() => 0.9);
    const s = game();
    expect(weddingSeason(s)).toBe(true);
    expect(weddingSeason(s)).toBe(false);
    const value = serviceValue(s, 'eye');
    read(s);
    pour(s);
    expect(s.lifetime.blessings.div(value.mul(GRADE_WORTH.clear * 2)).toNumber()).toBeCloseTo(1, 6);
  });

  it('opens with villa stage 13, Spirits & Dybbuks with stage 14, and survives a save', () => {
    const s = newGame(0);
    const i13 = HUB_STAGES.findIndex((h) => h.id === 'irondome');
    expect(HUB_STAGES[i13].unlockGames).toContain('evileye');
    expect(HUB_STAGES[i13 + 1].unlockTiers?.evileye).toBe(2);
    expect(HUB_STAGES[i13 + 1].cost.blessings).toBeGreaterThan(0);
    s.hubLevel = i13;
    s.unlocked = ['otaku', 'casino', 'battlestation', 'influencer', 'gallery', 'farm', 'shisha', 'space', 'party', 'law', 'travel', 'kitchen', 'stickers'];
    for (const c of Object.keys(s.currencies) as (keyof typeof s.currencies)[]) s.currencies[c] = D('1e300');
    expect(buyStage(s)).toBeTruthy();
    expect(s.unlocked).toContain('evileye');
    expect(s.tiers.evileye).toBe(1);
    ey(s).shapes.fish = 4;
    ey(s).bucket = 3.5;
    const back = deserialize(serialize(s));
    expect(back.games.evileye.shapes.fish).toBe(4);
    expect(back.games.evileye.bucket).toBe(3.5);
    // An older save without the game gets a fresh one.
    const old = JSON.parse(serialize(s));
    delete old.games.evileye;
    delete old.currencies.blessings;
    const migrated = deserialize(JSON.stringify(old));
    expect(migrated.games.evileye.services.eye.blessed).toBe(true);
    expect(migrated.currencies.blessings.toNumber()).toBe(0);
  });
});
