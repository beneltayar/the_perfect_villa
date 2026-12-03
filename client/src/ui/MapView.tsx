import { CURRENCIES, ROSTER, type MinigameMeta } from '../content/roster';
import { HUB_STAGES } from '../content/hubStages';
import { fmt } from '../engine/format';
import { stageUnlocking } from '../engine/hub';
import { tut } from './common';
import { anyReady } from './shopDots';
import { go, ui, useGame } from './store';

/** The group has 16 friends; plots beyond the roster are empty lots for now. */
const PLOTS = 16;

export function MapView() {
  const s = useGame();
  const plots: (MinigameMeta | null)[] = [...ROSTER, ...Array(Math.max(0, PLOTS - ROSTER.length)).fill(null)];
  return (
    <section class="view map">
      <h1>The Neighbourhood</h1>
      <div class="muted small">Tap a building to go inside.</div>
      <div class="town">
        <button class={'plot villa-plot' + tut(s, 'map-hub')} onClick={() => go('hub')}>
          <span class="plot-icon">{s.hubLevel > 0 ? HUB_STAGES[s.hubLevel - 1].icon : '🚧'}</span>
          <span class="plot-name">Your Villa</span>
          <span class="plot-sub">Stage {s.hubLevel}</span>
        </button>
        {plots.map((m, i) => (m ? <Building key={m.id} m={m} /> : <EmptyLot key={`lot-${i}`} />))}
      </div>
    </section>
  );
}

function Building({ m }: { m: MinigameMeta }) {
  const s = useGame();
  const unlocked = s.unlocked.includes(m.id);
  const color = CURRENCIES[m.currency].color;
  if (!unlocked) {
    const at = stageUnlocking(m.id);
    return (
      <button class="plot locked" onClick={() => go(m.id)}>
        <span class="plot-icon">🔒</span>
        <span class="plot-name">???</span>
        <span class="plot-sub">{at >= 0 ? `Villa stage ${at + 1}` : 'Coming later'}</span>
      </button>
    );
  }
  const rate = ui.rates[m.currency] ?? 0;
  return (
    <button class={'plot' + (m.playable ? '' : ' soon') + tut(s, `map-${m.id}`)} style={{ '--c': color }} onClick={() => go(m.id)}>
      {m.playable && anyReady(s, m.id) && <span class="tab-dot plot-dot" title="Something new to buy" aria-label="something new to buy" />}
      <span class="plot-icon">{m.icon}</span>
      <span class="plot-name">{m.friend}</span>
      <span class="plot-sub" style={{ color }}>
        {m.playable ? `${CURRENCIES[m.currency].icon} ${fmt(s.currencies[m.currency])}${rate > 0 ? ` · +${fmt(rate)}/s` : ''}` : '🚧 building…'}
      </span>
    </button>
  );
}

function EmptyLot() {
  return (
    <div class="plot empty">
      <span class="plot-icon">🌳</span>
      <span class="plot-name muted">Empty lot</span>
    </div>
  );
}
