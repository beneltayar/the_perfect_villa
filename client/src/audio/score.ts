/**
 * Theme format and compiler. A theme is plain note data; `compileTheme` turns it into a list of
 * events per grid step that the player (music.ts) schedules. Nothing here touches Web Audio, so
 * the tests can check every theme.
 *
 * The grid is sixteenth notes: a 4/4 bar is 16 steps, a 3/4 or 6/8 bar is 12.
 *
 * Patterns are strings with one character per step (spaces and `|` are ignored), repeated over
 * the loop, so a one-bar pattern plays every bar and a two-bar pattern alternates:
 *   drums   `x` hit, `X` accent, `o` ghost, `.` nothing
 *   bass    `1` root, `2` second, `3` the chord's third, `4` fourth, `5` the chord's fifth,
 *           `6` sixth, `7` the chord's seventh (b7 for a triad), `8` octave; `-` holds, `.` rest
 *   chords  `x` play the whole chord, `-` holds, `.` rest
 *   arp     `0`–`9` the n-th chord tone counting upward, `-` holds, `.` rest
 *
 * Melodies are space-separated tokens, each `res` steps long (default 2 = eighth notes):
 * a note name (`C5`, `Eb4`, `F#5`), `-` to hold the previous note, `.` for a rest.
 */

export type VoiceId =
  | 'marimba' | 'uke' | 'guitar' | 'harp' | 'oud' | 'bouzouki' | 'banjo' | 'pizz' | 'harpsi'
  | 'bell' | 'glock' | 'vibes' | 'epiano' | 'organ' | 'pad' | 'accordion'
  | 'lead' | 'saw' | 'chip' | 'whistle' | 'fiddle' | 'flute' | 'reed'
  | 'bass' | 'synthbass' | 'chipbass' | 'upright';

export type DrumId =
  | 'kick' | 'snare' | 'clap' | 'hat' | 'ohat' | 'shaker' | 'ride' | 'brush' | 'block'
  | 'tom' | 'doum' | 'tek' | 'chipkick' | 'chipnoise' | 'tamb';

export type Part =
  | { kind: 'melody'; voice: VoiceId; notes: string; res?: number; vol?: number; octave?: number }
  | { kind: 'bass'; voice: VoiceId; pattern: string; vol?: number; octave?: number }
  | { kind: 'chords'; voice: VoiceId; pattern: string; vol?: number; octave?: number; strum?: number }
  | { kind: 'arp'; voice: VoiceId; pattern: string; vol?: number; octave?: number }
  | { kind: 'drums'; hits: Partial<Record<DrumId, string>>; vol?: number };

export interface Theme {
  /** Shown as "Now playing". */
  title: string;
  /** Quarter notes per minute. */
  bpm: number;
  /** Steps per bar: 16 for 4/4 (default), 12 for 3/4 or 6/8. */
  bar?: number;
  /** 0–1: how far off-beat eighths lean toward a triplet feel (1 = full jazz swing). */
  swing?: number;
  /** One chord per bar; the loop is this many bars long. */
  chords: string[];
  parts: Part[];
  /** Reverb send 0–1 (default 0.25). */
  reverb?: number;
  /** Echo on the whole mix: delay in steps, feedback 0–0.8, wet 0–1. */
  echo?: { steps: number; feedback: number; wet: number };
  /** Overall level of this theme (default 1), to even out loud and quiet themes. */
  gain?: number;
}

export interface NoteEvent {
  kind: 'note';
  voice: VoiceId;
  midi: number;
  /** In steps. */
  len: number;
  vel: number;
}
export interface DrumEvent {
  kind: 'drum';
  drum: DrumId;
  vel: number;
}
export type MusicEvent = (NoteEvent & { delay?: number }) | DrumEvent;

