import type { ComponentChildren } from 'preact';
import { boostLive, type Boost } from '../engine/boost';
import { fmtDuration } from '../engine/format';
import type { GameState } from '../engine/state';
import { wakeAudio } from './juice';
import { act } from './store';

/**
 * The big button for a game's temporary boost, with a short description and a burst while it's
 * on. `art` sits on the left (the friend's cartoon, a router, a cloud...).
 */
export function BoostCard(props: {
  boost: Boost;
  fire: (s: GameState) => boolean;
  sound?: () => void;
  name: string;
  art: ComponentChildren;
  idle: string;
  live: string;
  button: string;
  liveButton: string;
  burst: string;
  cls: string;
}) {
  const { boost: b, fire, sound, name, art, idle, live, button, liveButton, burst, cls } = props;
  const on = boostLive(b);
  return (
    <div class={`boost-card ${cls}` + (on ? ' live' : '')}>
      <div class="boost-art">{art}</div>
      {on && (
        <div class="boost-burst" key={b.n}>
          {burst}
        </div>
      )}
      <div class="boost-info">
        <b>{name}</b>
        <span class="small">{on ? live : idle}</span>
      </div>
      <button
        class={'btn boost-btn' + (on ? ' on' : '')}
        disabled={!on && b.cd > 0}
        onClick={() => {
          wakeAudio();
          if (act((st) => fire(st))) sound?.();
        }}
      >
        {on ? `${liveButton} ${Math.ceil(b.t)}s` : b.cd > 0 ? `⏳ ${fmtDuration(b.cd)}` : button}
      </button>
    </div>
  );
}
