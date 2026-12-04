import { afterEach, describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { HUB_STAGES } from '../src/content/hubStages';
import { BACK_SEC, BOOKING_SEC, CAMERA_CATCH, PHOTO_BONUS, SCOUT_NEED, SCOUT_SEC, SEATS, TRIP_SEC } from '../src/minigames/travel/config';
import {
  animalsPerTrip,
  autoCycleSec,
  autoRate,
  board,
  buyDest,
  depart,
  destFare,
  goldenHour,
  goldenMult,
  guideMult,
  hireStaff,
  nextStep,
  rideAlong,
  setRng,
  snap,
  startScout,
} from '../src/minigames/travel/logic';

function game(tier = 2): GameState {
  const s = newGame(0);
  s.unlocked.push('travel');
  s.tiers.travel = tier;
  return s;
}
const rich = (s: GameState) => {
  s.lifetime.marks = D('1e300');
  s.currencies.marks = D('1e300');
};
const fill = (s: GameState, id: string) => {
  for (let i = 0; i < SEATS; i++) expect(board(s, id)).toBe(true);
};
/** Advance until an animal is in the viewfinder (at most a few seconds). */
const waitForAnimal = (s: GameState) => {
  for (let i = 0; i < 40 && !(s.games.travel.sight && !s.games.travel.sight.snapped); i++) advance(s, 0.1);
  expect(s.games.travel.sight?.snapped).toBe(false);
};

afterEach(() => setRng(Math.random));

describe('wild israel tours', () => {
  it('a trip by hand: fill the jeep, send it off, and it pays the fare when it gets back', () => {
    const s = game();
    const j = s.games.travel.dests.mikhmoret;
    expect(depart(s, 'mikhmoret')).toBe(false); // empty
    fill(s, 'mikhmoret');
    expect(board(s, 'mikhmoret')).toBe(false); // full
    expect(depart(s, 'mikhmoret')).toBe(true);
    expect(j.phase).toBe('trip');
    advance(s, TRIP_SEC);
    expect(j.phase).toBe('back');
    // No photos: just the fare (and the trip's animals were never snapped).
    expect(s.lifetime.marks.div(destFare(s, 'mikhmoret')).toNumber()).toBeCloseTo(1, 6);
    advance(s, BACK_SEC);
    expect(j.phase).toBe('boarding');
    expect(j.seats).toBe(0);
    expect(s.games.travel.trips).toBe(1);
  });

  it('photos on the couple’s trip add tips and fill the Field Guide', () => {
    setRng(() => 0.5); // no rare animals; the middle species
    const s = game();
    fill(s, 'mikhmoret');
    depart(s, 'mikhmoret');
    const fare = destFare(s, 'mikhmoret');
    waitForAnimal(s);
    const animal = s.games.travel.sight!.animal;
    expect(snap(s)).toBe(true);
    expect(snap(s)).toBe(false); // already snapped
    expect(s.games.travel.guide[animal]).toBe(1);
    expect(guideMult(s)).toBeCloseTo(1.05);
    waitForAnimal(s);
    snap(s);
    const j = s.games.travel.dests.mikhmoret;
    expect(j.pts).toBe(2);
    advance(s, TRIP_SEC - j.t);
    // The fare is worked out when the trip ends, with the Field Guide bonus it has by then.
    expect(s.lifetime.marks.div(fare.mul(guideMult(s))).toNumber()).toBeCloseTo(1 + 2 * PHOTO_BONUS, 6);
  });

  it('the hoopoe counts as three photos, and nothing shows when the jeep is home', () => {
    setRng(() => 0.01); // under the hoopoe's chance; no leopard at the beach
    const s = game();
    advance(s, 3);
    expect(s.games.travel.sight).toBeNull(); // still boarding
    fill(s, 'mikhmoret');
    depart(s, 'mikhmoret');
    waitForAnimal(s);
    expect(s.games.travel.sight!.animal).toBe('hoopoe');
    snap(s);
    expect(s.games.travel.dests.mikhmoret.pts).toBe(3);
  });

  it('a new destination opens only after scouting its signature animal', () => {
    setRng(() => 0.5);
    const s = game();
    rich(s);
    expect(buyDest(s)).toBe(true);
    const hula = s.games.travel.dests.hula;
    expect(hula.scouted).toBe(false);
    expect(board(s, 'hula')).toBe(false);
    expect(rideAlong(s, 'hula')).toBe(false);
    // Give up halfway: the scouting trip runs out, nothing opens.
    expect(startScout(s, 'hula')).toBe(true);
    expect(startScout(s, 'hula')).toBe(false);
    advance(s, SCOUT_SEC + 0.1);
    expect(s.games.travel.scout).toBeNull();
    expect(hula.scouted).toBe(false);
    // Try again and photograph the crane three times.
    startScout(s, 'hula');
    for (let k = 0; k < SCOUT_NEED; k++) {
      waitForAnimal(s);
      expect(s.games.travel.sight!.animal).toBe('crane');
      snap(s);
      advance(s, 0.6);
    }
    expect(hula.scouted).toBe(true);
    expect(s.games.travel.ride).toBe('hula'); // the couple stay with the new jeep
    expect(nextStep(s, 'hula')).toBe(true);
  });

  it('the staff run a whole trip by themselves, and the cameras catch some of the animals', () => {
    const s = game();
    rich(s);
    for (const id of ['desk', 'guides', 'cameras'] as const) expect(hireStaff(s, id)).toBe(true);
    s.currencies.marks = D(0);
    s.lifetime.marks = D(0);
    advance(s, BOOKING_SEC + TRIP_SEC + 0.01);
    const share = 1 + PHOTO_BONUS * CAMERA_CATCH * animalsPerTrip(s);
    expect(s.lifetime.marks.div(destFare(s, 'mikhmoret')).toNumber()).toBeCloseTo(share, 4);
    expect(autoRate(s).toNumber()).toBeCloseTo(destFare(s, 'mikhmoret').mul(share).div(autoCycleSec(s)).toNumber(), 0);
  });

  it('Golden Hour doubles what trips pay, then needs a rest', () => {
    const s = game();
    fill(s, 'mikhmoret');
    depart(s, 'mikhmoret');
    expect(goldenHour(s)).toBe(true);
    expect(goldenHour(s)).toBe(false);
    s.games.travel.sight = null;
    s.games.travel.spotIn = 999; // no animals, to isolate the boost
    advance(s, TRIP_SEC);
    expect(s.lifetime.marks.div(destFare(s, 'mikhmoret')).toNumber()).toBeCloseTo(goldenMult(s), 6);
  });

  it('opens with villa stage 10, Desert Expeditions with stage 11, and survives a save', () => {
    const s = newGame(0);
    const i10 = HUB_STAGES.findIndex((h) => h.id === 'guesthouse');
    expect(HUB_STAGES[i10].unlockGames).toContain('travel');
    expect(HUB_STAGES[i10 + 1].unlockTiers?.travel).toBe(2);
    s.hubLevel = i10;
    s.unlocked = ['otaku', 'casino', 'battlestation', 'influencer', 'gallery', 'farm', 'shisha', 'space', 'party', 'law'];
    for (const c of Object.keys(s.currencies) as (keyof typeof s.currencies)[]) s.currencies[c] = D('1e300');
    expect(buyStage(s)).toBeTruthy();
    expect(s.unlocked).toContain('travel');
    expect(s.tiers.travel).toBe(1);
    s.games.travel.guide.ibex = 2;
    const back = deserialize(serialize(s));
    expect(back.games.travel.guide.ibex).toBe(2);
    expect(back.games.travel.dests.mikhmoret.scouted).toBe(true);
  });
});
