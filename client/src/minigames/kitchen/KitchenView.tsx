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
  BOOK_BONUS,
  CORE_BAND,
  COOKWARE,
  FILL_BAND,
  FLIP_SWING_SEC,
  GOSSIP,
  GRADE_NAME,
  GRADE_WORTH,
  GRANDMAS,
  HELPERS,
  KITCHEN_UPGRADES,
  POT_SIZE,
  RECIPES,
  RING_SEC,
  ROLL_TURNS,
  STREAK_EVERY,
  TASTE_NEED,
  TASTE_SEC,
  TIER_NAMES,
  grandmaDef,
  recipeDef,
  type Grade,
  type KitchenUpgId,
  type RecipeDef,
} from './config';
import {
  BEAT_AT,
  autoRate,
  biggerPot,
  binLeaf,
  boardRecipe,
  boardRoom,
  bookMult,
  bookPages,
  bought,
  buyCookware,
  buyRecipe,
  buyUpgrade,
  cook,
  cookSec,
  cookwareOf,
  coreOut,
  coreRate,
  fillRate,
  flip,
  flipMult,
  fold,
  fridayRush,
  fullKitchen,
  grandmaCost,
  grandmaFlow,
  grandmaGrade,
  grandmaShown,
  handRate,
  helperCost,
  hireGrandma,
  hireHelper,
  hiredGrandmas,
  isAvailable,
  isLevel,
  isOnBeat,
  layLeaf,
  nextCookware,
  nextRecipe,
  onKitchen,
  open,
  plateTilt,
  potCost,
  potCount,
  potValue,
  rollTurn,
  setRecipe,
  spoon,
  startTasting,
  tierOf,
  units,
  upgradeCost,
  upgradeShown,
} from './logic';
import { GrandmaSvg, RoniSvg, RollMark, leafPath } from './RoniSvg';
import * as sfx from './sfx';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.rolls.color;

