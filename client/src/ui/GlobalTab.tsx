import type { MinigameId } from '../content/roster';
import { buyGlobal, globalCostOf, globalLevel, globalsFor, isMaxed } from '../engine/globals';
import { BuyButton } from './common';
import { act, useGame } from './store';

/** A mini game's global upgrades: bought with its currency, they affect every mini game. */
export function GlobalTab({ game, blurb }: { game: MinigameId; blurb: string }) {
  const s = useGame();
  return (
    <>
      <div class="muted small pad">{blurb}</div>
      {globalsFor(s, game).map((g) => {
        const level = globalLevel(s, g.id);
        const maxed = isMaxed(s, g);
        const cost = globalCostOf(g, level);
        return (
          <div class="card upgrade global" key={g.id} data-id={g.id}>
            <div class="card-head">
              <span class="big-icon">{g.icon}</span>
              <div class="grow">
                <div class="card-title">
                  {g.name}{' '}
                  <span class="count">
                    Lv {level}
                    {g.maxLevel !== undefined ? `/${g.maxLevel}` : ''}
                  </span>
                </div>
                <div class="muted small">{g.desc}</div>
              </div>
            </div>
            {maxed ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                cur={g.currency}
                cost={cost}
                disabled={s.currencies[g.currency].lt(cost)}
                onClick={() => act((st) => buyGlobal(st, g.id))}
                label="Buy"
              />
            )}
          </div>
        );
      })}
    </>
  );
}
