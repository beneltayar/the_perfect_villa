import { CURRENCIES, type CurrencyId } from '../content/roster';
import { ackTutorial, currentTutStep } from '../content/tutorial';
import { fmt, fmtDuration, fmtPct } from '../engine/format';
import { act, go, setUi, ui, useGame } from './store';
import { resolveCloudOffer, social } from '../net/sync';
import { HUB_STAGES } from '../content/hubStages';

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
          <button class="btn small primary" onClick={() => go(step.view!)}>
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

export function CloudPrompt() {
  const s = useGame();
  const offer = social.cloudOffer;
  if (!offer) return null;
  const c = offer.state;
  const stage = (st: typeof s) => (st.hubLevel > 0 ? HUB_STAGES[st.hubLevel - 1].name : 'Empty lot');
  return (
    <div class="modal-backdrop">
      <div class="modal">
        <h2>Two saves found</h2>
        <p class="muted small">Your cloud save is newer than this device's. Which one do you want to keep?</p>
        <div class="save-compare">
          <button class="card" onClick={() => resolveCloudOffer(true)}>
            <b>☁️ Cloud</b>
            <span class="small">Stage {c.hubLevel}: {stage(c)}</span>
            <span class="small muted">Played {fmtDuration(c.playTimeSec)}</span>
          </button>
          <button class="card" onClick={() => resolveCloudOffer(false)}>
            <b>📱 This device</b>
            <span class="small">Stage {s.hubLevel}: {stage(s)}</span>
            <span class="small muted">Played {fmtDuration(s.playTimeSec)}</span>
          </button>
        </div>
        <p class="muted small">The other one is overwritten.</p>
      </div>
    </div>
  );
}
