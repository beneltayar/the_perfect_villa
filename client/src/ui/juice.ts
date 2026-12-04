/** Little sounds and buzzes for the easel. Synthesised, so there are no files to load. */

const KEY = 'perfect-villa:sound';
let ctx: AudioContext | null = null;

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSound(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable */
  }
}

/** Create or wake the audio context. Call from a tap so mobile browsers allow it. */
export function wakeAudio(): AudioContext | null {
  if (!soundOn()) return null;
  return audioContext();
}

/** The one audio context shared by sound effects and music, created and woken on demand. */
export function audioContext(): AudioContext | null {
  try {
    if (!ctx) {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, slide = 1): void {
  const a = wakeAudio();
  if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function buzz(pattern: number | number[]): void {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* no vibration */
  }
}

// A pentatonic ladder: every combo step climbs one note, and it always sounds nice.
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];

/** Sound for a finished line: 0 perfect, 1 great, 2 good, 3 wobbly. */
export function lineSound(rating: number, combo: number): void {
  const n = PENTA[Math.min(combo, PENTA.length - 1)];
  if (rating === 0) {
    tone(n, 0.16, 'triangle', 0.09);
    tone(n * 2, 0.12, 'sine', 0.04, 0.06);
    buzz(12);
  } else if (rating === 1) tone(n, 0.14, 'triangle', 0.07);
  else if (rating === 2) tone(440, 0.12, 'sine', 0.05);
  else tone(260, 0.22, 'sawtooth', 0.025, 0, 0.7);
}

/** A soft tick while the pen stays on the line. */
export function sparkleSound(): void {
  tone(2600 + Math.random() * 900, 0.05, 'sine', 0.012);
}

export function fanfare(grade: string): void {
  if (grade === 'D') {
    tone(392, 0.25, 'triangle', 0.06);
    tone(311, 0.4, 'triangle', 0.06, 0.22);
    return;
  }
  const notes = grade === 'S' ? [0, 2, 4, 5, 7, 10] : grade === 'A' ? [0, 2, 4, 5, 7] : [0, 2, 4];
  notes.forEach((i, k) => tone(PENTA[i], 0.22, 'triangle', 0.08, k * 0.08));
  if (grade === 'S' || grade === 'A') buzz([25, 40, 25, 40, 60]);
}

/** A burst of filtered noise: splashes, crunches, thuds. */
export function noise(dur: number, freq: number, vol: number, when = 0, type: BiquadFilterType = 'bandpass'): void {
  const a = wakeAudio();
  if (!a) return;
  const t = a.currentTime + when;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}

export { PENTA };
