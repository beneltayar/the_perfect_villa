import { ACT1_STAGE_COUNT, HUB_STAGES } from '../content/hubStages';
import { CURRENCIES, ROSTER, gameOfCurrency, type CurrencyId } from '../content/roster';
import { D } from '../engine/decimal';
import { fmt, fmtDuration, fmtPct } from '../engine/format';
import { blockedCurrencies, buyStage, canBuyStage, nextStage, stageUnlocking } from '../engine/hub';
import { globalIncomeMult, hubMult, importMult, offlineCapSec, offlineEff, villaRateMult } from '../engine/multipliers';
import { getModules } from '../minigames/registry';
import { metaOf } from '../content/roster';
import { clearLocal, exportSave, importSave } from '../engine/save';
import { newGame } from '../engine/state';
import { Bar, tut } from './common';
import { act, replaceState, setUi, toast, useGame } from './store';

export function HubView() {
  const s = useGame();
  const stage = nextStage(s);
  const blocked = stage ? blockedCurrencies(s, stage) : [];
  const affordable = canBuyStage(s);

  const onBuy = () => {
    const st = act(buyStage);
    if (st) toast(`${st.icon} ${st.name} built! All income ×${st.mult}. Unlocked: ${st.unlockText}`, 6000);
  };

  return (
    <section class="view hub">
      <div class="villa-card">
        <div class="villa-art">
          {HUB_STAGES.map((st, i) => (
            <span key={st.id} class={'villa-stage' + (i < s.hubLevel ? ' built' : '')} title={st.name}>
              {i < s.hubLevel ? st.icon : '▫️'}
            </span>
          ))}
          <span class="villa-stage final">🏰</span>
        </div>
        <h1>Your Perfect Villa</h1>
        <div class="muted">
          Stage {s.hubLevel} of {ACT1_STAGE_COUNT} · income ×{fmt(hubMult(s))} from the villa
        </div>
        <Bar pct={s.hubLevel / ACT1_STAGE_COUNT} color={CURRENCIES.villa.color} />
      </div>

      {stage ? (
        <div class="card stage-card">
          <div class="card-head">
            <span class="big-icon">{stage.icon}</span>
            <div>
              <div class="card-title">Next stage: {stage.name}</div>
              <div class="muted small">{stage.desc}</div>
            </div>
          </div>
          <div class="cost-list">
            {(Object.entries(stage.cost) as [CurrencyId, number][]).map(([c, need]) => {
              const meta = CURRENCIES[c];
              const isBlocked = blocked.includes(c);
              const have = s.currencies[c];
              const game = gameOfCurrency(c);
              return (
                <div class="cost-row" key={c}>
                  <span style={{ color: meta.color }}>
                    {meta.icon} {meta.name}
                  </span>
                  {isBlocked ? (
                    <span class="muted small">🔒 {game ? `${game.friend}'s ${game.name}` : ''} (coming soon)</span>
                  ) : (
                    <span class={have.gte(need) ? 'ok' : ''}>
                      {fmt(have)} / {fmt(need)}
                    </span>
                  )}
                  {!isBlocked && <Bar pct={have.div(D(need)).toNumber()} color={meta.color} />}
                </div>
              );
            })}
          </div>
          <div class="reward small">
            <b>Reward:</b> all income ×{stage.mult} · {stage.unlockText}
          </div>
          <button class={'btn primary wide' + tut(s, 'hub-buy')} disabled={!affordable} onClick={onBuy}>
            {blocked.length ? 'Needs a mini game that is not built yet' : affordable ? `Build ${stage.name}` : 'Not enough yet'}
          </button>
        </div>
      ) : (
        <div class="card">🏰 You've built every stage in this version. More are coming!</div>
      )}

      <h2>Mini games</h2>
      <div class="game-list">
        {ROSTER.map((m) => {
          const unlocked = s.unlocked.includes(m.id);
          const at = stageUnlocking(m.id);
          return (
            <button
              key={m.id}
              class={'card game-tile' + (unlocked ? '' : ' locked')}
              style={{ '--c': CURRENCIES[m.currency].color }}
              onClick={() => setUi({ view: m.id })}
            >
              <span class="big-icon">{unlocked ? m.icon : '🔒'}</span>
              <span class="game-tile-text">
                <span class="card-title">{unlocked ? `${m.friend}'s ${m.name}` : '???'}</span>
                <span class="muted small">
                  {!unlocked
                    ? `Unlocks with villa stage ${at + 1}${at >= 0 ? `: ${HUB_STAGES[at].name}` : ''}`
                    : m.playable
                      ? m.tagline
                      : 'Under construction: coming in the next update'}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <Boosts />

      <h2>Stats</h2>
      <div class="card stats">
        <div>
          <span>Villa multiplier</span>
          <b>×{fmt(hubMult(s))}</b>
        </div>
        <div>
          <span>Global upgrades</span>
          <b>×{fmt(globalIncomeMult(s))}</b>
        </div>
        <div>
          <span>Villa Coin conversion</span>
          <b>×{villaRateMult(s).toFixed(2)}</b>
        </div>
        <div>
          <span>Offline efficiency</span>
          <b>{fmtPct(offlineEff(s))}</b>
        </div>
        <div>
          <span>Max offline time</span>
          <b>{fmtDuration(offlineCapSec(s))}</b>
        </div>
        <div>
          <span>Time played</span>
          <b>{fmtDuration(s.playTimeSec)}</b>
        </div>
      </div>

      <SaveTools />
    </section>
  );
}

/** Permanent cross-game boosts: who boosts whom, and by how much (VISION §6). */
function Boosts() {
  const s = useGame();
  const playable = ROSTER.filter((m) => m.playable && s.unlocked.includes(m.id));
  if (playable.length < 2) return null;
  return (
    <>
      <h2>Boosts</h2>
      <div class="card boosts">
        <div class="muted small">Each mini game permanently boosts the others as it grows. Keep them all moving.</div>
        {playable.map((target) => {
          const sources = getModules()
            .filter((m) => m.id !== target.id && s.unlocked.includes(m.id) && metaOf(m.id).playable)
            .map((m) => ({ meta: metaOf(m.id), mult: m.exports?.(s)[target.id] ?? 1 }))
            .filter((x) => x.mult > 1);
          return (
            <div key={target.id} class="boost-row">
              <span>
                {target.icon} <b>{target.friend}</b> gets ×{fmt(importMult(s, target.id))}
              </span>
              <span class="muted small">
                {sources.length ? sources.map((x) => `${x.meta.icon} ×${x.mult.toFixed(2)}`).join(' · ') : 'nothing yet'}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

function SaveTools() {
  const s = useGame();
  const doExport = async () => {
    const str = exportSave(s);
    try {
      await navigator.clipboard.writeText(str);
      toast('Save copied to clipboard');
    } catch {
      prompt('Copy your save:', str);
    }
  };
  const doImport = () => {
    const str = prompt('Paste a save:');
    if (!str) return;
    try {
      replaceState(importSave(str));
      toast('Save imported');
    } catch {
      toast('That save could not be read');
    }
  };
  const doReset = () => {
    if (!confirm('Erase all progress on this device? This cannot be undone.')) return;
    clearLocal();
    replaceState(newGame());
    setUi({ view: 'otaku' });
  };
  return (
    <details class="card save-tools">
      <summary>Save options</summary>
      <div class="row gap">
        <button class="btn" onClick={doExport}>
          Export
        </button>
        <button class="btn" onClick={doImport}>
          Import
        </button>
        <button class="btn danger" onClick={doReset}>
          Reset
        </button>
      </div>
      <div class="muted small">Saved on this device every 10 s. Cloud saves come with Google sign-in.</div>
    </details>
  );
}
