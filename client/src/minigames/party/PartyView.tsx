import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { milestoneMult, nextMilestone } from '../../content/balance';
import { fmt, fmtDuration } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { Bar, BuyButton, tut, TabDot } from '../../ui/common';
import { setSound, soundOn, wakeAudio } from '../../ui/juice';
import { act, setUi, ui, useGame, type PartyTab } from '../../ui/store';
import { BAR_MENU, CLEAN_SEC, CREW, IDO_SAYS, PARTY_SEC, PARTY_UPGRADES, TIER_NAMES, hallDef, type HallDef, type PartyUpgId } from './config';
import {
  autoRate,
  barOf,
  book,
  buyBar,
  buyHall,
  buyUpgrade,
  crewCost,
  djBoost,
  djLive,
  djMult,
  djSec,
  djSet,
  expand,
  expandCost,
  expandCount,
  fullCrew,
  fullRate,
  guestsOf,
  hireCrew,
  isAvailable,
  nextBar,
  nextHall,
  onParty,
  owned,
  partyPayout,
  partyRate,
  prepSec,
  promoSec,
  sellTickets,
  setUp,
  stockBar,
  tierOf,
  units,
  upgradeCost,
  upgradeShown,
} from './logic';
import { IdoSvg } from './IdoSvg';
import { barSound, bookSound, buySound, djDropSound, partyEndSound, partyStartSound, setupSound, ticketSound } from './sfx';

const COLOR = CURRENCIES.vibes.color;
type S = ReturnType<typeof useGame>;

export function PartyView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [PartyTab, string, boolean?][] = [
    ['halls', 'Halls'],
    ['crew', 'Crew', upgradesReady(s, 'party')],
    ['ido', 'Ido', catalogueReady(s, 'party')],
    ['global', 'Global', globalsReady(s, 'party')],
  ];
  useEffect(
    () =>
      onParty((e) => {
        if (e.kind === 'start') partyStartSound();
        else partyEndSound();
      }),
    [],
  );
  return (
    <section class="view game party" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <div class="game-title">🪩 Ido's Party Empire</div>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'party'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">
          <MuteButton /> {fullCrew(s) ? `Crew running it: ${fmt(autoRate(s))} 🪩/s` : 'Book it, fill it, party.'}
        </span>
        <span class="small" style={{ color: COLOR }} title="Vibes per second if every hall were partying">
          all dancing {fmt(fullRate(s))} 🪩/s
        </span>
      </div>
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button key={id} class={'tab' + (ui.partyTab === id ? ' active' : '') + tut(s, `party-tab-${id}`)} onClick={() => setUi({ partyTab: id })}>
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.partyTab === 'halls' && <HallsTab />}
      {ui.partyTab === 'crew' && <CrewTab />}
      {ui.partyTab === 'ido' && <IdoTab />}
      {ui.partyTab === 'global' && <GlobalTab game="party" blurb="Global upgrades affect the whole game, not just the parties." />}
    </section>
  );
}

function MuteButton() {
  const [, setV] = useState(0);
  return (
    <button
      class="mute-btn"
      title={soundOn() ? 'Sound on' : 'Sound off'}
      onClick={() => {
        setSound(!soundOn());
        setV((v) => v + 1);
      }}
    >
      {soundOn() ? '🔊' : '🔇'}
    </button>
  );
}

// ---------------------------------------------------------------- halls

function HallsTab() {
  const s = useGame();
  return (
    <>
      <DjBooth />
      <div class="row between">
        <span class="muted small">{owned(s).length === 1 ? "One hall" : `${owned(s).length} halls`}. Expand to fit more guests.</span>
        <BuyAmtToggle />
      </div>
      {owned(s).map((h) => (
        <HallCard key={h.id} h={h} />
      ))}
      <NextHall />
    </>
  );
}

function DjBooth() {
  const s = useGame();
  const d = s.games.party.dj;
  const live = djLive(s);
  const say = IDO_SAYS[s.games.party.djSets % IDO_SAYS.length];
  return (
    <div class={'dj-booth' + (live ? ' live' : '')}>
      <span class="disco">🪩</span>
      <span class="beam b1" />
      <span class="beam b2" />
      <span class="beam b3" />
      <IdoSvg body cls="dj-ido" />
      <div class="dj-info">
        <b>Ido on the decks</b>
        <span class="small">{live ? `“${say}”` : `Every party ×${djMult(s)} for ${djSec(s)}s.`}</span>
      </div>
      <button
        class={'btn dj-btn' + (live ? ' on' : '')}
        disabled={!live && d.cd > 0}
        onClick={() => {
          wakeAudio();
          if (act((st) => djSet(st))) djDropSound();
        }}
      >
        {live ? `🔊 LIVE ×${djMult(s)} · ${Math.ceil(d.t)}s` : d.cd > 0 ? `☕ Break · ${fmtDuration(d.cd)}` : '🎧 Drop a set'}
      </button>
    </div>
  );
}

