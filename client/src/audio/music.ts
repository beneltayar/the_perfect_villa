/**
 * Background music: one looping track ("Maximum Level Unlocked") on every screen.
 *
 * It starts on the first tap or key press (browsers block sound before that), fades out and
 * pauses while the tab is hidden, and keeps the on/off switch and volume in localStorage.
 * The track plays through the shared audio context with a gain node, so the volume slider
 * also works on phones where an <audio> element's own volume is fixed.
 */
import { audioContext } from '../ui/juice';
import trackUrl from './maximum-level-unlocked.mp3';

const KEY = 'perfect-villa:music';
const TITLE = 'Maximum Level Unlocked';
/** The loudest the music goes (volume 1), leaving room for the sound effects. */
const MAX_GAIN = 0.6;
const FADE_SEC = 0.6;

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

let settings = loadMusicSettings();
let el: HTMLAudioElement | null = null;
let gain: GainNode | null = null;
let pauseTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

export const musicSettings = (): MusicSettings => settings;
export const nowPlaying = (): string => TITLE;

export function onMusicChange(l: () => void): () => void {
  listeners.add(l);
  return () => void listeners.delete(l);
}
const changed = () => listeners.forEach((l) => l());

const level = (): number => settings.volume * MAX_GAIN;

/** The <audio> element, wired into the audio context the first time (needs a user gesture). */
function player(): HTMLAudioElement | null {
  if (el) return el;
  try {
    el = new Audio(trackUrl);
    el.loop = true;
    el.preload = 'auto';
    const a = audioContext();
    if (a) {
      gain = a.createGain();
      gain.gain.value = 0;
      a.createMediaElementSource(el).connect(gain).connect(a.destination);
    } else el.volume = level();
  } catch {
    el = null;
  }
  return el;
}

/** Ramp the music to `to` (0 = silent). */
function fadeTo(to: number): void {
  if (gain) {
    const t = gain.context.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(to, t + FADE_SEC);
  } else if (el) el.volume = Math.min(1, to);
}

function play(): void {
  if (!settings.on || document.hidden) return;
  const p = player();
  if (!p) return;
  if (pauseTimer) {
    clearTimeout(pauseTimer);
    pauseTimer = null;
  }
  audioContext();
  if (p.paused) void p.play().catch(() => undefined);
  fadeTo(level());
}

function stop(): void {
  if (!el || el.paused) return;
  fadeTo(0);
  if (pauseTimer) clearTimeout(pauseTimer);
  pauseTimer = setTimeout(() => {
    pauseTimer = null;
    el?.pause();
  }, FADE_SEC * 1000 + 50);
}

export function setMusicOn(on: boolean): void {
  settings = { ...settings, on };
  saveMusicSettings(settings);
  if (on) play();
  else stop();
  changed();
}

export function setMusicVolume(volume: number): void {
  settings = { ...settings, volume: Math.min(1, Math.max(0, volume)) };
  saveMusicSettings(settings);
  if (gain) gain.gain.setTargetAtTime(level(), gain.context.currentTime, 0.05);
  else if (el) el.volume = level();
  changed();
}

/** For poking at playback from the dev console. */
export const musicDebug = () => ({ el, gain, settings });

let installed = false;
/** Hook up the gesture and visibility listeners once, at startup. */
export function installMusic(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const gesture = () => {
    if (!el || el.paused) play();
  };
  for (const ev of ['pointerdown', 'pointerup', 'keydown', 'touchend'] as const) {
    window.addEventListener(ev, gesture, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (el) play();
  });
}
