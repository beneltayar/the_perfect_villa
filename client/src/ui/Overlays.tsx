import { CURRENCIES, type CurrencyId } from '../content/roster';
import { ackTutorial, currentTutStep } from '../content/tutorial';
import { fmt, fmtDuration, fmtPct } from '../engine/format';
import { act, setUi, ui, useGame } from './store';

export function TutorialCard() {
  const s = useGame();
  const step = currentTutStep(s);
  if (!step) return null;
  const elsewhere = step.view && step.view !== ui.view;
  return (
    <div class="tutorial">
      <div class="tutorial-text">{step.text}</div>
      <div class="row gap">
        {step.ack && (
          <button class="btn small primary" onClick={() => act(ackTutorial)}>
            Got it
          </button>
        )}
        {elsewhere && (
          <button class="btn small primary" onClick={() => setUi({ view: step.view! })}>
            Take me there
          </button>
        )}
        <button
          class="btn small ghost"
          onClick={() =>
            act((st) => {
              st.tutorial.skipped = true;
            })
          }
        >
          Skip tutorial
        </button>
      </div>
    </div>
  );
}

export function OfflineModal() {
  useGame();
  const r = ui.offline;
  if (!r) return null;
  const capped = r.simulatedSec < r.awaySec;
  return (
    <div class="modal-backdrop" onClick={() => setUi({ offline: null })}>
      <div class="modal" onClick={(e) => e.stopPropagation()}>
        <h2>While you were away</h2>
        <p class="muted small">
          Away for {fmtDuration(r.awaySec)}. Offline progress runs at {fmtPct(r.eff)}
          {capped ? ` for up to ${fmtDuration(r.simulatedSec)}` : ''}.
        </p>
        <div class="gains">
          {(Object.entries(r.gains) as [CurrencyId, NonNullable<(typeof r.gains)[CurrencyId]>][]).map(([c, v]) => (
            <div key={c} style={{ color: CURRENCIES[c].color }}>
              {CURRENCIES[c].icon} +{fmt(v)} {CURRENCIES[c].name}
            </div>
          ))}
        </div>
        <p class="muted small">Upgrade offline efficiency and time with global upgrades and villa stages.</p>
        <button class="btn primary wide" onClick={() => setUi({ offline: null })}>
          Back to work
        </button>
      </div>
    </div>
  );
}

export function Toasts() {
  useGame();
  return (
    <div class="toasts">
      {ui.toasts.map((t) => (
        <div class="toast" key={t.id}>
          {t.text}
        </div>
      ))}
    </div>
  );
}
