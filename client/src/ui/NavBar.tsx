import { metaOf, ROSTER } from '../content/roster';
import { tut } from './common';
import { anyReady } from './shopDots';
import { go, ui, useGame, type ViewId } from './store';

/**
 * Bottom bar: Map, Villa, quick-switch to your recent buildings, Friends.
 * With 16 buildings a tab per game doesn't scale; the map is the full directory.
 */
export function NavBar() {
  const s = useGame();
  const recent = ui.recent.filter((id) => s.unlocked.includes(id) && metaOf(id).playable).slice(0, 2);
  const items: { id: ViewId; icon: string; label: string }[] = [
    { id: 'map', icon: '🗺️', label: 'Map' },
    { id: 'hub', icon: '🏡', label: 'Villa' },
    ...recent.map((id) => ({ id: id as ViewId, icon: metaOf(id).icon, label: metaOf(id).friend })),
    { id: 'friends', icon: '👥', label: 'Friends' },
  ];
  // The Map's red dot: another building (not the one you're in) has something new to buy. On the map itself each building shows its own.
  const mapDot =
    ui.view !== 'map' && ROSTER.some((m) => m.playable && m.id !== ui.view && s.unlocked.includes(m.id) && anyReady(s, m.id));
  return (
    <nav class="navbar">
      {items.map((it) => (
        <button
          key={it.id}
          class={'nav-item' + (ui.view === it.id ? ' active' : '') + tut(s, `nav-${it.id}`)}
          onClick={() => go(it.id)}
        >
          <span class="nav-icon">{it.icon}</span>
          <span class="nav-label">{it.label}</span>
          {it.id === 'map' && mapDot && <span class="tab-dot nav-dot" title="Another building has something new to buy" aria-label="another building has something new to buy" />}
        </button>
      ))}
    </nav>
  );
}
