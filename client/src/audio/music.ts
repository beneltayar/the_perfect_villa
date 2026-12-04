/**
 * Background music: plays the current screen's theme (themes.ts), crossfading on navigation.
 *
 * Audio starts on the first tap or key press (browsers block sound before that), goes quiet and
 * suspends while the tab is hidden, and keeps the on/off switch and volume in localStorage.
 * Scheduling uses the usual look-ahead loop: a timer every 50 ms queues the notes of the next
 * ~0.25 s on the audio clock, so timing stays tight even when the main thread is busy.
 */
import { audioContext } from '../ui/juice';
import type { ViewId } from '../ui/store';
import { compileTheme, midiToHz, type CompiledTheme, type Theme } from './score';
import { themeFor } from './themes';
import { DRUMS, makeNoise, makePulse, makeReverb, VOICES, type Rig } from './voices';

const KEY = 'perfect-villa:music';
/** The loudest the master bus goes (volume 1). Themes peak well under this. */
const MAX_GAIN = 0.32;
const LOOKAHEAD = 0.25;
const TICK_MS = 50;
const FADE = 1.2;

export interface MusicSettings {
  on: boolean;
  /** 0–1. */
  volume: number;
}

const DEFAULTS: MusicSettings = { on: true, volume: 0.5 };

export function loadMusicSettings(): MusicSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const p = JSON.parse(raw) as Partial<MusicSettings>;
    return {
      on: typeof p.on === 'boolean' ? p.on : DEFAULTS.on,
      volume: typeof p.volume === 'number' && p.volume >= 0 && p.volume <= 1 ? p.volume : DEFAULTS.volume,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveMusicSettings(s: MusicSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: the setting lasts this visit */
  }
}

interface Engine {
  a: AudioContext;
  master: GainNode;
  /** Ducks to silence while the tab is hidden. */
  duck: GainNode;
  reverb: ConvolverNode;
  noise: AudioBuffer;
  pulse: PeriodicWave;
}

interface Player {
  song: CompiledTheme;
  bus: GainNode;
  rig: Rig;
  step: number;
  next: number;
  /** Audio time it stops scheduling (set when fading out). */
  until: number;
  nodes: AudioNode[];
}

let settings = loadMusicSettings();
let engine: Engine | null = null;
let view: ViewId = 'hub';
let current: Player | null = null;
let fading: Player[] = [];
let timer: ReturnType<typeof setInterval> | null = null;
const compiled = new Map<Theme, CompiledTheme>();
const listeners = new Set<() => void>();

export const musicSettings = (): MusicSettings => settings;
/** Title of the theme for the current screen. */
export const nowPlaying = (): string => themeFor(view).title;

export function onMusicChange(l: () => void): () => void {
  listeners.add(l);
  return () => void listeners.delete(l);
}
const changed = () => listeners.forEach((l) => l());

function song(t: Theme): CompiledTheme {
  let c = compiled.get(t);
  if (!c) compiled.set(t, (c = compileTheme(t)));
  return c;
}

function getEngine(): Engine | null {
  if (engine) return engine;
  const a = audioContext();
  if (!a) return null;
  try {
    const master = a.createGain();
    master.gain.value = settings.volume * MAX_GAIN;
    const duck = a.createGain();
    duck.gain.value = document.hidden ? 0 : 1;
    const comp = a.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    const reverb = makeReverb(a);
    reverb.connect(master);
    master.connect(duck).connect(comp).connect(a.destination);
    engine = { a, master, duck, reverb, noise: makeNoise(a), pulse: makePulse(a) };
  } catch {
    engine = null;
  }
  return engine;
}

function startPlayer(e: Engine, theme: Theme, at: number): Player {
  const s = song(theme);
  const bus = e.a.createGain();
  bus.gain.setValueAtTime(0.0001, at);
  bus.gain.exponentialRampToValueAtTime(theme.gain ?? 1, at + FADE);
  bus.connect(e.master);
  const nodes: AudioNode[] = [bus];
  const send = e.a.createGain();
  send.gain.value = theme.reverb ?? 0.25;
  bus.connect(send).connect(e.reverb);
  nodes.push(send);
  if (theme.echo) {
    const d = e.a.createDelay(2);
    d.delayTime.value = theme.echo.steps * s.stepSec;
    const fb = e.a.createGain();
    fb.gain.value = theme.echo.feedback;
    const tone = e.a.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2400;
    const wet = e.a.createGain();
    wet.gain.value = theme.echo.wet;
    bus.connect(d).connect(tone).connect(fb).connect(d);
    tone.connect(wet).connect(e.master);
    nodes.push(d, fb, tone, wet);
  }
  return { song: s, bus, rig: { a: e.a, out: bus, noise: e.noise, pulse: e.pulse }, step: 0, next: at, until: Infinity, nodes };
}

