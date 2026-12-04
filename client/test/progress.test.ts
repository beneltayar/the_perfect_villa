import { describe, expect, it } from 'vitest';
import { D } from '../src/engine/decimal';
import { buyStage } from '../src/engine/hub';
import { simulateOffline } from '../src/engine/offline';
import { stageSummary } from '../src/engine/progress';
import { deserialize, serialize } from '../src/engine/save';
import { newGame, type GameState } from '../src/engine/state';
import { HUB_STAGES } from '../src/content/hubStages';

function richStage(s: GameState): void {
  for (const k of Object.keys(HUB_STAGES[s.hubLevel].cost)) (s.currencies as Record<string, ReturnType<typeof D>>)[k] = D('1e300');
  expect(buyStage(s)).not.toBeNull();
}

describe('progression log', () => {
  it('starts with the start, then logs each stage with what it opened, play time and time away', () => {
    const s = newGame(1000);
    expect(s.progress.map((e) => e.key)).toEqual(['start']);
    s.playTimeSec = 600.7;
    simulateOffline(s, 3600);
    s.lastSeen = 5000;
    richStage(s);
    expect(s.progress.map((e) => e.key)).toEqual(['start', 'stage:1', 'game:casino', 'tier:otaku:2']);
    expect(s.progress[1]).toMatchObject({ kind: 'stage', n: 1, t: 5000, playSec: 600, awaySec: 3600 });
    expect(s.progress[2].label).toBe("Opened Skuchi's Smoke & Chips Casino");
    expect(stageSummary(s)).toEqual([[1, 5000, 600]]);
  });

  it('survives a save round trip and never logs the same milestone twice', () => {
    const s = newGame(0);
    richStage(s);
    const back = deserialize(serialize(s));
    expect(back.progress).toEqual(s.progress);
    expect(back.cloud.progressSent).toBe(0);
  });

  it('rebuilds a log for saves from before it existed, with dates from the stage history', () => {
    const s = newGame(100);
    richStage(s);
    richStage(s);
    const old = JSON.parse(serialize(s));
    delete old.progress;
    delete old.awaySec;
    old.events = [{ t: 777, text: `Built ${HUB_STAGES[1].icon} ${HUB_STAGES[1].name}` }];
    const back = deserialize(JSON.stringify(old));
    expect(back.progress.map((e) => e.key)).toEqual(['start', 'stage:1', 'game:casino', 'tier:otaku:2', 'stage:2', 'game:battlestation', 'tier:casino:2']);
    expect(back.progress[0]).toMatchObject({ t: 100, playSec: 0 });
    expect(back.progress[1]).toMatchObject({ t: null, playSec: null });
    expect(back.progress[4]).toMatchObject({ t: 777, playSec: null });
    expect(back.awaySec).toBe(0);
  });
});
