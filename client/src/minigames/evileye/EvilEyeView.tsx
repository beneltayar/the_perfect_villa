import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { milestoneMult, nextMilestone } from '../../content/balance';
import { D } from '../../engine/decimal';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { BoostCard } from '../../ui/BoostCard';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { Bar, BuyButton, GameTabs, tut } from '../../ui/common';
import { setSound, soundOn, wakeAudio } from '../../ui/juice';
import { act, gameTab, useGame } from '../../ui/store';
import {
  BUCKET_SIZE,
  COMPLAINTS,
  DYBBUK_LINES,
  EYE_UPGRADES,
  GRADE_NAME,
  GRADE_WORTH,
  HEAVY_MULT,
  HELPERS,
  INIT_NEED,
  INIT_SEC,
  PAGE_AT,
  PAGE_BONUS,
  PINCHES,
  READERS,
  SALTS,
  SERVICES,
  SHAPES,
  STREAK_EVERY,
  TIER_NAMES,
  shapeDef,
  type EyeUpgId,
  type Grade,
  type ServiceDef,
} from './config';
import {
  autoRate,
  bought,
  buySalt,
  buyService,
  buyUpgrade,
  drawCircle,
  fullTable,
  handRate,
  heatSec,
  helperCost,
  hireHelper,
  hireReader,
  hiredReaders,
  isAvailable,
  nextSalt,
  nextService,
  notebookMult,
  notebookPages,
  onEye,
  open,
  panService,
  pinch,
  pop,
  popSec,
  popsFor,
  pour,
  pourBucket,
  readShape,
  readerCost,
  readerFlow,
  readerGrade,
  readerShown,
  saltOf,
  serviceValue,
  setService,
  startTrial,
  tapFake,
  tierOf,
  units,
  upgradeCost,
  upgradeShown,
  weddingSeason,
  wordCost,
  wordCount,
  wordOfMouth,
} from './logic';
import { YannaSvg } from './YannaSvg';
import * as sfx from './sfx';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.blessings.color;
type S = ReturnType<typeof useGame>;

