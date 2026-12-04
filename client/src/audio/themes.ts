/**
 * One original theme per screen. All melodies and progressions here were written for this game.
 *
 * Adding a game? Write a theme below (copy a similar one and change the notes), then add it to
 * THEMES under the game's id. A game without its own theme plays DEFAULT_THEME (the villa's),
 * so a new building is never silent. The tests check every theme compiles.
 */
import type { ViewId } from '../ui/store';
import type { Theme } from './score';

/** The villa: sunny marimba and ukulele by the pool. */
const VILLA: Theme = {
  title: 'Villa Sunshine',
  bpm: 112,
  chords: ['F', 'Am', 'Bb', 'C', 'F', 'Dm', 'Gm7', 'C7'],
  reverb: 0.25,
  parts: [
    {
      kind: 'melody',
      voice: 'marimba',
      vol: 0.9,
      notes: `A4 C5 F5 - E5 C5 A4 - | G4 A4 C5 - E5 - D5 C5 | D5 - F5 D5 Bb4 - C5 D5 | E5 - - C5 G4 - . . |
              A4 C5 F5 - G5 F5 E5 F5 | A5 - F5 - D5 - E5 F5 | G5 F5 D5 Bb4 A4 G4 A4 Bb4 | C5 - E5 - G5 - . .`,
    },
    { kind: 'chords', voice: 'uke', pattern: 'x.x.-.x.x.x.-.x.', vol: 0.55, strum: 0.012 },
    { kind: 'bass', voice: 'bass', pattern: '1.....5.1.....5.', vol: 0.75 },
    { kind: 'drums', hits: { shaker: 'x.o.x.o.x.o.x.o.', kick: 'x.......x.......', block: '....x.......x...' }, vol: 0.7 },
  ],
};

/** The map: a curious little stroll with pizzicato and glockenspiel. */
const MAP: Theme = {
  title: 'Island Stroll',
  gain: 1.25,
  bpm: 100,
  chords: ['G', 'Em', 'C', 'D', 'G', 'Bm', 'C', 'D7'],
  reverb: 0.35,
  parts: [
    {
      kind: 'melody',
      voice: 'glock',
      notes: `B4 - D5 - G5 - F#5 - | E5 - - - B4 - - - | C5 - E5 - G5 - E5 - | D5 - - - - - . . |
              B4 - D5 - G5 - A5 - | B5 - A5 - F#5 - D5 - | E5 - G5 - E5 - C5 - | D5 - - - A4 - - -`,
    },
    { kind: 'arp', voice: 'pizz', pattern: '0.1.2.1.0.1.2.3.', vol: 0.6 },
    { kind: 'bass', voice: 'upright', pattern: '1.......5.......', vol: 0.6 },
    { kind: 'drums', hits: { shaker: '....x.......x...' }, vol: 0.5 },
  ],
};

/** Friends: a laid-back lo-fi hangout. */
const FRIENDS: Theme = {
  title: 'Hangout',
  bpm: 84,
  swing: 0.5,
  chords: ['Dmaj7', 'Bm7', 'Em7', 'A7', 'Dmaj7', 'Bm7', 'Em7', 'A7'],
  reverb: 0.3,
  parts: [
    {
      kind: 'melody',
      voice: 'flute',
      vol: 0.8,
      notes: `. . F#5 A5 C#6 - A5 - | B5 - - - . . F#5 E5 | D5 - E5 F#5 G5 - B4 - | C#5 - - - . . . . |
              . . F#5 A5 C#6 - D6 - | B5 - A5 - F#5 - D5 E5 | G5 - F#5 - E5 - D5 - | E5 - - - . . . .`,
    },
    { kind: 'chords', voice: 'epiano', pattern: 'x-------..x-----', vol: 0.6 },
    { kind: 'bass', voice: 'upright', pattern: '1.....1...5.....', vol: 0.7 },
    { kind: 'drums', hits: { kick: 'x.....x...x.....', snare: '....o.......o...', hat: 'x.o.x.o.x.o.x.o.' }, vol: 0.6 },
  ],
};

