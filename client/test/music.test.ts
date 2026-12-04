import { describe, expect, it } from 'vitest';
import { ROSTER } from '../src/content/roster';
import { compileTheme, noteToMidi, parseChord } from '../src/audio/score';
import { DEFAULT_THEME, THEMES, themeFor } from '../src/audio/themes';
import { DRUMS, VOICES } from '../src/audio/voices';

describe('music', () => {
  it('reads notes and chords', () => {
    expect(noteToMidi('C4')).toBe(60);
    expect(noteToMidi('A4')).toBe(69);
    expect(noteToMidi('F#5')).toBe(78);
    expect(noteToMidi('Bb3')).toBe(58);
    expect(parseChord('Am7')).toEqual({ root: 9, tones: [0, 3, 7, 10] });
    expect(parseChord('Bb')).toEqual({ root: 10, tones: [0, 4, 7] });
    expect(() => parseChord('Cwhat')).toThrow();
  });

  it('every theme compiles, fills its loop, and uses real instruments', () => {
    for (const [view, theme] of Object.entries(THEMES)) {
      const c = compileTheme(theme!);
      expect(c.length, view).toBe(theme!.chords.length * (theme!.bar ?? 16));
      const events = c.steps.flat();
      expect(events.length, view).toBeGreaterThan(c.length / 2);
      for (const e of events) {
        if (e.kind === 'drum') expect(DRUMS[e.drum], `${view} ${e.drum}`).toBeTypeOf('function');
        else {
          expect(VOICES[e.voice], `${view} ${e.voice}`).toBeTypeOf('function');
          expect(e.midi, view).toBeGreaterThanOrEqual(28);
          expect(e.midi, view).toBeLessThanOrEqual(96);
          expect(e.len, view).toBeGreaterThan(0);
        }
      }
    }
  });

  it('gives every screen and game its own theme (new games fall back to the villa)', () => {
    const titles = new Set<string>();
    for (const v of ['hub', 'map', 'friends', ...ROSTER.filter((m) => m.playable).map((m) => m.id)] as const) {
      const t = THEMES[v];
      expect(t, `${v} has no theme`).toBeDefined();
      titles.add(t!.title);
    }
    expect(titles.size).toBe(Object.keys(THEMES).length);
    expect(themeFor('stickers' as never)).toBe(DEFAULT_THEME);
  });

  it('rejects a melody that does not fill the loop', () => {
    expect(() => compileTheme({ title: 'x', bpm: 100, chords: ['C'], parts: [{ kind: 'melody', voice: 'bell', notes: 'C5 - -' }] })).toThrow(/melody/);
  });
});