export interface CompiledTheme {
  theme: Theme;
  /** Steps in the whole loop. */
  length: number;
  bar: number;
  /** Seconds per step. */
  stepSec: number;
  /** Events starting at each step. */
  steps: MusicEvent[][];
}

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** `C4` → 60, `F#5` → 78, `Bb3` → 58. */
export function noteToMidi(name: string): number {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note "${name}"`);
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return PC[m[1]] + acc + (Number(m[3]) + 1) * 12;
}

export const midiToHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

const QUALITY: Record<string, number[]> = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  '7': [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  dim: [0, 3, 6],
  dim7: [0, 3, 6, 9],
  aug: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  '6': [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  '9': [0, 4, 7, 10, 14],
  add9: [0, 4, 7, 14],
  m9: [0, 3, 7, 10, 14],
  maj9: [0, 4, 7, 11, 14],
  '7b9': [0, 4, 7, 10, 13],
};

export interface Chord {
  /** Pitch class of the root, 0–11. */
  root: number;
  /** Semitones above the root. */
  tones: number[];
}

/** `Am7` → { root: 9, tones: [0, 3, 7, 10] }. */
export function parseChord(sym: string): Chord {
  const m = /^([A-G])(#|b)?(.*)$/.exec(sym);
  if (!m || !(m[3] in QUALITY)) throw new Error(`bad chord "${sym}"`);
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return { root: (PC[m[1]] + acc + 12) % 12, tones: QUALITY[m[3]] };
}

const clean = (p: string): string => p.replace(/[\s|]/g, '');

/** How many `-` follow position i (the note's extra length). */
function holds(p: string, i: number): number {
  let n = 0;
  while (i + 1 + n < p.length && p[i + 1 + n] === '-') n++;
  return n;
}

/** The chord degree a bass character asks for, in semitones above the root. */
function bassDegree(ch: string, c: Chord): number | null {
  const third = c.tones[1];
  const fifth = c.tones[2];
  const seventh = c.tones[3] ?? 10;
  const map: Record<string, number> = { '1': 0, '2': 2, '3': third, '4': 5, '5': fifth, '6': 9, '7': seventh, '8': 12 };
  return ch in map ? map[ch] : null;
}

/** Bass root sits between G#1 and G2 so every key lands in the same register. */
const bassRoot = (c: Chord, octave = 0): number => {
  let r = 36 + c.root;
  if (r > 43) r -= 12;
  return r + octave * 12;
};

/** Chord voiced close around middle C (E3–D5), lowest tone first. */
function voiceChord(c: Chord, octave = 0): number[] {
  return c.tones
    .slice(0, 4)
    .map((t) => {
      let n = 48 + c.root + t;
      while (n < 52) n += 12;
      while (n > 74) n -= 12;
      return n + octave * 12;
    })
    .sort((a, b) => a - b);
}

/** Arp tones: the chord from the root upward, extended by octaves. */
function arpTone(c: Chord, idx: number, octave = 0): number {
  const tones = c.tones.filter((t) => t < 12);
  let base = 60 + c.root;
  if (base > 66) base -= 12;
  return base + tones[idx % tones.length] + 12 * Math.floor(idx / tones.length) + octave * 12;
}

/** Turns a theme into per-step events, checking every field (throws on mistakes). */
export function compileTheme(theme: Theme): CompiledTheme {
  const bar = theme.bar ?? 16;
  const chords = theme.chords.map(parseChord);
  const length = chords.length * bar;
  const steps: MusicEvent[][] = Array.from({ length }, () => []);
  const chordAt = (step: number): Chord => chords[Math.floor(step / bar) % chords.length];

  const pattern = (raw: string, what: string): string => {
    const p = clean(raw);
    if (p.length === 0 || (p.length % bar !== 0 && length % p.length !== 0)) {
      throw new Error(`${theme.title}: ${what} pattern is ${p.length} steps, not a multiple of the ${bar}-step bar`);
    }
    return p;
  };

  for (const part of theme.parts) {
    const vol = part.vol ?? 1;
    if (part.kind === 'drums') {
      for (const [drum, raw] of Object.entries(part.hits) as [DrumId, string][]) {
        const p = pattern(raw, drum);
        for (let s = 0; s < length; s++) {
          const ch = p[s % p.length];
          const vel = ch === 'x' ? 1 : ch === 'X' ? 1.3 : ch === 'o' ? 0.45 : 0;
          if (ch !== '.' && vel === 0) throw new Error(`${theme.title}: bad drum char "${ch}" in ${drum}`);
          if (vel) steps[s].push({ kind: 'drum', drum, vel: vel * vol });
        }
      }
      continue;
    }
    if (part.kind === 'melody') {
      const res = part.res ?? 2;
      const toks = part.notes.split(/\s+/).filter((t) => t && t !== '|');
      if (toks.length * res !== length) {
        throw new Error(`${theme.title}: melody is ${toks.length * res} steps, the loop is ${length}`);
      }
      toks.forEach((tok, i) => {
        if (tok === '-' || tok === '.') return;
        let n = 0;
        while (toks[i + 1 + n] === '-') n++;
        steps[i * res].push({ kind: 'note', voice: part.voice, midi: noteToMidi(tok) + (part.octave ?? 0) * 12, len: (n + 1) * res, vel: vol });
      });
      continue;
    }
    const p = pattern(part.pattern, part.kind);
    for (let s = 0; s < length; s++) {
      const ch = p[s % p.length];
      if (ch === '.' || ch === '-') continue;
      const c = chordAt(s);
      const len = Math.min(holds(p, s % p.length) + 1, length - s);
      if (part.kind === 'bass') {
        const deg = bassDegree(ch, c);
        if (deg === null) throw new Error(`${theme.title}: bad bass char "${ch}"`);
        steps[s].push({ kind: 'note', voice: part.voice, midi: bassRoot(c, part.octave) + deg, len, vel: vol });
      } else if (part.kind === 'chords') {
        if (ch !== 'x') throw new Error(`${theme.title}: bad chord char "${ch}"`);
        voiceChord(c, part.octave).forEach((midi, k) =>
          steps[s].push({ kind: 'note', voice: part.voice, midi, len, vel: vol * 0.7, delay: k * (part.strum ?? 0) }),
        );
      } else {
        if (!/\d/.test(ch)) throw new Error(`${theme.title}: bad arp char "${ch}"`);
        steps[s].push({ kind: 'note', voice: part.voice, midi: arpTone(c, Number(ch), part.octave), len, vel: vol });
      }
    }
  }
  return { theme, length, bar, stepSec: 60 / theme.bpm / 4, steps };
}
