import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { milestoneMult, nextMilestone } from '../../content/balance';
import { fmt, fmtDuration } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { Bar, BuyButton, GameTabs, tut } from '../../ui/common';
import { setSound, soundOn, wakeAudio } from '../../ui/juice';
import { act, gameTab, useGame } from '../../ui/store';
import { COURT_SEC, LAW_UPGRADES, OBJECTIONS, OFFICES, PAGES, RECESS_SEC, SETTLE, STAFF, TIER_NAMES, caseDef, type LawUpgId, type LawyerDef } from './config';
import {
  autoRate,
  deskFee,
  fileCase,
  fullRate,
  fullStaff,
  hireLawyer,
  hireStaff,
  hired,
  isAvailable,
  meet,
  moveOffice,
  nextLawyer,
  nextOffice,
  object,
  objectionLive,
  objMult,
  objSec,
  officeOf,
  onLaw,
  paralegalSec,
  signPage,
  staffCost,
  tierOf,
  train,
  trainCost,
  trainCount,
  units,
  upgradeCost,
  upgradeShown,
  buyUpgrade,
  winChance,
} from './logic';
import { DaniellaSvg } from './DaniellaSvg';
import { OFFICE_MULT } from '../stickers/config';
import { buySound, doorbellSound, fileSound, gavelSound, objectionSound, settleSound, signSound, winSound } from './sfx';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.fees.color;
type S = ReturnType<typeof useGame>;

