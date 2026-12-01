import { ROSTER } from '../content/roster';
import { tut } from './common';
import { setUi, ui, useGame, type ViewId } from './store';

export function NavBar() {
  const s = useGame();
  const items: { id: ViewId; icon: string; label: string; locked: boolean; soon: boolean }[] = [
    { id: 'hub', icon: '🏡', label: 'Villa', locked: false, soon: false },
    ...ROSTER.map((m) => ({
      id: m.id as ViewId,
      icon: m.icon,
      label: m.friend,
      locked: !s.unlocked.includes(m.id),
      soon: s.unlocked.includes(m.id) && !m.playable,
    })),
  ];
  return (
    <nav class="navbar">
      {items.map((it) => (
        <button
          key={it.id}
          class={'nav-item' + (ui.view === it.id ? ' active' : '') + (it.locked ? ' locked' : '') + tut(s, `nav-${it.id}`)}
          onClick={() => setUi({ view: it.id })}
        >
          <span class="nav-icon">{it.locked ? '🔒' : it.icon}</span>
          <span class="nav-label">{it.locked ? '???' : it.label}</span>
          {it.soon && <span class="nav-badge">soon</span>}
        </button>
      ))}
    </nav>
  );
}