const CROWD = ['💃', '🕺', '🙌', '🥳', '💃🏽', '🕺🏻', '👯', '🤸'];

function HallCard({ h }: { h: HallDef }) {
  const s = useGame();
  const p = s.games.party;
  const run = p.halls[h.id];
  const n = expandCount(s, h.id);
  const cost = expandCost(s, h.id, n);
  const next = nextMilestone(run.level);
  const guests = guestsOf(s, h.id);
  return (
    <div class={'card hall phase-' + run.phase + (run.phase === 'party' && djLive(s) ? ' dj' : '')}>
      <div class="card-head">
        <span class="big-icon">{h.icon}</span>
        <div class="grow">
          <div class="card-title">
            {h.name} <span class="count">Lv {run.level}</span>
            {milestoneMult(run.level) > 1 && <span class="chip">×{milestoneMult(run.level)}</span>}
          </div>
          <div class="muted small">
            {fmt(guests)} guests · {fmt(partyPayout(s, h.id).mul(djBoost(s)))} 🪩 a party{next ? ` · ×2 at Lv ${next}` : ''}
          </div>
        </div>
      </div>
      <div class={'hall-stage' + tut(s, `party-hall-${h.id}`)}>
        <HallStage h={h} />
      </div>
      <BuyButton
        s={s}
        wide
        cur="vibes"
        cost={cost}
        disabled={s.currencies.vibes.lt(cost)}
        onClick={() => {
          if (act((st) => expand(st, h.id, n))) buySound();
        }}
        label={`Expand +${n}`}
      />
    </div>
  );
}

function HallStage({ h }: { h: HallDef }) {
  const s = useGame();
  const p = s.games.party;
  const run = p.halls[h.id];
  const go = (fn: (st: S, id: string) => boolean, sound: () => void) => () => {
    wakeAudio();
    if (act((st) => fn(st, h.id))) sound();
  };
  if (run.phase === 'free') {
    return (
      <button class="btn primary wide step-book" onClick={go(book, bookSound)}>
        📅 Book the {h.name.toLowerCase().includes('living') ? 'living room' : 'hall'}
      </button>
    );
  }
  if (run.phase === 'booked') {
    return (
      <div class="steps">
        <Step
          icon="🎟️"
          label="Tickets"
          pct={run.sold}
          crew={p.crew.promo ? `📣 ${promoSec(s).toFixed(0)}s` : null}
          onTap={go(sellTickets, ticketSound)}
        />
        <Step icon="🍾" label="Bar" pct={run.stocked ? 1 : 0} crew={p.crew.bar ? '🚚 auto' : null} onTap={go(stockBar, barSound)} />
        <Step icon="🧹" label="Set up" pct={run.prep} crew={p.crew.setup ? `🧹 ${prepSec(s).toFixed(0)}s` : null} onTap={go(setUp, setupSound)} />
      </div>
    );
  }
  if (run.phase === 'party') {
    const dancers = Math.min(CROWD.length, 2 + Math.floor(Math.log10(1 + hallDef(h.id).cap * run.level)));
    return (
      <div class="dance-floor">
        <div class="crowd">
          {CROWD.slice(0, dancers).map((c, i) => (
            <span key={i} style={{ animationDelay: `${(i * 0.13) % 0.5}s` }}>
              {c}
            </span>
          ))}
        </div>
        <div class="small party-line">
          🎉 Party! <b>+{fmt(partyRate(s, h.id))} 🪩/s</b> · {Math.ceil(PARTY_SEC - run.t)}s
        </div>
        <Bar pct={run.t / PARTY_SEC} color={COLOR} />
      </div>
    );
  }
  return (
    <div class="cleanup small muted">
      🧽 Cleaning up the confetti… {Math.ceil(CLEAN_SEC - run.t)}s
      <Bar pct={run.t / CLEAN_SEC} />
    </div>
  );
}

function Step({ icon, label, pct, crew, onTap }: { icon: string; label: string; pct: number; crew: string | null; onTap: () => void }) {
  const done = pct >= 1;
  return (
    <button class={'step' + (done ? ' done' : '') + (crew ? ' auto' : '')} disabled={done || !!crew} onClick={onTap}>
      <span class="step-icon">{done ? '✅' : icon}</span>
      <span class="step-label">{label}</span>
      <span class="step-sub">{done ? 'done' : crew ?? `${Math.round(pct * 100)}%`}</span>
      <span class="step-fill" style={{ width: `${Math.min(1, pct) * 100}%` }} />
    </button>
  );
}