export function LawView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [string, string, boolean?][] = [
    ['office', 'Office'],
    ['staff', 'Staff', upgradesReady(s, 'law')],
    ['firm', 'Firm', catalogueReady(s, 'law')],
    ['global', 'Global', globalsReady(s, 'law')],
  ];
  const open = gameTab('law', 'office');
  useEffect(
    () =>
      onLaw((e) => {
        gavelSound();
        if (e.won) winSound();
        else settleSound();
      }),
    [],
  );
  return (
    <section class="view game law" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="law">⚖️ Daniella's Law Firm</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'law'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">
          <MuteButton /> {fullStaff(s) ? `Staff on it: ${fmt(autoRate(s))} ⚖️/s` : 'Meet, sign, file, win.'}
        </span>
        <span class="small" style={{ color: COLOR }} title="Fees per second working every desk by hand">
          by hand {fmt(fullRate(s))} ⚖️/s
        </span>
      </div>
      <GameTabs s={s} game="law" tabs={tabs} />
      {open === 'office' && <OfficeTab />}
      {open === 'staff' && <StaffTab />}
      {open === 'firm' && <FirmTab />}
      {open === 'global' && <GlobalTab game="law" blurb="Global upgrades affect the whole game, not just the firm." />}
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

// ---------------------------------------------------------------- office

function OfficeTab() {
  const s = useGame();
  return (
    <>
      <Courtroom />
      <div class="row between">
        <span class="muted small">
          {hired(s).length === 1 ? 'Just Daniella' : `${hired(s).length} lawyers`} · win chance {Math.round(winChance(s) * 100)}%
        </span>
        <BuyAmtToggle />
      </div>
      {hired(s).map((l) => (
        <DeskCard key={l.id} l={l} />
      ))}
      <NextLawyer />
    </>
  );
}

function Courtroom() {
  const s = useGame();
  const o = s.games.law.objection;
  const live = objectionLive(s);
  const line = OBJECTIONS[(s.games.law.objections + OBJECTIONS.length - 1) % OBJECTIONS.length];
  return (
    <div class={'courtroom' + (live ? ' live' : '')}>
      <span class="judge-seat">👨‍⚖️</span>
      <DaniellaSvg body cls="court-daniella" />
      {live && <span class="point">🫵</span>}
      {live && (
        <div class="objection-burst" key={s.games.law.objections}>
          OBJECTION!
        </div>
      )}
      <div class="court-info">
        <b>Courtroom</b>
        <span class="small">{live ? `“${line}” Every case won, fees ×${objMult(s)}.` : `Shout it: every case won and fees ×${objMult(s)} for ${objSec(s)}s.`}</span>
      </div>
      <button
        class={'btn objection-btn' + (live ? ' on' : '')}
        disabled={!live && o.cd > 0}
        onClick={() => {
          wakeAudio();
          if (act((st) => object(st))) objectionSound();
        }}
      >
        {live ? `🔥 Sustained! ${Math.ceil(o.t)}s` : o.cd > 0 ? `🤐 ${fmtDuration(o.cd)}` : '✋ OBJECTION!'}
      </button>
    </div>
  );
}

const CLIENTS = ['🧔', '👵', '🧑‍🍳', '👨‍💼', '👩‍🎤', '🕵️', '🧛', '🤠', '👸', '🦸'];

function DeskCard({ l }: { l: LawyerDef }) {
  const s = useGame();
  const d = s.games.law.desks[l.id];
  const n = trainCount(s, l.id);
  const cost = trainCost(s, l.id, n);
  const next = nextMilestone(d.level);
  return (
    <div class={'card desk phase-' + d.phase}>
      <div class="card-head">
        <span class="big-icon">{l.icon}</span>
        <div class="grow">
          <div class="card-title">
            {l.name} <span class="count">Lv {d.level}</span>
            {milestoneMult(d.level) > 1 && <span class="chip">×{milestoneMult(d.level)}</span>}
          </div>
          <div class="muted small">
            {fmt(deskFee(s, l.id))} ⚖️ a case{next ? ` · ×2 at Lv ${next}` : ''}
          </div>
        </div>
      </div>
      <div class={'desk-stage' + tut(s, `law-desk-${l.id}`)}>
        <DeskStage id={l.id} />
      </div>
      <BuyButton
        s={s}
        wide
        cur="fees"
        cost={cost}
        disabled={s.currencies.fees.lt(cost)}
        onClick={() => {
          if (act((st) => train(st, l.id, n))) buySound();
        }}
        label={`Train +${n}`}
      />
    </div>
  );
}

function DeskStage({ id }: { id: string }) {
  const s = useGame();
  const f = s.games.law;
  const d = f.desks[id];
  const go = (fn: (st: S, id: string) => boolean, sound: () => void) => () => {
    wakeAudio();
    if (act((st) => fn(st, id))) sound();
  };
  if (d.phase === 'door') {
    const who = CLIENTS[(f.cases + id.length) % CLIENTS.length];
    return (
      <button class="btn primary wide step-meet" onClick={go(meet, doorbellSound)}>
        <span class="client">🚪{who}</span> Meet the client
      </button>
    );
  }
  const c = caseDef(d.case);
  if (d.phase === 'papers') {
    const signed = Math.floor(d.signed + 1e-9);
    const done = signed >= PAGES;
    return (
      <div class="papers">
        <div class="case-line small">
          {c.icon} <b>{c.name}</b> <span class="muted">· fee ×{c.mult}</span>
        </div>
        <div class="pages">
          {Array.from({ length: PAGES }, (_, i) => (
            <span key={i} class={'page' + (i < signed ? ' signed' : '')}>
              {i < signed && (
                <svg viewBox="0 0 30 12" class="scribble">
                  <path d={i % 2 ? 'M2,8 C6,2 8,11 12,6 S18,2 20,7 S26,9 28,4' : 'M2,6 C5,10 8,1 12,7 C15,11 18,3 22,6 L28,7'} />
                </svg>
              )}
            </span>
          ))}
        </div>
        {done ? (
          f.staff.runner ? (
            <div class="small muted auto-line">🏃 Running it to court…</div>
          ) : (
            <button class="btn primary wide" onClick={go(fileCase, fileSound)}>
              📨 File at court
            </button>
          )
        ) : f.staff.paralegal ? (
          <div class="small muted auto-line">
            📎 The paralegal is signing… ({paralegalSec(s).toFixed(0)}s a case)
          </div>
        ) : (
          <button class="btn wide sign-btn" onClick={go(signPage, signSound)}>
            ✍️ Sign page {signed + 1} of {PAGES}
          </button>
        )}
      </div>
    );
  }
  if (d.phase === 'court') {
    return (
      <div class={'hearing' + (objectionLive(s) ? ' heated' : '')}>
        <div class="hearing-scene">
          <span>{c.icon}</span>
          <span class="judge">👨‍⚖️</span>
          <span class="gavel">🔨</span>
        </div>
        <div class="small">
          In court: <b>{c.name}</b> · {objectionLive(s) ? 'objection sustained!' : `${Math.round(winChance(s) * 100)}% to win`} · {Math.ceil(COURT_SEC - d.t)}s
        </div>
        <Bar pct={d.t / COURT_SEC} color={COLOR} />
      </div>
    );
  }
  const earned = deskFee(s, id).mul(c.mult * (d.won ? 1 : SETTLE));
  return (
    <div class={'verdict ' + (d.won ? 'won' : 'settled')}>
      <div class="verdict-big">{d.won ? '🏆 WON!' : '🤝 Settled'}</div>
      <div class="small">
        {c.name} · about +{fmt(earned)} ⚖️ · next client in {Math.ceil(RECESS_SEC - d.t)}s
      </div>
    </div>
  );
}

function NextLawyer() {
  const s = useGame();
  const next = nextLawyer(s);
  if (!next) return <div class="card muted small">🏆 Every great lawyer in the world works for Daniella now.</div>;
  const { l, cost } = next;
  if (!isAvailable(s, l)) {
    return (
      <div class="card muted small">
        🔒 {l.icon} {l.name}
        {tierOf(s) < l.tier ? ' joins with the next villa stage.' : ` at ${fmt(units(l.unlock))} ⚖️ earned in total.`}
      </div>
    );
  }
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{l.icon}</span>
        <div class="grow">
          <div class="card-title">{l.name}</div>
          <div class="muted small">
            {l.flavor} Their own desk, ×{fmt(l.fee / 10)} Daniella's fee.
          </div>
        </div>
      </div>
      <BuyButton
        s={s}
        wide
        cur="fees"
        cost={cost}
        disabled={s.currencies.fees.lt(cost)}
        onClick={() => {
          if (act((st) => hireLawyer(st))) buySound();
        }}
        label={`Hire the ${l.name}`}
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
          class={'seg-btn' + (s.games.law.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.law.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- staff

function StaffTab() {
  const s = useGame();
  const f = s.games.law;
  return (
    <>
      <div class="muted small pad">Each hire takes one step off your hands, at every desk. With the whole staff, the firm keeps winning while you're away.</div>
      {STAFF.map((x) => {
        const cost = staffCost(x.id);
        return (
          <ShopCard key={x.id} icon={x.icon} title={x.name} desc={`${x.desc} (Takes over: ${x.step}.)`}>
            {f.staff[x.id] ? (
              <div class="maxed">HIRED</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`law-staff-${x.id}`}
                cur="fees"
                cost={cost}
                disabled={s.currencies.fees.lt(cost)}
                onClick={() => {
                  if (act((st) => hireStaff(st, x.id))) buySound();
                }}
                label="Hire"
              />
            )}
          </ShopCard>
        );
      })}
      <UpgradeCards ids={['library']} />
    </>
  );
}

// ---------------------------------------------------------------- firm

function FirmTab() {
  const s = useGame();
  const f = s.games.law;
  const off = nextOffice(s);
  const cur = officeOf(s);
  return (
    <>
      <div class="card">
        <div class="card-head">
          <DaniellaSvg cls="big-face" />
          <div class="grow">
            <div class="card-title">Daniella</div>
            <div class="muted small">
              Founder and managing partner. {f.cases} cases, {f.won} won, {f.objections} objections (all sustained).
            </div>
            {s.unlocked.includes('stickers') && s.games.stickers.office > 0 && <div class="small" style={{ color: '#4ade80', marginTop: 4 }}>📎 Retained by Tal: legal fees ×{fmt(OFFICE_MULT ** s.games.stickers.office)}</div>}
          </div>
        </div>
      </div>
      <ShopCard icon={cur.icon} title={`Office: ${cur.name}`} desc={`Every fee ×${cur.mult}.`}>
        {off ? (
          off.tier > tierOf(s) ? (
            <div class="muted small">
              🔒 {OFFICES[off.i].icon} {OFFICES[off.i].name} opens with the next villa stage.
            </div>
          ) : (
            <BuyButton
              s={s}
              wide
              cur="fees"
              cost={off.cost}
              disabled={s.currencies.fees.lt(off.cost)}
              onClick={() => {
                if (act((st) => moveOffice(st))) buySound();
              }}
              label={`Move to the ${OFFICES[off.i].name} ${OFFICES[off.i].icon} (×${OFFICES[off.i].mult})`}
            />
          )
        ) : (
          <div class="maxed">TOP FLOOR</div>
        )}
      </ShopCard>
      <UpgradeCards ids={['coffee', 'suits', 'witnesses', 'pointing', 'corner', 'evidence']} />
      {tierOf(s) < 2 && <div class="card muted small">🔒 Corner Offices and Surprise Evidence arrive with the next villa stage.</div>}
    </>
  );
}

function UpgradeCards({ ids }: { ids: LawUpgId[] }) {
  const s = useGame();
  const f = s.games.law;
  return (
    <>
      {LAW_UPGRADES.filter((u) => ids.includes(u.id) && upgradeShown(s, u.id)).map((u) => {
        const level = f.upg[u.id];
        const cost = upgradeCost(u.id, level);
        return (
          <ShopCard key={u.id} icon={u.icon} title={`${u.name} ${level}/${u.max}`} desc={u.desc}>
            {level >= u.max ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`law-upg-${u.id}`}
                cur="fees"
                cost={cost}
                disabled={s.currencies.fees.lt(cost)}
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
