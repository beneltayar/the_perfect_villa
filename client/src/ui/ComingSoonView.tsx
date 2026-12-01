import { HUB_STAGES } from '../content/hubStages';
import { metaOf, type MinigameId } from '../content/roster';
import { stageUnlocking } from '../engine/hub';
import { setUi, useGame } from './store';

export function ComingSoonView({ id }: { id: MinigameId }) {
  const s = useGame();
  const m = metaOf(id);
  const unlocked = s.unlocked.includes(id);
  const at = stageUnlocking(id);
  return (
    <section class="view coming-soon">
      <div class="big-emoji">{unlocked ? m.icon : '🔒'}</div>
      {unlocked ? (
        <>
          <h1>
            {m.friend}'s {m.name}
          </h1>
          <p class="muted">{m.tagline}</p>
          <p>🚧 It's still being built. It arrives in the next update.</p>
        </>
      ) : (
        <>
          <h1>???</h1>
          <p class="muted">
            Unlocks with villa stage {at + 1}
            {at >= 0 ? `: ${HUB_STAGES[at].name}` : ''}.
          </p>
        </>
      )}
      <button class="btn" onClick={() => setUi({ view: 'hub' })}>
        Back to the villa
      </button>
    </section>
  );
}
