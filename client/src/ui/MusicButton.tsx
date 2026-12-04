import { useEffect, useRef, useState } from 'preact/hooks';
import { musicSettings, nowPlaying, onMusicChange, setMusicOn, setMusicView, setMusicVolume } from '../audio/music';
import { ui } from './store';

/** 🎵 in the top bar: music on/off, volume, and what's playing. Also tells the music which screen is up. */
export function MusicButton() {
  const [open, setOpen] = useState(false);
  const [, setV] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const view = ui.view;

  useEffect(() => setMusicView(view), [view]);
  useEffect(() => onMusicChange(() => setV((v) => v + 1)), []);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [open]);

  const { on, volume } = musicSettings();
  return (
    <div class="music" ref={box}>
      <button
        type="button"
        class={'music-btn' + (on ? '' : ' off')}
        title={on ? 'Music' : 'Music (off)'}
        aria-label="Music settings"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {on ? '🎵' : '🔇'}
      </button>
      {open && (
        <div class="music-panel" role="dialog" aria-label="Music">
          <div class="music-row">
            <span>Music</span>
            <button type="button" class={'music-toggle' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setMusicOn(!on)}>
              {on ? 'On' : 'Off'}
            </button>
          </div>
          <label class="music-row">
            <span aria-hidden="true">🔈</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              aria-label="Music volume"
              onInput={(e) => setMusicVolume(Number((e.target as HTMLInputElement).value) / 100)}
            />
            <span aria-hidden="true">🔊</span>
          </label>
          <div class="music-now">
            {on ? 'Now playing: ' : 'Paused: '}
            <b>{nowPlaying()}</b>
          </div>
        </div>
      )}
    </div>
  );
}
