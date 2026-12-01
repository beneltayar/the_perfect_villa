import { CURRENCIES, ROSTER, type CurrencyId } from '../content/roster';
import { fmt } from '../engine/format';
import { ui, useGame } from './store';

export function TopBar() {
  const s = useGame();
  const shown: CurrencyId[] = [
    'villa',
    ...ROSTER.filter((m) => m.playable && s.unlocked.includes(m.id)).map((m) => m.currency),
  ];
  return (
    <header class="topbar">
      {shown.map((c) => {
        const meta = CURRENCIES[c];
        const rate = ui.rates[c] ?? 0;
        return (
          <div class="pill" key={c} style={{ '--c': meta.color }}>
            <span class="pill-icon">{meta.icon}</span>
            <span class="pill-main">
              <span class="pill-value">{fmt(s.currencies[c])}</span>
              <span class="pill-rate">{rate > 0 ? `+${fmt(rate)}/s` : meta.name}</span>
            </span>
          </div>
        );
      })}
    </header>
  );
}
