import type { MinigameId } from '../content/roster';
import { buyGlobal, globalCostOf, globalLevel, globalsFor, isMaxed, maxLevelOf } from '../engine/globals';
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
        const max = maxLevelOf(s, g);
        return (
          <div class="card upgrade global" key={g.id}>
            <div class="card-head">
              <span class="big-icon">{g.icon}</span>
              <div class="grow">
                <div class="card-title">
                  {g.name}{' '}
                  <span class="count">
                    Lv {level}
                    {max !== undefined ? `/${max}` : ''}
                  </span>
                </div>
                <div class="muted small">{g.desc}</div>
                {g.maxLevelPerStage && <div class="muted small">Max level +{g.maxLevelPerStage} with every villa stage.</div>}
              </div>
            </div>
            {maxed ? (
              <div class="maxed">{g.maxLevelPerStage ? 'MAX for now · build the next villa stage' : 'MAX'}</div>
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
