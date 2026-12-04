/**
 * Small synth voices and drums for the music, all built from oscillators and one noise buffer.
 * Every note makes a handful of short-lived nodes that stop themselves, so nothing piles up.
 */
import type { DrumId, VoiceId } from './score';

export interface Rig {
  a: AudioContext;
  /** Where this theme's notes go (its bus). */
  out: AudioNode;
  noise: AudioBuffer;
  pulse: PeriodicWave;
}

type NoteFn = (r: Rig, hz: number, t: number, dur: number, vel: number) => void;
type DrumFn = (r: Rig, t: number, vel: number) => void;

/** Rectangular wave with a 25% duty cycle (the classic 8-bit lead). */
export function makePulse(a: AudioContext): PeriodicWave {
  const n = 32;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  for (let k = 1; k < n; k++) imag[k] = ((2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25)) ;
  return a.createPeriodicWave(real, imag);
}

export function makeNoise(a: AudioContext): AudioBuffer {
  const b = a.createBuffer(1, a.sampleRate, a.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function osc(r: Rig, wave: OscillatorType | 'pulse', hz: number, t: number, end: number, dest: AudioNode, detune = 0): OscillatorNode {
  const o = r.a.createOscillator();
  if (wave === 'pulse') o.setPeriodicWave(r.pulse);
  else o.type = wave;
  o.frequency.setValueAtTime(hz, t);
  if (detune) o.detune.setValueAtTime(detune, t);
  o.connect(dest);
  o.start(t);
  o.stop(end);
  return o;
}

/** Gain with attack, then exponential fall to silence by `end`. */
function percGain(r: Rig, t: number, peak: number, end: number, attack = 0.004): GainNode {
  const g = r.a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  return g;
}

/** Gain that holds for the note, then releases. */
function sustainGain(r: Rig, t: number, peak: number, dur: number, attack: number, release: number, sustain = 0.8): GainNode {
  const g = r.a.createGain();
  const p = Math.max(peak, 0.0002);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(p, t + attack);
  g.gain.exponentialRampToValueAtTime(Math.max(p * sustain, 0.0002), t + attack + 0.08);
  const off = Math.max(t + attack + 0.08, t + dur);
  g.gain.setValueAtTime(Math.max(p * sustain, 0.0002), off);
  g.gain.exponentialRampToValueAtTime(0.0001, off + release);
  return g;
}

function lowpass(r: Rig, hz: number, t: number, q = 0.7): BiquadFilterNode {
  const f = r.a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(hz, t);
  f.Q.setValueAtTime(q, t);
  return f;
}

function vibrato(r: Rig, o: OscillatorNode, t: number, end: number, rate: number, cents: number, delay = 0.12): void {
  const lfo = r.a.createOscillator();
  const depth = r.a.createGain();
  lfo.frequency.setValueAtTime(rate, t);
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(cents, t + delay + 0.15);
  lfo.connect(depth).connect(o.detune);
  lfo.start(t);
  lfo.stop(end);
}

/** A plucked string: a bright wave through a closing lowpass. */
const pluck =
  (wave: OscillatorType | 'pulse', bright: number, decay: number, level: number, detune = 0): NoteFn =>
  (r, hz, t, dur, vel) => {
    const end = t + Math.min(decay, dur + decay * 0.6) + 0.05;
    const g = percGain(r, t, 0.28 * vel * level, end);
    const f = lowpass(r, hz * bright, t, 1.2);
    f.frequency.exponentialRampToValueAtTime(Math.max(hz * 1.2, 200), t + decay * 0.5);
    f.connect(g).connect(r.out);
    osc(r, wave, hz, t, end, f);
    if (detune) osc(r, wave, hz, t, end, f, detune);
  };

/** A held tone with optional vibrato. */
const held =
  (wave: OscillatorType | 'pulse', cutoff: number, attack: number, release: number, level: number, vib = 0, detune = 0): NoteFn =>
  (r, hz, t, dur, vel) => {
    const end = t + dur + release + 0.05;
    const g = sustainGain(r, t, 0.2 * vel * level, dur * 0.92, attack, release);
    const dest: AudioNode = cutoff ? lowpass(r, Math.min(hz * cutoff, 9000), t) : g;
    if (cutoff) dest.connect(g);
    g.connect(r.out);
    const o = osc(r, wave, hz, t, end, dest);
    if (vib) vibrato(r, o, t, end, 5.5, vib);
    if (detune) {
      const o2 = osc(r, wave, hz, t, end, dest, detune);
      if (vib) vibrato(r, o2, t, end, 5.2, vib);
    }
  };

/** A struck bar: sine plus a high partial that dies fast. */
const mallet =
  (partial: number, decay: number, level: number, tremolo = 0): NoteFn =>
  (r, hz, t, dur, vel) => {
    const end = t + Math.min(decay, dur + decay * 0.5) + 0.05;
    const g = percGain(r, t, 0.3 * vel * level, end, 0.003);
    if (tremolo) {
      const lfo = r.a.createOscillator();
      const d = r.a.createGain();
      const am = r.a.createGain();
      lfo.frequency.setValueAtTime(tremolo, t);
      d.gain.setValueAtTime(0.35, t);
      am.gain.setValueAtTime(0.75, t);
      lfo.connect(d).connect(am.gain);
      lfo.start(t);
      lfo.stop(end);
      g.connect(am).connect(r.out);
    } else g.connect(r.out);
    osc(r, 'sine', hz, t, end, g);
    const hg = percGain(r, t, 0.08 * vel * level, t + decay * 0.15, 0.002);
    hg.connect(r.out);
    osc(r, 'sine', hz * partial, t, t + decay * 0.15 + 0.02, hg);
  };

/** A bell: sine carrier with a decaying sine modulator. */
const fm =
  (ratio: number, index: number, decay: number, level: number): NoteFn =>
  (r, hz, t, dur, vel) => {
    const end = t + Math.min(decay, dur + decay) + 0.05;
    const g = percGain(r, t, 0.22 * vel * level, end, 0.003);
    g.connect(r.out);
    const car = osc(r, 'sine', hz, t, end, g);
    const mg = r.a.createGain();
    mg.gain.setValueAtTime(hz * index, t);
    mg.gain.exponentialRampToValueAtTime(hz * 0.05, t + decay * 0.6);
    mg.connect(car.frequency);
    osc(r, 'sine', hz * ratio, t, end, mg);
  };

/** Electric piano: a soft sine with a bell-ish tine on top. */
const epiano: NoteFn = (r, hz, t, dur, vel) => {
  fm(1, 1.2, Math.min(1.6, dur + 0.6), 0.9)(r, hz, t, dur, vel);
};

const organ: NoteFn = (r, hz, t, dur, vel) => {
  const end = t + dur + 0.1;
  const g = sustainGain(r, t, 0.13 * vel, dur * 0.95, 0.01, 0.06, 1);
  g.connect(r.out);
  osc(r, 'sine', hz, t, end, g);
  const h = r.a.createGain();
  h.gain.setValueAtTime(0.45, t);
  h.connect(g);
  osc(r, 'sine', hz * 2, t, end, h);
  const h3 = r.a.createGain();
  h3.gain.setValueAtTime(0.2, t);
  h3.connect(g);
  osc(r, 'sine', hz * 3, t, end, h3);
};

/** Bass that thumps and then sits under the chord. */
const bass =
  (wave: OscillatorType, cutoff: number, level: number, decay = 0): NoteFn =>
  (r, hz, t, dur, vel) => {
    const len = decay ? Math.min(dur, decay) : dur;
    const end = t + len + 0.12;
    const g = sustainGain(r, t, 0.42 * vel * level, len * 0.9, 0.006, 0.08, 0.75);
    const f = lowpass(r, cutoff, t, 1);
    f.connect(g).connect(r.out);
    osc(r, wave, hz, t, end, f);
    osc(r, 'sine', hz, t, end, g);
  };

const synthbass: NoteFn = (r, hz, t, dur, vel) => {
  const end = t + dur + 0.08;
  const g = sustainGain(r, t, 0.36 * vel, dur * 0.85, 0.005, 0.06, 0.7);
  const f = lowpass(r, hz * 9, t, 4);
  f.frequency.exponentialRampToValueAtTime(hz * 2, t + 0.18);
  f.connect(g).connect(r.out);
  osc(r, 'sawtooth', hz, t, end, f);
  osc(r, 'sine', hz / 2, t, end, g);
};

export const VOICES: Record<VoiceId, NoteFn> = {
  marimba: mallet(3.9, 0.55, 1),
  glock: mallet(2.76, 1.1, 0.55),
  vibes: mallet(4, 1.6, 0.8, 5),
  uke: pluck('triangle', 9, 0.45, 0.9),
  guitar: pluck('sawtooth', 6, 0.7, 0.55),
  harp: pluck('triangle', 7, 1.1, 0.9),
  oud: pluck('sawtooth', 5, 0.6, 0.6, 9),
  bouzouki: pluck('sawtooth', 9, 0.55, 0.5, 12),
  banjo: pluck('sawtooth', 10, 0.32, 0.55),
  pizz: pluck('triangle', 5, 0.28, 1),
  harpsi: pluck('sawtooth', 14, 0.5, 0.4, 6),
  bell: fm(3.5, 2.5, 1.4, 0.8),
  epiano,
  organ,
  pad: held('sawtooth', 3, 0.35, 0.7, 0.45, 0, 9),
  accordion: held('pulse', 6, 0.03, 0.08, 0.7, 6, 7),
  lead: held('square', 5, 0.008, 0.06, 0.55, 12),
  saw: held('sawtooth', 6, 0.006, 0.08, 0.5, 10, 7),
  chip: held('pulse', 0, 0.002, 0.02, 0.45),
  whistle: held('sine', 0, 0.04, 0.08, 1.1, 18),
  fiddle: held('sawtooth', 5, 0.04, 0.09, 0.55, 16),
  flute: held('triangle', 0, 0.05, 0.12, 1, 10),
  reed: held('square', 3, 0.015, 0.05, 0.6, 0),
  bass: bass('triangle', 900, 1, 0),
  upright: bass('triangle', 700, 1.1, 0.45),
  synthbass,
  chipbass: held('triangle', 0, 0.002, 0.02, 1.6),
};

function noise(r: Rig, t: number, end: number, dest: AudioNode): void {
  const s = r.a.createBufferSource();
  s.buffer = r.noise;
  s.connect(dest);
  s.start(t, Math.random() * 0.5);
  s.stop(end);
}

function filtered(r: Rig, type: BiquadFilterType, hz: number, q: number, t: number): BiquadFilterNode {
  const f = r.a.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(hz, t);
  f.Q.setValueAtTime(q, t);
  return f;
}

/** Noise through a filter with a quick decay. */
const hiss =
  (type: BiquadFilterType, hz: number, q: number, decay: number, level: number, attack = 0.002): DrumFn =>
  (r, t, vel) => {
    const end = t + decay + 0.02;
    const g = percGain(r, t, 0.3 * vel * level, end, attack);
    const f = filtered(r, type, hz, q, t);
    f.connect(g).connect(r.out);
    noise(r, t, end, f);
  };

/** A pitched thump falling from `from` to `to` Hz. */
const thump =
  (from: number, to: number, decay: number, level: number, wave: OscillatorType = 'sine'): DrumFn =>
  (r, t, vel) => {
    const end = t + decay + 0.02;
    const g = percGain(r, t, 0.9 * vel * level, end, 0.002);
    g.connect(r.out);
    const o = osc(r, wave, from, t, end, g);
    o.frequency.exponentialRampToValueAtTime(to, t + decay * 0.4);
  };

const both =
  (...fs: DrumFn[]): DrumFn =>
  (r, t, vel) =>
    fs.forEach((f) => f(r, t, vel));

const clap: DrumFn = (r, t, vel) => {
  const end = t + 0.2;
  const g = r.a.createGain();
  const p = 0.35 * vel;
  g.gain.setValueAtTime(0.0001, t);
  for (const k of [0, 0.011, 0.022]) {
    g.gain.setValueAtTime(p, t + k);
    g.gain.exponentialRampToValueAtTime(p * 0.2, t + k + 0.009);
  }
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  const f = filtered(r, 'bandpass', 1300, 1.1, t);
  f.connect(g).connect(r.out);
  noise(r, t, end, f);
};

export const DRUMS: Record<DrumId, DrumFn> = {
  kick: thump(140, 42, 0.32, 1),
  snare: both(hiss('bandpass', 1900, 0.8, 0.16, 1), thump(220, 160, 0.08, 0.35, 'triangle')),
  clap,
  hat: hiss('highpass', 7500, 0.5, 0.045, 0.55),
  ohat: hiss('highpass', 7000, 0.5, 0.26, 0.45),
  shaker: hiss('bandpass', 5500, 1.5, 0.07, 0.6, 0.012),
  ride: hiss('bandpass', 6200, 1.6, 0.42, 0.4),
  brush: hiss('bandpass', 3000, 0.6, 0.18, 0.5, 0.025),
  block: thump(1150, 1000, 0.06, 0.4),
  tom: thump(210, 120, 0.3, 0.7),
  doum: both(thump(120, 70, 0.34, 0.9), hiss('lowpass', 500, 0.7, 0.08, 0.4)),
  tek: both(hiss('bandpass', 3600, 2, 0.05, 1), thump(1050, 900, 0.03, 0.25)),
  chipkick: thump(160, 40, 0.14, 0.7, 'square'),
  chipnoise: hiss('highpass', 3500, 0.5, 0.05, 0.6),
  tamb: hiss('highpass', 9000, 0.7, 0.12, 0.5),
};

/** A short stereo hall made of decaying noise: one convolver shared by every theme. */
export function makeReverb(a: AudioContext, seconds = 1.8): ConvolverNode {
  const len = Math.floor(a.sampleRate * seconds);
  const b = a.createBuffer(2, len, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  const c = a.createConvolver();
  c.buffer = b;
  return c;
}