export function EvilEyeView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [string, string, boolean?][] = [
    ['stove', 'Stove'],
    ['table', 'Table', upgradesReady(s, 'evileye')],
    ['pantry', 'Pantry', catalogueReady(s, 'evileye')],
    ['notebook', 'Notebook'],
    ['global', 'Global', globalsReady(s, 'evileye')],
  ];
  const tab = gameTab('evileye', 'stove');
  useEffect(
    () =>
      onEye((e) => {
        if (e.kind === 'pop') sfx.catchSound(e.caught);
        else if (e.kind === 'fooled') sfx.fooledSound();
        else if (e.kind === 'read') sfx.readSound(e.grade);
        else if (e.kind === 'poured') {
          sfx.pourSound();
          if (e.tfu) sfx.tfuSound();
        } else if (e.kind === 'blessed') sfx.blessedSound();
        else if (e.kind === 'bucket') sfx.pourSound();
      }),
    [],
  );
  return (
    <section class="view game evileye" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="evileye">🧿 Yanna's Evil Eye Removal</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'evileye'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">
          <MuteButton /> {fullTable(s) ? `The table reads by itself: ${fmt(autoRate(s))} 🧿/s` : 'Salt, pops, read, sweep.'}
        </span>
        <span class="small" style={{ color: COLOR }} title="Blessings per second reading the stove's service by hand, mostly Clear">
          by hand ~{fmt(handRate(s))} 🧿/s
        </span>
      </div>
      <GameTabs s={s} game="evileye" tabs={tabs} />
      {tab === 'stove' && <StoveTab />}
      {tab === 'table' && <TableTab />}
      {tab === 'pantry' && <PantryTab />}
      {tab === 'notebook' && <NotebookTab />}
      {tab === 'global' && <GlobalTab game="evileye" blurb="Global upgrades affect the whole game, not just Yanna's kitchen." />}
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

/** Calls fn every animation frame while mounted. */
function useFrame(fn: (now: number) => void): void {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    let id = 0;
    const loop = (now: number) => {
      ref.current(now);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

const handReadings = (s: S) => s.games.evileye.readings.clear + s.games.evileye.readings.cloudy + s.games.evileye.readings.burnt;

// ---------------------------------------------------------------- stove

function StoveTab() {
  const s = useGame();
  const p = s.games.evileye;
  const untried = bought(s).filter((r) => !p.services[r.id].blessed);
  return (
    <>
      <YannaCard />
      <Stove />
      <WeddingCard />
      <TableStrip />
      {untried.map((r) => (
        <TrialCard key={r.id} r={r} />
      ))}
      <div class="row between">
        <span class="muted small">
          {open(s).length === 1 ? 'One service' : `${open(s).length} services`} · {saltOf(s).icon} {saltOf(s).name}
        </span>
        <BuyAmtToggle />
      </div>
      {[...open(s)].reverse().map((r) => (
        <ServiceCard key={r.id} r={r} />
      ))}
      <NextService />
    </>
  );
}

const YANNA_SAYS = [
  'Three pinches. Not two, not four. Three.',
  'The salt never lies. Clients lie. Salt, never.',
  'Black spots? Someone really looked at you.',
  'Pour it in the toilet and flush three times. Trust me.',
  'Spit three times. Tfu tfu tfu.',
  'Supermarket salt is fine. Blessed salt is better.',
];

function yannaSays(s: S): string {
  const p = s.games.evileye;
  if (p.init) return `My teacher is watching. ${INIT_NEED} Clear ${panService(s).name} readings, no pressure!`;
  if (p.pan.heavy && p.pan.step !== 'salt') return 'Oof. A Heavy Eye. Catch every grain!';
  if (panService(s).fakes && p.pan.step === 'heat') return `The dybbuk: “${DYBBUK_LINES[Math.floor(Date.now() / 2500) % DYBBUK_LINES.length]}”`;
  if (p.streak >= 3) return `${p.streak} Clear in a row! Tfu tfu, keep going…`;
  return YANNA_SAYS[Math.floor(Date.now() / 9000) % YANNA_SAYS.length];
}

function YannaCard() {
  const s = useGame();
  return (
    <div class="card yanna-card">
      <YannaSvg body cls="yanna-big" />
      <div class="yanna-bubble">
        <b>Yanna</b>
        <span>{yannaSays(s)}</span>
      </div>
    </div>
  );
}

interface Flash {
  grade: Grade;
  shape: string;
  pay: string | null;
  tfu: boolean;
  page: string | null;
  n: number;
}

const GRADE_LINE: Record<Grade, string> = {
  clear: '✨ Clear! The eye is gone.',
  cloudy: '🌫️ Cloudy. Mostly gone.',
  burnt: '🔥 Burnt. She’ll be back next week.',
};

/** Steps of a reading, for the dots under the burner. */
function steps(circle: boolean): [string, string][] {
  return [['salt', 'Salt'], ...(circle ? [['circle', 'Circle'] as [string, string]] : []), ['heat', 'Pops'], ['read', 'Read'], ['pour', 'Sweep']];
}

/** Yanna's stove: the heart of the game. */
function Stove() {
  const s = useGame();
  const p = s.games.evileye;
  const pan = p.pan;
  const svc = panService(s);
  const [flash, setFlash] = useState<Flash | null>(null);
  // Remember the shape being read, for the flash once it's poured (the burner is swept on pour).
  const lastShape = useRef(pan.shape);
  if (pan.step === 'read' || pan.step === 'pour') lastShape.current = pan.shape;
  useEffect(() => {
    let n = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = onEye((e) => {
      if (e.kind !== 'poured') return;
      setFlash({ grade: e.grade, shape: lastShape.current, pay: e.pay.gt(0) ? e.pay.toString() : null, tfu: e.tfu, page: e.page, n: ++n });
      clearTimeout(timer);
      timer = setTimeout(() => setFlash(null), e.tfu || e.page ? 2600 : 1800);
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);
  let stage: ComponentChildren;
  if (pan.step === 'salt') {
    stage = (
      <button
        class={'btn primary wide big-step' + tut(s, 'evileye-pan')}
        onClick={() => {
          wakeAudio();
          if (act((st) => pinch(st))) sfx.pinchSound();
        }}
      >
        🧂 Pinch of salt ({pan.pinches}/{PINCHES})
      </button>
    );
  } else if (pan.step === 'circle') {
    stage = <CircleMeter key={'circle' + handReadings(s)} />;
  } else if (pan.step === 'heat') {
    stage = (
      <div class="small muted heat-hint">
        🔥 Tap every grain as it pops off the burner{svc.fakes ? '. Leave the dybbuk’s red ones alone!' : '.'} {pan.caught}/{popsFor(pan)} caught
      </div>
    );
  } else if (pan.step === 'read') {
    stage = (
      <div class="cards-row">
        {pan.choices.map((id) => (
          <button
            key={id}
            class="btn read-card"
            onClick={() => {
              wakeAudio();
              act((st) => readShape(st, id));
            }}
          >
            {shapeDef(id).name}
          </button>
        ))}
      </div>
    );
  } else {
    const g = pan.grade ?? 'burnt';
    stage = (
      <>
        <div class={'reading-line grade-' + g}>
          <b>{pan.right ? `${shapeDef(pan.shape).name}: “${shapeDef(pan.shape).reading}”` : `Wrong! It was ${shapeDef(pan.shape).name.toLowerCase()}.`}</b>
          <span class="small">
            {GRADE_NAME[g]} reading{pan.heavy && !p.init ? ` · Heavy Eye ×${HEAVY_MULT}` : ''}
          </span>
        </div>
        <button
          class="btn primary wide"
          onClick={() => {
            wakeAudio();
            act((st) => pour(st));
          }}
        >
          🧹 Sweep it off and flush (three times)
        </button>
      </>
    );
  }
  const at = steps(svc.circle).findIndex(([id]) => id === pan.step);
  return (
    <div class={'card stove-card' + (p.init ? ' trial' : '') + (pan.heavy ? ' heavy' : '')}>
      <div class="board-head small">
        {p.init ? (
          <>
            👵 Trial: <b>{svc.name}</b>: {p.init.clear}/{INIT_NEED} Clear · {Math.ceil(INIT_SEC - p.init.t)}s
          </>
        ) : (
          <>
            {svc.icon} On the stove: <b>{svc.name}</b>
            {p.streak > 0 && <span class="chip streak-chip">🔥 {p.streak} Clear in a row</span>}
          </>
        )}
        {pan.heavy && <span class="chip heavy-chip">😵 Heavy Eye ×{HEAVY_MULT}</span>}
      </div>
      <Client />
      <div class="pan-wrap">
        <PanArt />
        {pan.step === 'heat' && <Pops key={'heat' + handReadings(s) + (p.init ? 'i' : '')} />}
        {flash && (
          <div class={'read-flash grade-' + flash.grade} key={flash.n}>
            <b>{GRADE_LINE[flash.grade]}</b>
            {flash.pay && <span class="small">+{fmt(D(flash.pay))} 🧿</span>}
            {flash.tfu && <span class="tfu">“Tfu tfu tfu!” This one pays ×1.5</span>}
            {flash.page && <span class="small">📓 A page in Yanna's Notebook: {shapeDef(flash.page).name.toLowerCase()}!</span>}
          </div>
        )}
      </div>
      <div class="board-steps">
        {steps(svc.circle).map(([id, name], i) => (
          <span key={id} class={'step-dot' + (i < at ? ' done' : i === at ? ' now' : '')}>
            {name}
          </span>
        ))}
      </div>
      <div class="board-stage">{stage}</div>
    </div>
  );
}

/** The client at the table, and what's wrong with them. */
function Client() {
  const s = useGame();
  const p = s.games.evileye;
  const svc = panService(s);
  const n = handReadings(s);
  const line = svc.id === 'eye' ? COMPLAINTS[n % COMPLAINTS.length] : svc.flavor;
  return (
    <div class="client-row small">
      <span class="client-face">{p.pan.heavy ? '😵' : svc.client}</span>
      <span class="client-says">“{line}”</span>
    </div>
  );
}

/** Fixed spots for the salt grains on the burner cap (pseudo-random, the same every time). */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAINS: [number, number][] = Array.from({ length: 36 }, (_, i) => {
  const a = hash(i) * Math.PI * 2;
  const r = 46 * Math.sqrt(hash(i + 100));
  return [Math.cos(a) * r, Math.sin(a) * r];
});
/** The burner seen from above: a ring of flames around the black cap the salt sits on, and the grate's four arms. */
const FLAMES = Array.from({ length: 28 }, (_, i) => (i * 360) / 28);
const ARMS = [45, 135, 225, 315];

/** The burner, the salt on it, and once it's burnt, the shape. */
function PanArt() {
  const s = useGame();
  const p = s.games.evileye;
  const pan = p.pan;
  const svc = panService(s);
  const grains = pan.step === 'salt' ? pan.pinches * 12 : GRAINS.length;
  const hot = pan.step === 'heat';
  const burnt = pan.step === 'read' || pan.step === 'pour';
  return (
    <>
      <svg class={'pan-svg' + (hot ? ' hot' : '')} viewBox="-100 -100 200 200" aria-hidden="true">
        <circle r="98" class="stove-top" />
        <circle r="74" class="burner" />
        {FLAMES.map((deg, i) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path class={'flame' + (hot ? ' on' : '')} style={{ animationDelay: `${-(i % 5) * 0.07}s` }} d="M-6,-62 C-6,-72 -2,-82 0,-90 C2,-82 6,-72 6,-62 Z" />
          </g>
        ))}
        {ARMS.map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <rect x="-4" y="-99" width="8" height="40" rx="2" class="grate" />
          </g>
        ))}
        {svc.circle && pan.step !== 'salt' && <circle r="94" class={'salt-circle' + (pan.closed || pan.step === 'circle' ? '' : ' gap')} />}
        <circle r="58" class="cap-edge" />
        <circle r="53" class="cap" />
        <circle r="44" class="cap-ring" />
        {burnt && <path class="salt-crust" d="M0,-42 C18,-44 36,-30 40,-12 C45,8 38,30 20,38 C2,46 -22,44 -34,30 C-46,16 -44,-8 -34,-24 C-26,-36 -12,-41 0,-42 Z" />}
        {burnt &&
          GRAINS.slice(0, Math.max(0, pan.pops - pan.caught + pan.fooled)).map(([x, y], i) => <circle key={'spot' + i} cx={-x * 0.7} cy={y * 0.7} r="3.6" class="spot" />)}
        {!burnt &&
          GRAINS.slice(0, grains).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" class={'grain' + (hot ? ' hot' : '')} style={{ animationDelay: `${-(i % 7) * 0.09}s` }} />)}
      </svg>
      {burnt && (
        <div class="burnt-shape" aria-label={`The salt burnt into a shape`}>
          <span>{shapeDef(pan.shape).icon}</span>
        </div>
      )}
    </>
  );
}

interface PopDot {
  at: number;
  x: number;
  y: number;
  fake: boolean;
  state: 'wait' | 'live' | 'caught' | 'missed' | 'gone';
}

/** The pops: grains jump off the hot burner, one by one. Tap each before it lands. */
function Pops() {
  const s = useGame();
  const pan = s.games.evileye.pan;
  const svc = panService(s);
  const [, setV] = useState(0);
  const life = popSec(s) * 1000;
  const dots = useRef<PopDot[] | null>(null);
  if (!dots.current) {
    const t0 = performance.now() + 450;
    const n = popsFor(pan);
    const span = heatSec(s) * 1000;
    const out: PopDot[] = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.25 + Math.random() * 0.6;
      out.push({ at: t0 + (i / n) * span + Math.random() * 180, x: 50 + Math.cos(a) * r * 22, y: 50 + Math.sin(a) * r * 22, fake: false, state: 'wait' });
    }
    if (svc.fakes)
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * Math.PI * 2;
        out.push({ at: t0 + Math.random() * span, x: 50 + Math.cos(a) * 16, y: 50 + Math.sin(a) * 16, fake: true, state: 'wait' });
      }
    dots.current = out;
  }
  useFrame((now) => {
    let changed = false;
    for (const d of dots.current!) {
      if (d.state === 'wait' && now >= d.at) {
        d.state = 'live';
        sfx.crackleSound();
        changed = true;
      } else if (d.state === 'live' && now >= d.at + life) {
        d.state = d.fake ? 'gone' : 'missed';
        if (!d.fake) act((st) => pop(st, false));
        changed = true;
      }
    }
    if (changed) setV((v) => v + 1);
  });
  return (
    <div class="pops-layer">
      {dots.current.map((d, i) =>
        d.state === 'live' ? (
          <button
            key={i}
            class={'pop-grain' + (d.fake ? ' fake' : '')}
            style={{ left: `${d.x}%`, top: `${d.y}%`, animationDuration: `${life}ms` }}
            aria-label={d.fake ? 'A red grain (fake)' : 'A popping grain'}
            onPointerDown={(e) => {
              e.preventDefault();
              wakeAudio();
              if (d.fake) {
                d.state = 'gone';
                act((st) => tapFake(st));
              } else {
                d.state = 'caught';
                act((st) => pop(st, true));
              }
              setV((v) => v + 1);
            }}
          >
            {d.fake ? '✸' : '✦'}
          </button>
        ) : d.state === 'missed' ? (
          <span key={i} class="black-spot" style={{ left: `${d.x}%`, top: `${d.y}%` }} />
        ) : d.state === 'caught' ? (
          <span key={i} class="caught-spark" style={{ left: `${d.x}%`, top: `${d.y}%` }}>
            ✨
          </span>
        ) : null,
      )}
    </div>
  );
}

/** Hold to pour a ring of salt around the burner; let go just before it closes on itself. */
function CircleMeter() {
  const RATE = 0.62;
  const BAND = 0.86;
  const ring = useRef<SVGCircleElement>(null);
  const start = useRef<number | null>(null);
  const done = useRef(false);
  const amount = (now: number) => (start.current === null ? 0 : ((now - start.current) / 1000) * RATE);
  const release = (now: number) => {
    if (start.current === null || done.current) return;
    const a = amount(now);
    done.current = true;
    start.current = null;
    const closed = a >= BAND && a < 1;
    if (act((st) => drawCircle(st, closed))) sfx.circleSound(closed);
  };
  const C = 2 * Math.PI * 30;
  useFrame((now) => {
    const a = amount(now);
    if (ring.current) ring.current.setAttribute('stroke-dasharray', `${Math.min(1, a) * C} ${C}`);
    if (a >= 1) release(now);
  });
  return (
    <div class="circle-meter">
      <svg viewBox="-40 -40 80 80" class="circle-svg" aria-hidden="true">
        <circle r="30" class="circle-track" />
        <circle r="30" class="circle-band" stroke-dasharray={`${(1 - BAND) * C} ${C}`} stroke-dashoffset={`${-BAND * C}`} />
        <circle r="30" ref={ring} class="circle-fill" stroke-dasharray={`0 ${C}`} />
      </svg>
      <button
        class="btn primary wide hold-btn"
        onPointerDown={(e) => {
          e.preventDefault();
          wakeAudio();
          if (!done.current) start.current = performance.now();
        }}
        onPointerUp={() => release(performance.now())}
        onPointerLeave={() => release(performance.now())}
        onPointerCancel={() => release(performance.now())}
      >
        ⭕ Hold to pour the salt circle, let go in the gold
      </button>
    </div>
  );
}

function WeddingCard() {
  const s = useGame();
  return (
    <BoostCard
      cls="wedding-card"
      boost={s.games.evileye.wedding}
      fire={weddingSeason}
      sound={sfx.weddingSound}
      name="Wedding Season"
      art={<span class="wedding-art">💍</span>}
      idle="The bride got the eye, and the whole wedding hall lines up outside: for 30s every reading pays ×2 and the table reads twice as fast."
      live="The whole hall is in the queue! Readings pay ×2, the table reads double time."
      button="💍 Wedding Season"
      liveButton="💍"
      burst="MAZAL TOV!"
    />
  );
}

/** The readers at the table, and their bucket. */
function TableStrip() {
  const s = useGame();
  const p = s.games.evileye;
  const g = hiredReaders(s);
  if (!g.length) return null;
  const who = g[Math.floor(Date.now() / 9000) % g.length];
  return (
    <div class="card table-strip">
      <div class="row between">
        <span class="reader-faces">
          {g.map((x) => (
            <span key={x.id} class="reader-face" title={`${x.name}: ${GRADE_NAME[readerGrade(s, x.id)]} every ${x.every}s`}>
              {x.icon}
            </span>
          ))}
        </span>
        <span class="tiny muted">
          <b>{who.name}:</b> “{who.says}”
        </span>
      </div>
      {p.helpers.kid ? (
        <div class="small muted">🧒 The kid pours the bucket away as it fills.</div>
      ) : (
        <>
          <div class="small">
            🪣 The readers' bucket: {Math.floor(p.bucket)}/{BUCKET_SIZE} readings · {fmt(D(p.bucketPay))} 🧿{p.bucket >= BUCKET_SIZE - 1e-9 ? ' · full, they’re waiting!' : ''}
          </div>
          <Bar pct={p.bucket / BUCKET_SIZE} color={COLOR} pulse={p.bucket >= BUCKET_SIZE - 1e-9} />
          <button
            class="btn wide"
            disabled={p.bucket < 1}
            onClick={() => {
              wakeAudio();
              act((st) => pourBucket(st));
            }}
          >
            🚽 Pour the bucket away
          </button>
        </>
      )}
    </div>
  );
}

function TrialCard({ r }: { r: ServiceDef }) {
  const s = useGame();
  const p = s.games.evileye;
  const here = p.init?.id === r.id;
  return (
    <div class="card trial-card">
      <div class="card-head">
        <span class="big-icon">{r.icon}</span>
        <div class="grow">
          <div class="card-title">Learn {r.name}</div>
          <div class="muted small">
            Yanna's teacher won't let her take clients for it yet. Read {INIT_NEED} Clear ones in {INIT_SEC}s while she watches.
            {r.circle ? ' Close the salt circle first.' : ''}
            {r.fakes ? ' Leave the red grains alone.' : ''}
          </div>
        </div>
      </div>
      <button
        class={'btn wide' + (here ? '' : ' primary')}
        disabled={!!p.init}
        onClick={() => {
          wakeAudio();
          if (act((st) => startTrial(st, r.id))) sfx.pinchSound();
        }}
      >
        {here ? `👵 On trial… ${p.init!.clear}/${INIT_NEED}` : p.init ? '⏳ She is watching another one' : '👵 Start the trial'}
      </button>
    </div>
  );
}

function ServiceCard({ r }: { r: ServiceDef }) {
  const s = useGame();
  const p = s.games.evileye;
  const svc = p.services[r.id];
  const n = wordCount(s, r.id);
  const cost = wordCost(s, r.id, n);
  const next = nextMilestone(svc.level);
  const onStove = p.service === r.id && !p.init;
  const flow = readerFlow(s, r.id);
  return (
    <div class={'card service-card' + (onStove ? ' on-stove' : '')}>
      <div class="card-head">
        <span class="big-icon">{r.icon}</span>
        <div class="grow">
          <div class="card-title">
            {r.name} <span class="count">Lv {svc.level}</span>
            {milestoneMult(svc.level) > 1 && <span class="chip">×{milestoneMult(svc.level)}</span>}
          </div>
          <div class="muted small">
            {fmt(serviceValue(s, r.id).mul(GRADE_WORTH.clear))} 🧿 a Clear reading{next ? ` · ×2 at Lv ${next}` : ''}
            {flow.n > 0 ? ` · the table: one every ${Math.round(10 / flow.n) / 10}s` : ''}
          </div>
        </div>
        {onStove ? (
          <span class="chip stove-chip">🔥 On the stove</span>
        ) : (
          <button class="btn small-btn" disabled={!!p.init} onClick={() => act((st) => setService(st, r.id))}>
            🧂 Read this
          </button>
        )}
      </div>
      <BuyButton
        s={s}
        wide
        cur="blessings"
        cost={cost}
        disabled={s.currencies.blessings.lt(cost)}
        onClick={() => {
          if (act((st) => wordOfMouth(st, r.id, n))) sfx.buySound();
        }}
        label={`Word of Mouth +${n}`}
      />
    </div>
  );
}

function NextService() {
  const s = useGame();
  const next = nextService(s);
  if (!next) return <div class="card muted small">🏆 Yanna does it all, from the evil eye to the Great Exorcism.</div>;
  const { r, cost } = next;
  if (!isAvailable(s, r)) {
    return (
      <div class="card muted small">
        🔒 {r.icon} {r.name}
        {tierOf(s) < r.tier ? ' arrives with the next villa stage.' : ` at ${fmt(units(r.unlock))} 🧿 earned in total.`}
      </div>
    );
  }
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{r.icon}</span>
        <div class="grow">
          <div class="card-title">{r.name}</div>
          <div class="muted small">
            {r.flavor} Worth ×{fmt(r.value)} the evil eye.
            {r.circle ? ' Pour a salt circle around the burner before lighting it.' : ''}
            {r.fakes ? ' Watch out for fake red grains.' : ''}
          </div>
        </div>
      </div>
      <BuyButton
        s={s}
        wide
        cur="blessings"
        cost={cost}
        disabled={s.currencies.blessings.lt(cost)}
        onClick={() => {
          if (act((st) => buyService(st))) sfx.buySound();
        }}
        label={`Learn ${r.name} (then a trial)`}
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
          class={'seg-btn' + (s.games.evileye.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.evileye.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- table (readers and helpers)

function TableTab() {
  const s = useGame();
  const p = s.games.evileye;
  return (
    <>
      <div class="muted small pad">
        Readers sit at Yanna's kitchen table and read every service on their own, at their own pace and grade. Their salt goes in a bucket that someone has to pour away. With a
        reader and the Neighbour's Kid on the bucket, the table keeps going while you're away. Your own burner is always yours, and your Clear readings still beat theirs.
      </div>
      {READERS.map((g) => {
        if (!readerShown(s, g.id)) return <div key={g.id} class="card muted small">🔒 Someone from Tzfat arrives with the next villa stage.</div>;
        const cost = readerCost(g.id);
        return (
          <ShopCard key={g.id} icon={g.icon} title={g.name} desc={`${g.desc} “${g.says}”`}>
            {p.readers[g.id] ? (
              <div class="maxed">AT THE TABLE</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`evileye-reader-${g.id}`}
                cur="blessings"
                cost={cost}
                disabled={s.currencies.blessings.lt(cost)}
                onClick={() => {
                  if (act((st) => hireReader(st, g.id))) sfx.buySound();
                }}
                label="Invite them"
              />
            )}
          </ShopCard>
        );
      })}
      {HELPERS.map((h) => {
        const cost = helperCost(h.id);
        return (
          <ShopCard key={h.id} icon={h.icon} title={h.name} desc={`${h.desc} (Takes over: ${h.step}.)`}>
            {p.helpers[h.id] ? (
              <div class="maxed">ON IT</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`evileye-helper-${h.id}`}
                cur="blessings"
                cost={cost}
                disabled={s.currencies.blessings.lt(cost)}
                onClick={() => {
                  if (act((st) => hireHelper(st, h.id))) sfx.buySound();
                }}
                label="Hire"
              />
            )}
          </ShopCard>
        );
      })}
      <UpgradeCards ids={['coffee']} />
    </>
  );
}

// ---------------------------------------------------------------- pantry

function PantryTab() {
  const s = useGame();
  const p = s.games.evileye;
  const c = nextSalt(s);
  const cur = saltOf(s);
  return (
    <>
      <div class="card">
        <div class="card-head">
          <YannaSvg cls="big-face" />
          <div class="grow">
            <div class="card-title">Yanna</div>
            <div class="muted small">
              Reads the salt like other people read the news. {handReadings(s)} readings by hand ({p.readings.clear} Clear).
            </div>
          </div>
        </div>
      </div>
      <ShopCard icon={cur.icon} title={`On the burner: ${cur.name}`} desc={`Every reading ×${cur.mult}.`}>
        {c ? (
          c.tier > tierOf(s) ? (
            <div class="muted small">
              🔒 {SALTS[c.i].icon} {SALTS[c.i].name} arrives with the next villa stage.
            </div>
          ) : (
            <BuyButton
              s={s}
              wide
              cur="blessings"
              cost={c.cost}
              disabled={s.currencies.blessings.lt(c.cost)}
              onClick={() => {
                if (act((st) => buySalt(st))) sfx.buySound();
              }}
              label={`Switch to ${SALTS[c.i].name} ${SALTS[c.i].icon} (×${SALTS[c.i].mult})`}
            />
          )
        ) : (
          <div class="maxed">THE HOLIEST SALT THERE IS</div>
        )}
      </ShopCard>
      <UpgradeCards ids={['nazar', 'hamsa', 'rue', 'string', 'burner', 'pan', 'candles']} />
      {tierOf(s) < 2 && <div class="card muted small">🔒 Savta's Old Stove and the Seven Candles arrive with the next villa stage.</div>}
    </>
  );
}

function UpgradeCards({ ids }: { ids: EyeUpgId[] }) {
  const s = useGame();
  const p = s.games.evileye;
  return (
    <>
      {EYE_UPGRADES.filter((u) => ids.includes(u.id) && upgradeShown(s, u.id)).map((u) => {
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
                tutId={`evileye-upg-${u.id}`}
                cur="blessings"
                cost={cost}
                disabled={s.currencies.blessings.lt(cost)}
                onClick={() => {
                  if (act((st) => buyUpgrade(st, u.id))) sfx.buySound();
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

// ---------------------------------------------------------------- notebook

function NotebookTab() {
  const s = useGame();
  const p = s.games.evileye;
  return (
    <>
      <div class="muted small pad">
        Yanna's Notebook. Read a shape Clear {PAGE_AT} times by hand and it gets a page. Every page, and every reader's tricks, adds +{Math.round(PAGE_BONUS * 100)}% to every
        reading. {notebookPages(s)} pages, {hiredReaders(s).length} readers: readings ×{notebookMult(s).toFixed(2)}. Every {STREAK_EVERY} Clear in a row: “Tfu tfu tfu!” and
        that one pays ×1.5.
      </div>
      <div class="guide-grid">
        {SHAPES.map((x) => {
          const n = p.shapes[x.id] ?? 0;
          const has = n >= PAGE_AT;
          return (
            <div key={x.id} class={'guide-entry' + (has ? ' seen' : '')}>
              <span class="guide-icon">{n > 0 ? x.icon : '📄'}</span>
              <div class="grow">
                <b class="small">{n > 0 ? x.name : '???'}</b>
                <div class="muted tiny">{has ? `“${x.reading}”` : `${Math.min(n, PAGE_AT)}/${PAGE_AT} read Clear.`}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div class="muted small pad">Services</div>
      <div class="guide-grid">
        {SERVICES.map((r) => {
          const svc = p.services[r.id];
          return (
            <div key={r.id} class={'guide-entry' + (svc?.blessed ? ' seen' : '')}>
              <span class="guide-icon">{svc ? r.icon : '❓'}</span>
              <div class="grow">
                <b class="small">{svc ? r.name : '???'}</b>
                <div class="muted tiny">{svc?.blessed ? `${svc.read} read by hand. ${r.flavor}` : svc ? 'On trial.' : 'Not learned yet.'}</div>
              </div>
            </div>
          );
        })}
      </div>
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