function NextHall() {
  const s = useGame();
  const next = nextHall(s);
  if (!next) return <div class="card muted small">🏆 Every hall in the world is yours. Ido is speechless (for once).</div>;
  const { h, cost } = next;
  if (!isAvailable(s, h)) {
    return (
      <div class="card muted small">
        🔒 {h.icon} {h.name}
        {tierOf(s) < h.tier ? ' opens with the next villa stage.' : ` at ${fmt(units(h.unlock))} 🪩 earned in total.`}
      </div>
    );
  }
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{h.icon}</span>
        <div class="grow">
          <div class="card-title">{h.name}</div>
          <div class="muted small">
            {h.flavor} {fmt(h.cap)} guests at ×{fmt(h.price)} a ticket.
          </div>
        </div>
      </div>
      <BuyButton
        s={s}
        wide
        cur="vibes"
        cost={cost}
        disabled={s.currencies.vibes.lt(cost)}
        onClick={() => {
          if (act((st) => buyHall(st))) buySound();
        }}
        label={`Rent the ${h.name}`}
      />
    </div>
  );
}

function BuyAmtToggle() {
  const s = useGame();
  const amts: (1 | 10 | 'max')[] = [1, 10, 'max'];
  return (
    <div class="seg">
      {amts.map((a) => (
        <button
          key={String(a)}
          class={'seg-btn' + (s.games.party.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.party.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- crew

function CrewTab() {
  const s = useGame();
  const p = s.games.party;
  return (
    <>
      <div class="muted small pad">Each hire takes one step off your hands, in every hall. With the whole crew, parties keep going while you're away.</div>
      {CREW.map((c) => {
        const cost = crewCost(c.id);
        return (
          <ShopCard key={c.id} icon={c.icon} title={c.name} desc={`${c.desc} (Takes over: ${c.step}.)`}>
            {p.crew[c.id] ? (
              <div class="maxed">HIRED</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`party-crew-${c.id}`}
                cur="vibes"
                cost={cost}
                disabled={s.currencies.vibes.lt(cost)}
                onClick={() => {
                  if (act((st) => hireCrew(st, c.id))) buySound();
                }}
                label="Hire"
              />
            )}
          </ShopCard>
        );
      })}
      <UpgradeCards ids={['blast', 'decor']} />
    </>
  );
}

// ---------------------------------------------------------------- Ido

function IdoTab() {
  const s = useGame();
  const p = s.games.party;
  const bar = nextBar(s);
  const cur = barOf(s);
  return (
    <>
      <div class="card">
        <div class="card-head">
          <IdoSvg cls="big-face" />
          <div class="grow">
            <div class="card-title">Ido</div>
            <div class="muted small">
              The group's organizer. Ex-DJ, current everything. {p.parties} parties thrown for {fmt(p.guests)} guests, {p.djSets} DJ sets.
            </div>
          </div>
        </div>
      </div>
      <ShopCard icon={cur.icon} title={`Bar: ${cur.name}`} desc={`Every party ×${cur.mult}.`}>
        {bar ? (
          bar.tier > tierOf(s) ? (
            <div class="muted small">🔒 {BAR_MENU[bar.i].icon} {BAR_MENU[bar.i].name} opens with the next villa stage.</div>
          ) : (
            <BuyButton
              s={s}
              wide
              cur="vibes"
              cost={bar.cost}
              disabled={s.currencies.vibes.lt(bar.cost)}
              onClick={() => {
                if (act((st) => buyBar(st))) barSound();
              }}
              label={`${BAR_MENU[bar.i].icon} ${BAR_MENU[bar.i].name} (×${BAR_MENU[bar.i].mult})`}
            />
          )
        ) : (
          <div class="maxed">TOP SHELF</div>
        )}
      </ShopCard>
      <UpgradeCards ids={['lights', 'sound', 'turntables', 'elite', 'playlist']} />
      {tierOf(s) < 2 && <div class="card muted small">🔒 Elite Society and the Hit Playlist arrive with the next villa stage.</div>}
    </>
  );
}

function UpgradeCards({ ids }: { ids: PartyUpgId[] }) {
  const s = useGame();
  const p = s.games.party;
  return (
    <>
      {PARTY_UPGRADES.filter((u) => ids.includes(u.id) && upgradeShown(s, u.id)).map((u) => {
        const level = p.upg[u.id];
        const cost = upgradeCost(u.id, level);
        return (
          <ShopCard key={u.id} icon={u.icon} title={`${u.name} ${level}/${u.max}`} desc={u.desc}>
            {level >= u.max ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`party-upg-${u.id}`}
                cur="vibes"
                cost={cost}
                disabled={s.currencies.vibes.lt(cost)}
                onClick={() => {
                  if (act((st) => buyUpgrade(st, u.id))) buySound();
                }}
                label="Upgrade"
              />
            )}
          </ShopCard>
        );
      })}
    </>
  );
}

function ShopCard({ icon, title, desc, children }: { icon: string; title: string; desc: string; children: ComponentChildren }) {
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{icon}</span>
        <div class="grow">
          <div class="card-title">{title}</div>
          <div class="muted small">{desc}</div>
        </div>
      </div>
      {children}
    </div>
  );
}
