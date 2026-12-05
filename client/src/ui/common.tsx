import type { ComponentChildren } from 'preact';
import { CURRENCIES, type CurrencyId } from '../content/roster';
import { currentTutStep } from '../content/tutorial';
import type { Decimal } from '../engine/decimal';
import { fmt } from '../engine/format';
import type { GameState } from '../engine/state';
import { gameTab, setGameTab } from './store';

/** Returns ' tut-pulse' if the tutorial is pointing at this element. */
export function tut(s: GameState, id: string): string {
  const step = currentTutStep(s);
  return step && step.targets.includes(id) ? ' tut-pulse' : '';
}

export function Amount({ cur, value, need }: { cur: CurrencyId; value: Decimal; need?: boolean }) {
  const c = CURRENCIES[cur];
  return (
    <span class={'amount' + (need ? ' short' : '')} style={{ color: need ? undefined : c.color }}>
      {c.icon} {fmt(value)}
    </span>
  );
}

export function BuyButton(props: {
  onClick: () => void;
  disabled: boolean;
  cur: CurrencyId;
  cost: Decimal;
  label: ComponentChildren;
  tutId?: string;
  s: GameState;
  wide?: boolean;
}) {
  const { onClick, disabled, cur, cost, label, tutId, s, wide } = props;
  return (
    <button
      class={'btn buy' + (wide ? ' wide' : '') + (tutId ? tut(s, tutId) : '')}
      disabled={disabled}
      onClick={onClick}
    >
      <span class="buy-label">{label}</span>
      <Amount cur={cur} value={cost} need={disabled} />
    </button>
  );
}

export function Bar({ pct, color, pulse }: { pct: number; color?: string; pulse?: boolean }) {
  return (
    <div class={'bar' + (pulse ? ' bar-pulse' : '')}>
      <div class="bar-fill" style={{ width: `${Math.max(0, Math.min(100, pct * 100))}%`, background: color }} />
    </div>
  );
}

/** A little dot on a tab: there's something new you can buy in there. */
export function TabDot() {
  return <span class="tab-dot" title="Something new to buy" aria-label="something new to buy" />;
}

/**
 * A game's tab bar. `tabs` are [id, label, dot?]; the open one is remembered per game (gameTab).
 * Tutorial targets are `${game}-tab-${id}`; `mark` lights one tab up the same way (a game's own tour).
 */
export function GameTabs({ s, game, tabs, mark }: { s: GameState; game: string; tabs: [string, string, boolean?][]; mark?: string }) {
  const open = gameTab(game, tabs[0][0]);
  return (
    <div class="tabs">
      {tabs.map(([id, label, dot]) => (
        <button key={id} class={'tab' + (open === id ? ' active' : '') + tut(s, `${game}-tab-${id}`) + (mark === id ? ' tut-pulse' : '')} onClick={() => setGameTab(game, id)}>
          {label}
          {dot && <TabDot />}
        </button>
      ))}
    </div>
  );
}
