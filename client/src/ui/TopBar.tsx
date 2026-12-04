import { CURRENCIES, ROSTER, type CurrencyId } from '../content/roster';
import { fmt } from '../engine/format';
import { MusicButton } from './MusicButton';
import { go, ui, useGame, type ViewId } from './store';

/** Currency pills; tapping one jumps to where it's earned (Villa Coins → the villa, the rest → their building). Music on the right. */
export function TopBar() {
  const s = useGame();
  const shown: { c: CurrencyId; view: ViewId; where: string }[] = [
    { c: 'villa', view: 'hub', where: 'the villa' },
    ...ROSTER.filter((m) => m.playable && s.unlocked.includes(m.id)).map((m) => ({ c: m.currency, view: m.id as ViewId, where: `${m.friend}'s ${m.name.replace(/^The /, '')}` })),
  ];
  return (
    <header class="topbar">
      <div class="topbar-pills">
        {shown.map(({ c, view, where }) => {
          const meta = CURRENCIES[c];
          const rate = ui.rates[c] ?? 0;
          return (
            <button
              type="button"
              class={'pill' + (ui.view === view ? ' active' : '')}
              key={c}
              style={{ '--c': meta.color }}
              title={`Go to ${where}`}
              aria-label={`${meta.name}: ${fmt(s.currencies[c])}. Go to ${where}`}
              onClick={() => go(view)}
            >
              <span class="pill-icon">{meta.icon}</span>
              <span class="pill-main">
                <span class="pill-value">{fmt(s.currencies[c])}</span>
                <span class="pill-rate">{rate > 0 ? `+${fmt(rate)}/s` : meta.name}</span>
              </span>
            </button>
          );
        })}
      </div>
      <MusicButton />
    </header>
  );
}