function schedule(p: Player, horizon: number): void {
  const { song: s, rig } = p;
  const swing = s.theme.swing ?? 0;
  // A throttled timer can fall behind; skip ahead instead of firing a burst of late notes.
  if (p.next < rig.a.currentTime - 0.1) {
    const behind = Math.ceil((rig.a.currentTime - p.next) / s.stepSec);
    p.step += behind;
    p.next += behind * s.stepSec;
  }
  while (p.next < horizon && p.next < p.until) {
    const i = p.step % s.length;
    // Swing: off-beat eighths land later, up to a triplet.
    const t = p.next + (swing && i % 4 === 2 ? (swing * 4 * s.stepSec) / 6 : 0);
    for (const ev of s.steps[i]) {
      try {
        if (ev.kind === 'drum') DRUMS[ev.drum](rig, t, ev.vel);
        else {
          const jitter = (Math.random() - 0.5) * 0.006;
          const vel = ev.vel * (0.92 + Math.random() * 0.16);
          VOICES[ev.voice](rig, midiToHz(ev.midi), t + (ev.delay ?? 0) + Math.max(0, jitter), ev.len * s.stepSec, vel);
        }
      } catch {
        /* one bad note shouldn't stop the song */
      }
    }
    p.step++;
    p.next += s.stepSec;
  }
}

function tick(): void {
  const e = engine;
  if (!e || e.a.state !== 'running') return;
  const horizon = e.a.currentTime + LOOKAHEAD;
  if (current) schedule(current, horizon);
  for (const p of fading) schedule(p, horizon);
}

function ensureTimer(): void {
  if (!timer) timer = setInterval(tick, TICK_MS);
}

function stopTimerIfIdle(): void {
  if (timer && !current && fading.length === 0) {
    clearInterval(timer);
    timer = null;
  }
}

function fadeOut(p: Player): void {
  const a = p.rig.a;
  const now = a.currentTime;
  p.until = now + FADE;
  p.bus.gain.cancelScheduledValues(now);
  p.bus.gain.setValueAtTime(Math.max(p.bus.gain.value, 0.0001), now);
  p.bus.gain.exponentialRampToValueAtTime(0.0001, now + FADE);
  fading.push(p);
  // Let reverb and echo tails ring out, then let go of the nodes.
  setTimeout(() => {
    fading = fading.filter((f) => f !== p);
    for (const n of p.nodes) n.disconnect();
    stopTimerIfIdle();
  }, (FADE + 3) * 1000);
}

/** Start (or crossfade to) the theme for the current view, if music is on and audio is allowed. */
function sync(): void {
  if (!settings.on) {
    if (current) fadeOut(current);
    current = null;
    return;
  }
  const e = getEngine();
  if (!e || e.a.state !== 'running') return;
  const theme = themeFor(view);
  if (current?.song.theme === theme) return;
  if (current) fadeOut(current);
  current = startPlayer(e, theme, e.a.currentTime + 0.08);
  ensureTimer();
  tick();
}

/** Tell the music which screen is showing. */
export function setMusicView(v: ViewId): void {
  view = v;
  sync();
  changed();
}

export function setMusicOn(on: boolean): void {
  settings = { ...settings, on };
  saveMusicSettings(settings);
  if (on) unlock();
  sync();
  changed();
}

export function setMusicVolume(volume: number): void {
  settings = { ...settings, volume: Math.min(1, Math.max(0, volume)) };
  saveMusicSettings(settings);
  if (engine) engine.master.gain.setTargetAtTime(settings.volume * MAX_GAIN, engine.a.currentTime, 0.05);
  changed();
}

/** Called from a user gesture: create/resume the audio context, then start the theme. */
function unlock(): void {
  if (!settings.on || document.hidden) return;
  const e = getEngine();
  if (!e) return;
  if (e.a.state === 'running') sync();
  else void e.a.resume().then(sync, () => undefined);
}

function onVisibility(): void {
  const e = engine;
  if (!e) return;
  const now = e.a.currentTime;
  e.duck.gain.cancelScheduledValues(now);
  e.duck.gain.setTargetAtTime(document.hidden ? 0 : 1, now, 0.08);
  if (document.hidden) {
    setTimeout(() => {
      if (document.hidden && e.a.state === 'running') void e.a.suspend().catch(() => undefined);
    }, 400);
  } else if (e.a.state === 'suspended') {
    void e.a.resume().then(sync, () => undefined);
  }
}

/** For poking at the audio graph from the dev console. */
export const musicDebug = () => ({ engine, current, fading, timer: timer !== null });

let installed = false;
/** Hook up the gesture and visibility listeners once, at startup. */
export function installMusic(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const gesture = () => unlock();
  for (const ev of ['pointerdown', 'pointerup', 'keydown', 'touchend'] as const) {
    window.addEventListener(ev, gesture, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', onVisibility);
}