/** Iftach's Otaku Shop: a sparkly anime-opening rush. */
const OTAKU: Theme = {
  title: 'Shelf Rush',
  bpm: 150,
  chords: ['D', 'E', 'C#m', 'F#m', 'D', 'E', 'A', 'E'],
  reverb: 0.2,
  parts: [
    {
      kind: 'melody',
      voice: 'lead',
      vol: 0.75,
      notes: `F#5 - E5 F#5 A5 - F#5 E5 | G#5 - F#5 E5 B4 - E5 - | E5 - G#5 - C#6 - B5 G#5 | A5 - - G#5 F#5 - C#5 - |
              D5 - F#5 A5 D6 - C#6 - | B5 - G#5 - E5 - F#5 G#5 | A5 - C#6 - E6 - C#6 A5 | B5 - - A5 - - . .`,
    },
    { kind: 'melody', voice: 'bell', vol: 0.4, notes: `
              . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
              D5 - F#5 A5 D6 - C#6 - | B5 - G#5 - E5 - F#5 G#5 | A5 - C#6 - E6 - C#6 A5 | B5 - - A5 - - . .` },
    { kind: 'chords', voice: 'pad', pattern: 'x-----x-----x---', vol: 0.45 },
    { kind: 'bass', voice: 'synthbass', pattern: '1.8.1.8.1.8.1.8.', vol: 0.65 },
    { kind: 'drums', hits: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', tamb: 'o.o.o.o.o.o.o.o.' }, vol: 0.65 },
  ],
};

/** Skuchi's Smoke & Chips: late-night swing with vibes and a walking bass. */
const CASINO: Theme = {
  title: 'High Roller Swing',
  gain: 0.8,
  bpm: 132,
  swing: 1,
  chords: ['Cm7', 'F7', 'Bbmaj7', 'Gm7', 'Cm7', 'F7', 'Bb6', 'G7b9'],
  reverb: 0.3,
  parts: [
    {
      kind: 'melody',
      voice: 'vibes',
      notes: `. G4 Bb4 C5 Eb5 - D5 C5 | Eb5 - - C5 A4 - F4 - | . D5 F5 A5 - F5 D5 Bb4 | C5 - Bb4 - G4 - . . |
              . G5 - Eb5 F5 G5 Bb5 G5 | A5 - G5 F5 Eb5 - C5 - | D5 - F5 G5 - F5 D5 - | B4 - D5 F5 Ab5 - G5 -`,
    },
    { kind: 'chords', voice: 'epiano', pattern: 'x.....x.........', vol: 0.55 },
    { kind: 'bass', voice: 'upright', pattern: '1...3...5...6...8...7...5...3...', vol: 0.8 },
    { kind: 'drums', hits: { ride: 'x...x.x.x...x.x.', hat: '....x.......x...', brush: 'o.o.o.o.o.o.o.o.' }, vol: 0.6 },
  ],
};

/** Benel's Battlestation: an 8-bit boss-level bop. */
const BATTLESTATION: Theme = {
  title: 'Overclocked',
  bpm: 140,
  chords: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'B7'],
  reverb: 0.1,
  gain: 1.4,
  parts: [
    {
      kind: 'melody',
      voice: 'chip',
      notes: `E5 - G5 - B5 - A5 G5 | E5 - - - C5 - D5 E5 | D5 - B4 - G4 - B4 D5 | F#5 - - - D5 - . . |
              E5 G5 B5 - E6 - D6 B5 | C6 - B5 - G5 - E5 G5 | A5 - G5 - E5 - C5 - | D#5 - F#5 - A5 - B5 -`,
    },
    { kind: 'arp', voice: 'chip', pattern: '0120012001200120', vol: 0.3, octave: -1 },
    { kind: 'bass', voice: 'chipbass', pattern: '1.1.8.1.1.1.8.1.', vol: 0.8 },
    { kind: 'drums', hits: { chipkick: 'x.......x.x.....', chipnoise: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' }, vol: 0.7 },
  ],
};

/** Irit's Influencer Hub: bubbly pop with claps made for a dance trend. */
const INFLUENCER: Theme = {
  title: 'Going Viral',
  gain: 1.15,
  bpm: 120,
  chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'],
  reverb: 0.25,
  parts: [
    {
      kind: 'melody',
      voice: 'saw',
      vol: 0.6,
      notes: `E5 - G5 E5 C5 - D5 E5 | D5 - B4 - G4 - . D5 | C5 - E5 - A5 - G5 E5 | F5 - - E5 C5 - . . |
              G5 - G5 A5 G5 - E5 C5 | D5 - G5 - B5 - A5 G5 | E5 - C5 - A4 - C5 D5 | C5 - - - . G4 A4 B4`,
    },
    { kind: 'arp', voice: 'harp', pattern: '0.1.2.3.2.1.0.1.', vol: 0.4, octave: 1 },
    { kind: 'bass', voice: 'synthbass', pattern: '1..1..1.1..1..1.', vol: 0.6 },
    { kind: 'drums', hits: { kick: 'x.......x.x.....', clap: '....x.......x...', hat: '..x...x...x...x.', shaker: 'o.o.o.o.o.o.o.o.' }, vol: 0.65 },
  ],
};

/** Amit's Gallery: a whimsical waltz around the easel. */
const GALLERY: Theme = {
  title: 'Brushstroke Waltz',
  gain: 1.4,
  bpm: 150,
  bar: 12,
  chords: ['Dm', 'A7', 'Dm', 'Gm', 'C7', 'F', 'Bb', 'A7'],
  reverb: 0.35,
  parts: [
    {
      kind: 'melody',
      voice: 'bell',
      vol: 0.8,
      notes: `D5 - F5 - A5 - | G5 - E5 - C#5 - | D5 E5 F5 - A5 - | Bb5 - - - G5 - |
              E5 F5 G5 - Bb5 - | A5 - - - F5 - | D5 - F5 - Bb5 A5 | A5 - - - . .`,
    },
    { kind: 'chords', voice: 'harpsi', pattern: '....x...x...', vol: 0.6 },
    { kind: 'bass', voice: 'pizz', pattern: '1...........', vol: 1, octave: 1 },
    { kind: 'bass', voice: 'bass', pattern: '1...........', vol: 0.5 },
  ],
};

/** Eli's Cabbage Farm: a barn-dance hoedown with banjo rolls and fiddle. */
const FARM: Theme = {
  title: 'Cabbage Hoedown',
  bpm: 150,
  chords: ['G', 'C', 'G', 'D', 'G', 'C', 'D', 'G'],
  reverb: 0.15,
  parts: [
    {
      kind: 'melody',
      voice: 'fiddle',
      vol: 0.7,
      notes: `D5 - B4 D5 G5 - D5 B4 | C5 - E5 G5 E5 - C5 - | B4 - D5 - G5 F#5 G5 A5 | F#5 - D5 - A4 - . . |
              G5 - D5 - B4 - D5 G5 | E5 - G5 - C6 - B5 A5 | A5 - F#5 - D5 - E5 F#5 | G5 - - - G4 - . .`,
    },
    { kind: 'arp', voice: 'banjo', pattern: '0213021302130213', vol: 0.45, octave: 1 },
    { kind: 'bass', voice: 'upright', pattern: '1.......5.......', vol: 0.8 },
    { kind: 'chords', voice: 'guitar', pattern: '....x.......x...', vol: 0.5 },
    { kind: 'drums', hits: { kick: 'x.......x.......', brush: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' }, vol: 0.55 },
  ],
};

/** Schneider's Shisha Bar: a slow, smoky groove in a Hijaz mode with darbuka. */
const SHISHA: Theme = {
  title: 'Smoke Rings',
  bpm: 96,
  chords: ['D', 'Eb', 'D', 'Cm', 'D', 'Gm', 'Eb', 'D'],
  reverb: 0.4,
  parts: [
    {
      kind: 'melody',
      voice: 'oud',
      vol: 0.85,
      notes: `D5 - Eb5 - F#5 - G5 F#5 | Eb5 - - - D5 - . . | A5 - G5 F#5 G5 - A5 Bb5 | A5 - G5 - Eb5 - . . |
              F#5 - G5 A5 Bb5 - A5 G5 | Bb5 - A5 G5 F#5 - G5 - | Eb5 - G5 - F#5 Eb5 D5 C5 | D5 - - - . . . .`,
    },
    { kind: 'chords', voice: 'pad', pattern: 'x---------------', vol: 0.35, octave: -1 },
    { kind: 'bass', voice: 'bass', pattern: '1.....1.1.......', vol: 0.6 },
    { kind: 'drums', hits: { doum: 'x.......x.......', tek: '..x...x.....x.x.', shaker: '.o.o.o.o.o.o.o.o' }, vol: 0.7 },
  ],
};

/** Avramoon's Space Agency: floating synth arpeggios with a long echo. */
const SPACE: Theme = {
  title: 'Moonshot',
  bpm: 118,
  chords: ['Am', 'Fmaj7', 'Cmaj7', 'Gsus4', 'Am', 'Fmaj7', 'Cmaj7', 'G'],
  reverb: 0.35,
  echo: { steps: 3, feedback: 0.4, wet: 0.3 },
  parts: [
    {
      kind: 'melody',
      voice: 'bell',
      vol: 0.7,
      notes: `E5 - - - A5 - - - | G5 - - - E5 - C5 - | B4 - - - G5 - - - | A5 - - - G5 - D5 - |
              C6 - - - B5 - A5 - | E5 - - - A5 - C6 - | B5 - - - G5 - E5 - | D5 - - - - - . .`,
    },
    { kind: 'arp', voice: 'saw', pattern: '0123432101234321', vol: 0.3 },
    { kind: 'chords', voice: 'pad', pattern: 'x---------------', vol: 0.35 },
    { kind: 'bass', voice: 'synthbass', pattern: '1-------5-------', vol: 0.55 },
    { kind: 'drums', hits: { kick: 'x.......x.......', hat: '..x...x...x...x.', clap: '........x.......' }, vol: 0.5 },
  ],
};

/** Ido's Party Empire: four-on-the-floor disco with octave bass. */
const PARTY: Theme = {
  title: 'Dance Floor Empire',
  bpm: 124,
  chords: ['Dm7', 'Gm7', 'C', 'F', 'Dm7', 'Gm7', 'Bb', 'A7'],
  reverb: 0.2,
  parts: [
    {
      kind: 'melody',
      voice: 'saw',
      vol: 0.6,
      notes: `D5 . F5 . A5 - G5 F5 | G5 - - - Bb4 - D5 - | E5 . G5 . C6 - Bb5 A5 | A5 - - - F5 - . . |
              D6 - C6 A5 . A5 G5 F5 | G5 - F5 D5 . D5 F5 G5 | F5 - D5 - Bb4 - C5 D5 | C#5 - E5 - A5 - G5 -`,
    },
    { kind: 'chords', voice: 'organ', pattern: '..x...x...x.x...', vol: 0.5 },
    { kind: 'bass', voice: 'synthbass', pattern: '1.8.1.8.1.8.1.8.', vol: 0.65 },
    { kind: 'drums', hits: { kick: 'x...x...x...x...', clap: '....x.......x...', ohat: '..x...x...x...x.', hat: 'x.x.x.x.x.x.x.x.' }, vol: 0.65 },
  ],
};

/** Daniella's Law Firm: a cheeky baroque case file, all pizzicato and harpsichord. */
const LAW: Theme = {
  title: 'Objection, Sustained!',
  gain: 1.9,
  bpm: 110,
  chords: ['Am', 'Dm', 'G', 'C', 'F', 'Bdim', 'E', 'Am'],
  reverb: 0.25,
  parts: [
    {
      kind: 'melody',
      voice: 'pizz',
      vol: 1,
      notes: `E5 . A5 . C6 . B5 A5 | F5 . D5 . A4 . D5 F5 | B5 . G5 . D5 . G5 B5 | C6 . G5 . E5 . G5 . |
              A5 . F5 . C5 . F5 A5 | D6 . B5 . F5 . D5 . | E5 . G#5 . B5 . D6 . | C6 - B5 - A5 . . .`,
    },
    { kind: 'arp', voice: 'harpsi', pattern: '0121012101210121', vol: 0.45, octave: -1 },
    { kind: 'bass', voice: 'reed', pattern: '1.......5.......', vol: 0.5, octave: 1 },
    { kind: 'drums', hits: { block: 'x.......o.......' }, vol: 0.5 },
  ],
};

/** Artyum & Nastia's Wild Israel Tours: a whistled trail march with strummed guitar. */
const TRAVEL: Theme = {
  title: 'Trail Whistle',
  bpm: 104,
  chords: ['D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'A'],
  reverb: 0.3,
  parts: [
    {
      kind: 'melody',
      voice: 'whistle',
      vol: 0.55,
      notes: `A4 - D5 - F#5 - E5 D5 | E5 - - - C#5 - A4 - | B4 - D5 - F#5 - A5 F#5 | G5 - - - D5 - . . |
              F#5 - A5 - D6 - C#6 B5 | A5 - E5 - C#5 - E5 - | B5 - - A5 G5 - F#5 E5 | E5 - - - . . . .`,
    },
    { kind: 'chords', voice: 'guitar', pattern: 'x..x..x.x..x.x..', vol: 0.5, strum: 0.015 },
    { kind: 'bass', voice: 'bass', pattern: '1...5...1...5...', vol: 0.7 },
    { kind: 'drums', hits: { tom: 'x.....x.x.......', shaker: 'x.o.x.o.x.o.x.o.', block: '....x.......x...' }, vol: 0.55 },
  ],
};

/** Roni's Grape Leaves: a warm Mediterranean kitchen song in 6/8 with bouzouki and accordion. */
const KITCHEN: Theme = {
  title: "Grandma's Table",
  bpm: 120,
  bar: 12,
  chords: ['Am', 'Dm', 'G', 'C', 'Am', 'Dm', 'E7', 'Am'],
  reverb: 0.3,
  parts: [
    {
      kind: 'melody',
      voice: 'bouzouki',
      vol: 0.85,
      notes: `E5 - A5 - C6 B5 | A5 - F5 - D5 - | G5 - B5 - D6 C6 | B5 - G5 - E5 - |
              A5 C6 B5 A5 G#5 A5 | F5 - A5 - D6 - | B5 - G#5 - E5 D5 | C5 - A4 - - -`,
    },
    { kind: 'chords', voice: 'accordion', pattern: '..x.x...x.x.', vol: 0.4 },
    { kind: 'bass', voice: 'bass', pattern: '1.....5.....', vol: 0.75 },
    { kind: 'drums', hits: { doum: 'x.....x.....', tek: '...x.....x.x', tamb: '..o.o...o.o.' }, vol: 0.6 },
  ],
};

/** Played on any screen without its own theme (a brand-new game, say). */
export const DEFAULT_THEME = VILLA;

export const THEMES: Partial<Record<ViewId, Theme>> = {
  hub: VILLA,
  map: MAP,
  friends: FRIENDS,
  otaku: OTAKU,
  casino: CASINO,
  battlestation: BATTLESTATION,
  influencer: INFLUENCER,
  gallery: GALLERY,
  farm: FARM,
  shisha: SHISHA,
  space: SPACE,
  party: PARTY,
  law: LAW,
  travel: TRAVEL,
  kitchen: KITCHEN,
};

export const themeFor = (view: ViewId): Theme => THEMES[view] ?? DEFAULT_THEME;