export function KitchenView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [string, string, boolean?][] = [
    ['kitchen', 'Kitchen'],
    ['table', 'Table', upgradesReady(s, 'kitchen')],
    ['pantry', 'Pantry', catalogueReady(s, 'kitchen')],
    ['book', 'Book'],
    ['global', 'Global', globalsReady(s, 'kitchen')],
  ];
  const tab = gameTab('kitchen', 'kitchen');
  useEffect(
    () =>
      onKitchen((e) => {
        if (e.kind === 'roll') {
          sfx.rollSound(e.grade);
          if (e.kapara) sfx.kaparaSound();
        } else if (e.kind === 'cooked') sfx.dingSound();
        else if (e.kind === 'served') {
          if (e.byHand) sfx.flipSound(e.clean);
        } else if (e.kind === 'tasted') sfx.tastedSound();
        else sfx.tasteFailSound();
      }),
    [],
  );
  return (
    <section class="view game kitchen" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="kitchen">🫔 Roni's Grape Leaves</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'kitchen'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">
          <MuteButton /> {fullKitchen(s) ? `The kitchen runs itself: ${fmt(autoRate(s))} 🫔/s` : 'Lay, fill, fold, roll. Cook, flip.'}
        </span>
        <span class="small" style={{ color: COLOR }} title="Rolls per second rolling the board recipe by hand, mostly Perfect, with clean flips">
          by hand ~{fmt(handRate(s))} 🫔/s
        </span>
      </div>
      <GameTabs s={s} game="kitchen" tabs={tabs} />
      {tab === 'kitchen' && <KitchenTab />}
      {tab === 'table' && <TableTab />}
      {tab === 'pantry' && <PantryTab />}
      {tab === 'book' && <BookTab />}
      {tab === 'global' && <GlobalTab game="kitchen" blurb="Global upgrades affect the whole game, not just the kitchen." />}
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

/** Calls fn every animation frame while mounted (for the ring, the spoon and the plate). */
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

// ---------------------------------------------------------------- kitchen

function KitchenTab() {
  const s = useGame();
  const p = s.games.kitchen;
  const untasted = bought(s).filter((r) => !p.pots[r.id].tasted);
  return (
    <>
      <RoniCard />
      <Board />
      <RushCard />
      <Table />
      {untasted.map((r) => (
        <TasteCard key={r.id} r={r} />
      ))}
      <div class="row between">
        <span class="muted small">
          {open(s).length === 1 ? 'One pot on the stove' : `${open(s).length} pots on the stove`} · {cookwareOf(s).icon} {cookwareOf(s).name}
        </span>
        <BuyAmtToggle />
      </div>
      {[...open(s)].reverse().map((r) => (
        <PotCard key={r.id} r={r} />
      ))}
      <NextRecipe />
    </>
  );
}

const RONI_SAYS = [
  'Shiny side down, veins up. Always.',
  'Tight like a cigar. Loose ones open in the pot.',
  'Not too much rice: it grows when it cooks!',
  'A whole lemon in the water. Trust me.',
  'Savta says I roll too fast. Savta is wrong.',
  'The secret is love. And allspice.',
];

function roniSays(s: ReturnType<typeof useGame>): string {
  const p = s.games.kitchen;
  if (p.taste) return `Savta is watching. ${TASTE_NEED} Perfect ${recipeDef(p.taste.id).name} rolls, no pressure!`;
  if (!boardRoom(s)) return 'The pot and the tray are full. Cook it, then flip it!';
  if (p.streak >= 3) return `${p.streak} Perfect in a row! Keep going…`;
  return RONI_SAYS[Math.floor(Date.now() / 9000) % RONI_SAYS.length];
}

function RoniCard() {
  const s = useGame();
  return (
    <div class="card roni-card">
      <RoniSvg body cls="roni-big" />
      <div class="roni-bubble">
        <b>Roni</b>
        <span>{roniSays(s)}</span>
      </div>
    </div>
  );
}

interface Flash {
  grade: Grade;
  kapara: boolean;
  page: string | null;
  n: number;
}

const VEG_NAME: Record<string, string> = { pepper: 'pepper', kousa: 'zucchini', mahshi: 'vegetable' };

const GRADE_LINE: Record<Grade, string> = {
  perfect: '✨ Perfect! Tight as a cigar.',
  good: '👍 Good roll.',
  loose: '😬 Loose… it might open in the pot.',
  burst: '💥 Burst! Rice everywhere.',
};

/** The rolling board: the heart of the game. */
function Board() {
  const s = useGame();
  const p = s.games.kitchen;
  const b = p.board;
  const r = boardRecipe(s);
  const [flash, setFlash] = useState<Flash | null>(null);
  useEffect(() => {
    let n = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = onKitchen((e) => {
      if (e.kind !== 'roll') return;
      setFlash({ grade: e.grade, kapara: e.kapara, page: e.page, n: ++n });
      clearTimeout(timer);
      timer = setTimeout(() => setFlash(null), e.kapara || e.page ? 2200 : 1300);
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);
  const veg = r.kind === 'veg';
  let stage: ComponentChildren;
  if (b.step === 'leaf') {
    stage = boardRoom(s) ? (
      <button
        class="btn primary wide big-step"
        onClick={() => {
          wakeAudio();
          if (act((st) => layLeaf(st))) sfx.leafSound();
        }}
      >
        {veg ? `${r.icon} Pick a ${VEG_NAME[r.id] ?? 'vegetable'}` : '🍃 Lay a leaf'}
      </button>
    ) : (
      <div class="small muted board-wait">🍲 The pot and the tray are full. Cook the pot, then flip it.</div>
    );
  } else if (b.step === 'fill') {
    stage = (
      <>
        <HoldMeter
          key={'fill' + p.rolled.perfect + p.rolled.good + p.rolled.loose + p.rolled.burst}
          label="🥄 Hold to spoon the filling"
          rate={fillRate(s)}
          band={FILL_BAND}
          over="Burst!"
          onRelease={(amt) => {
            if (act((st) => spoon(st, amt))) sfx.spoonSound();
          }}
        />
        {b.torn && (
          <button
            class="btn wide"
            onClick={() => {
              if (act((st) => binLeaf(st))) sfx.binSound();
            }}
          >
            🗑️ This leaf is torn: bin it (or risk it)
          </button>
        )}
      </>
    );
  } else if (b.step === 'core') {
    stage = (
      <HoldMeter
        key={'core' + p.rolled.perfect + p.rolled.good + p.rolled.loose + p.rolled.burst}
        label={`🔪 Hold to hollow out the ${r.icon}`}
        rate={coreRate(s)}
        band={CORE_BAND}
        over="Tore through!"
        onRelease={(amt) => {
          if (act((st) => coreOut(st, amt))) sfx.foldSound();
        }}
      />
    );
  } else if (b.step === 'fold') {
    stage = (
      <div class="fold-row">
        {(['L', 'R'] as const).map((side) => (
          <button
            key={side}
            class={'btn fold-btn' + (b.folds[side] ? ' done' : ' primary')}
            disabled={b.folds[side]}
            onClick={() => {
              if (act((st) => fold(st, side))) sfx.foldSound();
            }}
          >
            {side === 'L' ? '◀ Fold left' : 'Fold right ▶'}
          </button>
        ))}
      </div>
    );
  } else {
    stage = <RollRing key={'ring' + p.rolled.perfect + p.rolled.good + p.rolled.loose + p.rolled.burst} veg={veg} />;
  }
  return (
    <div class={'card board-card' + tut(s, 'kitchen-board') + (p.taste ? ' tasting' : '')}>
      <div class="board-head small">
        {p.taste ? (
          <>
            👵 Tasting <b>{r.name}</b>: {p.taste.perfect}/{TASTE_NEED} Perfect · {Math.ceil(TASTE_SEC - p.taste.t)}s
          </>
        ) : (
          <>
            {r.icon} On the board: <b>{r.name}</b>
            {p.streak > 0 && <span class="chip streak-chip">🔥 {p.streak} Perfect in a row</span>}
          </>
        )}
      </div>
      <div class="board-art">
        <BoardArt />
        {flash && (
          <div class={'roll-flash grade-' + flash.grade} key={flash.n}>
            <b>{GRADE_LINE[flash.grade]}</b>
            {flash.kapara && <span class="kapara">“Kapara alayich!” +10% to this pot</span>}
            {flash.page && <span class="small">📖 A page in Savta's Recipe Book!</span>}
          </div>
        )}
      </div>
      <div class="board-steps">
        {(veg ? ['Pick', 'Core', 'Fill', 'Pack'] : ['Leaf', 'Fill', 'Fold', 'Roll']).map((name, i) => {
          const order = veg ? ['leaf', 'core', 'fill', 'roll'] : ['leaf', 'fill', 'fold', 'roll'];
          const at = order.indexOf(b.step);
          return (
            <span key={name} class={'step-dot' + (i < at ? ' done' : i === at ? ' now' : '')}>
              {name}
            </span>
          );
        })}
      </div>
      <div class="board-stage">{stage}</div>
    </div>
  );
}

/** What's on the board: a leaf (or a vegetable), the filling, the folds, the roll. */
function BoardArt() {
  const s = useGame();
  const b = s.games.kitchen.board;
  const r = boardRecipe(s);
  if (r.kind === 'veg') {
    return (
      <svg class="board-svg" viewBox="0 0 120 60" aria-hidden="true">
        <rect x="2" y="4" width="116" height="52" rx="6" class="board-wood" />
        {b.step === 'leaf' ? (
          <text x="60" y="38" text-anchor="middle" font-size="22" opacity="0.5">
            {r.icon}
          </text>
        ) : (
          <>
            <text x="60" y="42" text-anchor="middle" font-size="30">
              {r.icon}
            </text>
            {b.core > 0 && <ellipse cx="60" cy="31" rx={4 + 6 * Math.min(1, b.core)} ry={2 + 3 * Math.min(1, b.core)} fill="#3b2a1a" opacity="0.55" />}
            {b.fill > 0 && <ellipse cx="60" cy="30" rx={3 + 6 * Math.min(1, b.fill)} ry={1.5 + 2.5 * Math.min(1, b.fill)} fill="#f3e6c8" stroke="#b9a476" stroke-width="0.6" />}
          </>
        )}
      </svg>
    );
  }
  const folded = (b.folds.L ? 1 : 0) + (b.folds.R ? 1 : 0);
  return (
    <svg class="board-svg" viewBox="0 0 120 60" aria-hidden="true">
      <rect x="2" y="4" width="116" height="52" rx="6" class="board-wood" />
      {b.step === 'leaf' ? (
        <g transform="translate(60 31) scale(1.9)" opacity="0.35">
          <path d={leafPath()} class="leaf-shape" />
        </g>
      ) : (
        <g transform="translate(60 31)">
          <g transform={`scale(${2.2 - folded * 0.35} 2.2)`}>
            <path d={leafPath()} class={'leaf-shape' + (b.torn ? ' torn' : '')} />
            <path d="M0,8 L0,-8 M0,2 L-6,-4 M0,2 L6,-4 M0,5 L-6,4 M0,5 L6,4" class="leaf-vein" />
            {b.torn && <path d="M4,-7 L2,-3 L5,-1 L3,3" class="leaf-tear" />}
          </g>
          {b.fill > 0 && <ellipse cx="0" cy="6" rx={5 + 9 * Math.min(1, b.fill)} ry={2 + 3 * Math.min(1, b.fill)} fill="#f3e6c8" stroke="#b9a476" stroke-width="0.6" />}
          {b.folds.L && <path d="M-16,-6 L-6,-2 L-6,12 L-16,10 Z" class="leaf-fold" />}
          {b.folds.R && <path d="M16,-6 L6,-2 L6,12 L16,10 Z" class="leaf-fold" />}
          {b.turns > 0 && <rect x="-12" y={10 - b.turns * 5} width="24" height={6 + b.turns * 2} rx="4" class="leaf-roll" />}
        </g>
      )}
    </svg>
  );
}

/**
 * Hold to fill (or core): the meter climbs while the button is held, and lets go by itself past
 * the top. The green band is where you want to let go.
 */
function HoldMeter({ label, rate, band, over, onRelease }: { label: string; rate: number; band: [number, number]; over: string; onRelease: (amount: number) => void }) {
  const bar = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const done = useRef(false);
  const amount = (now: number) => (start.current === null ? 0 : ((now - start.current) / 1000) * rate);
  const release = (now: number) => {
    if (start.current === null || done.current) return;
    const a = amount(now);
    done.current = true;
    start.current = null;
    onRelease(a);
  };
  useFrame((now) => {
    const a = amount(now);
    if (bar.current) bar.current.style.width = `${Math.min(100, a * 100)}%`;
    if (a >= 1) release(now);
  });
  return (
    <div class="hold-meter">
      <div class="meter-track">
        <div class="meter-band" style={{ left: `${band[0] * 100}%`, width: `${(band[1] - band[0]) * 100}%` }} />
        <div class="meter-fill" ref={bar} />
        <span class="meter-over">{over}</span>
      </div>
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
        {label}
      </button>
    </div>
  );
}

/** Three taps as the closing ring meets the circle: one turn of the roll each. */
function RollRing({ veg }: { veg: boolean }) {
  const s = useGame();
  const b = s.games.kitchen.board;
  const t0 = useRef(performance.now());
  const ring = useRef<SVGCircleElement>(null);
  const phaseAt = (now: number) => (((now - t0.current) / 1000 / RING_SEC) % 1 + 1) % 1;
  useFrame((now) => {
    const ph = phaseAt(now);
    const el = ring.current;
    if (!el) return;
    el.setAttribute('r', String(20 * (1 + (BEAT_AT - ph) * (1.2 / BEAT_AT))));
    el.setAttribute('class', 'ring-closing' + (isOnBeat(s, ph) ? ' hot' : ''));
  });
  return (
    <div class="roll-ring">
      <button
        class="ring-btn"
        aria-label={veg ? 'Pack it tight' : 'Roll it tight'}
        onPointerDown={(e) => {
          e.preventDefault();
          wakeAudio();
          const hit = isOnBeat(s, phaseAt(performance.now()));
          if (act((st) => rollTurn(st, hit))) sfx.turnSound(hit);
        }}
      >
        <svg viewBox="-50 -50 100 100" class="ring-svg">
          <circle r="20" class="ring-target" />
          <circle r="40" ref={ring} class="ring-closing" />
          <text y="5" text-anchor="middle" class="ring-label">
            {veg ? 'Pack!' : 'Roll!'}
          </text>
        </svg>
      </button>
      <div class="turn-dots">
        {Array.from({ length: ROLL_TURNS }, (_, i) => (
          <span key={i} class={'turn-dot' + (i < b.turns ? ' used' : '')} />
        ))}
        <span class="small muted">
          {b.hits}/{b.turns} on the beat · tap as the ring meets the circle
        </span>
      </div>
    </div>
  );
}

function RushCard() {
  const s = useGame();
  return (
    <BoostCard
      cls="rush-card"
      boost={s.games.kitchen.rush}
      fire={fridayRush}
      sound={sfx.rushSound}
      name="Friday Rush"
      art={<span class="rush-art">🕯️🕯️</span>}
      idle="The whole family is coming for Shabbat lunch: for 30s every pot pays ×2 and the grandmas roll twice as fast."
      live="Everyone's here! Pots pay ×2 and the grandmas roll double time."
      button="🕯️ Friday Rush"
      liveButton="🕯️"
      burst="SHABBAT SHALOM!"
    />
  );
}

/** The long table: the hired grandmas, and one of them gossiping. */
function Table() {
  const s = useGame();
  const g = hiredGrandmas(s);
  if (!g.length) return null;
  const who = g[Math.floor(Date.now() / 9000) % g.length];
  const line = GOSSIP[Math.floor(Date.now() / 9000) % GOSSIP.length];
  return (
    <div class="card table-card">
      <div class="table-row">
        {g.map((x) => (
          <div key={x.id} class="table-seat" title={`${x.name}: ${GRADE_NAME[grandmaGrade(s, x.id)]} every ${fmtSec(x.every)}`}>
            <GrandmaSvg hair={x.hair} scarf={x.scarf} glasses={x.glasses} busy />
            <span class="tiny">{x.name.split(' ')[1]}</span>
          </div>
        ))}
      </div>
      <div class="gossip small">
        <b>{who.name}:</b> “{line}”
      </div>
    </div>
  );
}

const fmtSec = (n: number) => `${Math.round(n * 10) / 10}s`;

function TasteCard({ r }: { r: RecipeDef }) {
  const s = useGame();
  const p = s.games.kitchen;
  const here = p.taste?.id === r.id;
  const taster = hiredGrandmas(s)[0] ?? grandmaDef('mazal');
  return (
    <div class="card taste-card">
      <div class="card-head">
        <span class="big-icon">{r.icon}</span>
        <div class="grow">
          <div class="card-title">Let Savta taste {r.name}</div>
          <div class="muted small">
            {taster.name} won't serve it until she's tasted it. Roll {TASTE_NEED} Perfect ones in {TASTE_SEC}s on the board to open it.
          </div>
        </div>
      </div>
      <button
        class={'btn wide' + (here ? '' : ' primary')}
        disabled={!!p.taste}
        onClick={() => {
          wakeAudio();
          if (act((st) => startTasting(st, r.id))) sfx.leafSound();
        }}
      >
        {here ? `👵 Tasting… ${p.taste!.perfect}/${TASTE_NEED}` : p.taste ? '⏳ Savta is tasting something else' : '👵 Start the tasting'}
      </button>
    </div>
  );
}

/** Twelve places in the pot, seen from the top: an outer ring of eight and an inner ring of four. */
const SLOTS: [number, number, number][] = [
  ...Array.from({ length: 8 }, (_, i): [number, number, number] => {
    const a = (i / 8) * Math.PI * 2;
    return [Math.cos(a) * 21, Math.sin(a) * 21, (a * 180) / Math.PI + 90];
  }),
  ...Array.from({ length: 4 }, (_, i): [number, number, number] => {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    return [Math.cos(a) * 9, Math.sin(a) * 9, (a * 180) / Math.PI + 90];
  }),
];

function PotSvg({ rolls, worth, cooking, ready }: { rolls: number; worth: number; cooking: boolean; ready: boolean }) {
  const n = Math.min(POT_SIZE, Math.floor(rolls + 1e-6));
  const avg = rolls > 0 ? worth / rolls : 0;
  const grade = avg >= 1.85 ? 'perfect' : avg >= 1.25 ? 'good' : 'loose';
  return (
    <svg class={'pot-svg' + (cooking ? ' cooking' : '') + (ready ? ' ready' : '')} viewBox="-36 -36 72 72" aria-hidden="true">
      <circle r="33" class="pot-rim" />
      <circle r="30" class="pot-inside" />
      {SLOTS.slice(0, n).map(([x, y, rot], i) => (
        <RollMark key={i} x={x} y={y} rot={rot} grade={grade} />
      ))}
      {cooking && <circle r="30" class="pot-lid" />}
      {cooking && (
        <text y="4" text-anchor="middle" class="pot-steam">
          ♨️
        </text>
      )}
    </svg>
  );
}

function PotCard({ r }: { r: RecipeDef }) {
  const s = useGame();
  const p = s.games.kitchen;
  const pot = p.pots[r.id];
  const n = potCount(s, r.id);
  const cost = potCost(s, r.id, n);
  const next = nextMilestone(pot.level);
  const onBoard = p.recipe === r.id && !p.taste;
  const flow = grandmaFlow(s, r.id);
  return (
    <div class={'card pot-card phase-' + pot.phase + (onBoard ? ' on-board' : '')}>
      <div class="card-head">
        <span class="big-icon">{r.icon}</span>
        <div class="grow">
          <div class="card-title">
            {r.name} <span class="count">Pot Lv {pot.level}</span>
            {milestoneMult(pot.level) > 1 && <span class="chip">×{milestoneMult(pot.level)}</span>}
          </div>
          <div class="muted small">
            {fmt(potValue(s, r.id).mul(GRADE_WORTH.perfect * POT_SIZE))} 🫔 for a pot of Perfects{next ? ` · ×2 at Lv ${next}` : ''}
          </div>
        </div>
        {onBoard ? (
          <span class="chip board-chip">🫔 On the board</span>
        ) : (
          <button class="btn small-btn" disabled={!!p.taste} onClick={() => act((st) => setRecipe(st, r.id))}>
            🫔 Roll this
          </button>
        )}
      </div>
      <div class="pot-row">
        <PotSvg rolls={pot.load.rolls} worth={pot.load.worth} cooking={pot.phase === 'cooking'} ready={pot.phase === 'ready'} />
        <div class="pot-side">
          <PotStage r={r} />
          {flow.rolls > 0 && <div class="tiny muted">👵 Grandmas: {fmtSec(1 / flow.rolls)} a roll</div>}
          {pot.tray.rolls >= 1 && <div class="tiny muted">🍽️ On the tray for the next pot: {Math.floor(pot.tray.rolls)}</div>}
        </div>
      </div>
      <BuyButton
        s={s}
        wide
        cur="rolls"
        cost={cost}
        disabled={s.currencies.rolls.lt(cost)}
        onClick={() => {
          if (act((st) => biggerPot(st, r.id, n))) sfx.buySound();
        }}
        label={`Bigger Pot +${n}`}
      />
    </div>
  );
}

function PotStage({ r }: { r: RecipeDef }) {
  const s = useGame();
  const p = s.games.kitchen;
  const pot = p.pots[r.id];
  if (pot.phase === 'filling') {
    const full = pot.load.rolls >= POT_SIZE - 1e-9;
    return (
      <>
        <div class="small">
          {Math.floor(pot.load.rolls + 1e-6)}/{POT_SIZE} rolls{pot.load.bonus > 0 ? ` · +${Math.round(pot.load.bonus * 100)}% Kapara` : ''}
        </div>
        <Bar pct={pot.load.rolls / POT_SIZE} color={COLOR} />
        {full &&
          (p.helpers.timer ? (
            <div class="small muted">⏲️ The timer is putting it on…</div>
          ) : (
            <button
              class="btn primary wide"
              onClick={() => {
                wakeAudio();
                if (act((st) => cook(st, r.id))) sfx.cookSound();
              }}
            >
              🔥 Cook it
            </button>
          ))}
        {!full && pot.served > 0 && (
          <div class="tiny muted">
            Last pot: +{fmt(D(pot.lastPay))} 🫔{pot.lastClean ? ' · clean flip ✨' : ''}
          </div>
        )}
      </>
    );
  }
  if (pot.phase === 'cooking') {
    const len = cookSec(s);
    return (
      <>
        <div class="small">♨️ Simmering in lemon water · {Math.ceil(len - pot.t)}s</div>
        <Bar pct={pot.t / len} color={COLOR} />
      </>
    );
  }
  return p.helpers.grandkids ? <div class="small muted">🧒 The grandkids are flipping it…</div> : <FlipPlate id={r.id} />;
}

/** The plate swings: tap Flip when it's level for a clean flip. */
function FlipPlate({ id }: { id: string }) {
  const s = useGame();
  const t0 = useRef(performance.now());
  const plate = useRef<HTMLDivElement>(null);
  const tiltAt = (now: number) => plateTilt((now - t0.current) / 1000, FLIP_SWING_SEC);
  useFrame((now) => {
    const deg = tiltAt(now);
    if (plate.current) {
      plate.current.style.transform = `rotate(${deg}deg)`;
      plate.current.classList.toggle('level', isLevel(deg));
    }
  });
  return (
    <div class="flip-plate">
      <div class="plate-track">
        <div class="plate" ref={plate}>
          🍽️
        </div>
      </div>
      <button
        class="btn primary wide"
        onPointerDown={(e) => {
          e.preventDefault();
          wakeAudio();
          act((st) => flip(st, id, isLevel(tiltAt(performance.now()))));
        }}
      >
        🙃 Flip it! (when the plate is level: +{Math.round((flipMult(s) - 1) * 100)}%)
      </button>
    </div>
  );
}

function NextRecipe() {
  const s = useGame();
  const next = nextRecipe(s);
  if (!next) return <div class="card muted small">🏆 Every recipe in the family is on the stove.</div>;
  const { r, cost } = next;
  if (!isAvailable(s, r)) {
    return (
      <div class="card muted small">
        🔒 {r.icon} {r.name}
        {tierOf(s) < r.tier ? ' arrives with the next villa stage.' : ` at ${fmt(units(r.unlock))} 🫔 rolled in total.`}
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
            {r.flavor} A pot of its own, worth ×{fmt(r.value)} the classic{r.kind === 'veg' ? '. Hollow each one out before you fill it.' : '.'}
          </div>
        </div>
      </div>
      <BuyButton
        s={s}
        wide
        cur="rolls"
        cost={cost}
        disabled={s.currencies.rolls.lt(cost)}
        onClick={() => {
          if (act((st) => buyRecipe(st))) sfx.buySound();
        }}
        label={`Add ${r.name} (then Savta tastes it)`}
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
          class={'seg-btn' + (s.games.kitchen.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.kitchen.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- table (grandmas and helpers)

function TableTab() {
  const s = useGame();
  const p = s.games.kitchen;
  return (
    <>
      <div class="muted small pad">
        Grandmas roll into every pot on the stove, at their own pace and grade. The Stove Timer and the Grandkids take the cooking and the flipping. With a grandma and both
        helpers, the kitchen keeps going while you're away. Your own Perfect rolls still beat theirs.
      </div>
      {GRANDMAS.map((g) => {
        if (!grandmaShown(s, g.id)) return <div key={g.id} class="card muted small">🔒 Someone from the Kurdish side of the family arrives with the next villa stage.</div>;
        const cost = grandmaCost(g.id);
        return (
          <div key={g.id} class="card upgrade grandma-card">
            <div class="card-head">
              <GrandmaSvg hair={g.hair} scarf={g.scarf} glasses={g.glasses} cls="grandma-face" />
              <div class="grow">
                <div class="card-title">
                  {g.name} <span class="muted small">({g.from})</span>
                </div>
                <div class="muted small">
                  {g.desc} <i>“{g.says}”</i>
                </div>
              </div>
            </div>
            {p.grandmas[g.id] ? (
              <div class="maxed">AT THE TABLE</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`kitchen-grandma-${g.id}`}
                cur="rolls"
                cost={cost}
                disabled={s.currencies.rolls.lt(cost)}
                onClick={() => {
                  if (act((st) => hireGrandma(st, g.id))) sfx.buySound();
                }}
                label="Invite her"
              />
            )}
          </div>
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
                tutId={`kitchen-helper-${h.id}`}
                cur="rolls"
                cost={cost}
                disabled={s.currencies.rolls.lt(cost)}
                onClick={() => {
                  if (act((st) => hireHelper(st, h.id))) sfx.buySound();
                }}
                label="Hire"
              />
            )}
          </ShopCard>
        );
      })}
      <UpgradeCards ids={['gossip']} />
    </>
  );
}

// ---------------------------------------------------------------- pantry

function PantryTab() {
  const s = useGame();
  const p = s.games.kitchen;
  const c = nextCookware(s);
  const cur = cookwareOf(s);
  const hand = p.rolled.perfect + p.rolled.good + p.rolled.loose;
  return (
    <>
      <div class="card">
        <div class="card-head">
          <RoniSvg cls="big-face" />
          <div class="grow">
            <div class="card-title">Roni</div>
            <div class="muted small">
              Rolls them tighter than anyone, and faster than Savta likes. {hand} rolled by hand ({p.rolled.perfect} Perfect), {p.pots_served} pots served, {p.clean} clean
              flips.
            </div>
          </div>
        </div>
      </div>
      <ShopCard icon={cur.icon} title={`On the stove: ${cur.name}`} desc={`Every pot ×${cur.mult}.`}>
        {c ? (
          c.tier > tierOf(s) ? (
            <div class="muted small">
              🔒 {COOKWARE[c.i].icon} {COOKWARE[c.i].name} arrives with the next villa stage.
            </div>
          ) : (
            <BuyButton
              s={s}
              wide
              cur="rolls"
              cost={c.cost}
              disabled={s.currencies.rolls.lt(c.cost)}
              onClick={() => {
                if (act((st) => buyCookware(st))) sfx.buySound();
              }}
              label={`Upgrade to the ${COOKWARE[c.i].name} ${COOKWARE[c.i].icon} (×${COOKWARE[c.i].mult})`}
            />
          )
        ) : (
          <div class="maxed">THE BEST POTS IN TOWN</div>
        )}
      </ShopCard>
      <UpgradeCards ids={['mint', 'lemon', 'brine', 'spoon', 'pressure', 'vineyard', 'platter']} />
      {tierOf(s) < 2 && <div class="card muted small">🔒 The Family Vineyard and the Silver Platter arrive with the next villa stage.</div>}
    </>
  );
}

function UpgradeCards({ ids }: { ids: KitchenUpgId[] }) {
  const s = useGame();
  const p = s.games.kitchen;
  return (
    <>
      {KITCHEN_UPGRADES.filter((u) => ids.includes(u.id) && upgradeShown(s, u.id)).map((u) => {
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
                tutId={`kitchen-upg-${u.id}`}
                cur="rolls"
                cost={cost}
                disabled={s.currencies.rolls.lt(cost)}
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

// ---------------------------------------------------------------- recipe book

function BookTab() {
  const s = useGame();
  const p = s.games.kitchen;
  return (
    <>
      <div class="muted small pad">
        Savta's Recipe Book. Roll a whole pot's worth ({POT_SIZE}) of Perfects in a row by hand for a recipe, and it gets a page. Every page and every grandma's secret adds +
        {Math.round(BOOK_BONUS * 100)}% to every pot. {bookPages(s)} pages, {hiredGrandmas(s).length} secrets: pots ×{bookMult(s).toFixed(2)}. Every {STREAK_EVERY} Perfects
        in a row, a grandma shouts “Kapara!” and that pot gets +10%.
      </div>
      <div class="guide-grid">
        {RECIPES.map((r) => {
          const has = !!p.book[r.id];
          const pot = p.pots[r.id];
          return (
            <div key={r.id} class={'guide-entry' + (has ? ' seen' : '')}>
              <span class="guide-icon">{has ? r.icon : '📄'}</span>
              <div class="grow">
                <b class="small">{has || pot ? r.name : '???'}</b>
                <div class="muted tiny">{has ? r.flavor : pot?.tasted ? `${pot.run}/${POT_SIZE} Perfect in a row so far.` : 'Not on the stove yet.'}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div class="muted small pad">Grandmas' secrets</div>
      <div class="guide-grid">
        {GRANDMAS.map((g) => {
          const has = p.grandmas[g.id];
          return (
            <div key={g.id} class={'guide-entry' + (has ? ' seen' : '')}>
              <span class="guide-icon">{has ? '🤫' : '❓'}</span>
              <div class="grow">
                <b class="small">{has ? g.name : '???'}</b>
                <div class="muted tiny">{has ? g.secret : 'Invite her to the table to hear it.'}</div>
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
