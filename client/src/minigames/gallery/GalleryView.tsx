import { useRef, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { milestoneMult, nextMilestone } from '../../content/balance';
import { D } from '../../engine/decimal';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { BuyButton, tut } from '../../ui/common';
import { act, setUi, toast, ui, useGame, type GalTab } from '../../ui/store';
import { OUTLINE, type Pt, type Stroke } from './art';
import { AMIT_UPGRADES, ARTS, MASTER_Q, TIER_NAMES, artDef, type ArtDef } from './config';
import {
  buyCount,
  buyFrame,
  buyUpgrade,
  frameRate,
  gild,
  gildCost,
  hang,
  inspirationRate,
  isAvailable,
  isLearned,
  learn,
  learnCost,
  lightsMult,
  nextArt,
  nextFrame,
  paintingUnits,
  tierOf,
  tolerance,
  units,
  upgradeCost,
} from './logic';
import { PERFECT, length, scorePainting, scoreStroke } from './trace';

const COLOR = CURRENCIES.inspiration.color;
const pct = (q: number) => `${Math.floor(q * 100)}%`;
const pathD = (pts: Pt[], closed?: boolean) =>
  'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + (closed ? ' Z' : '');

export function GalleryView() {
  const s = useGame();
  const tier = tierOf(s);
  const canLearn = ARTS.some((a) => !isLearned(s, a.id) && isAvailable(s, a) && s.currencies.inspiration.gte(learnCost(a)));
  const tabs: [GalTab, string][] = [
    ['wall', 'Wall'],
    ['sketchbook', canLearn ? 'Sketchbook •' : 'Sketchbook'],
    ['amit', 'Amit'],
    ['global', 'Global'],
  ];
  return (
    <section class="view game gallery" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <div class="game-title">🎨 Amit's Gallery</div>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'gallery'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">Each frame holds one painting. Trace closer, earn more.</span>
        <span class="small" style={{ color: COLOR }}>
          {fmt(inspirationRate(s))} ✨/s
        </span>
      </div>
      <div class="tabs">
        {tabs.map(([id, label]) => (
          <button key={id} class={'tab' + (ui.galTab === id ? ' active' : '') + tut(s, `gal-tab-${id}`)} onClick={() => setUi({ galTab: id, galPick: null })}>
            {label}
          </button>
        ))}
      </div>
      {ui.galTab === 'wall' && <WallTab />}
      {ui.galTab === 'sketchbook' && <SketchbookTab />}
      {ui.galTab === 'amit' && <AmitTab />}
      {ui.galTab === 'global' && <GlobalTab game="gallery" blurb="Global upgrades affect the whole game, not just the gallery." />}
      {ui.galEasel && <Easel key={`${ui.galEasel.frame}:${ui.galEasel.art}`} frame={ui.galEasel.frame} art={ui.galEasel.art} />}
    </section>
  );
}

function StrokePath({ st, width = 2.2 }: { st: Stroke; width?: number }) {
  return (
    <path
      d={pathD(st.pts, st.closed)}
      fill={st.fill ?? 'none'}
      stroke={st.ink ?? OUTLINE}
      stroke-width={width}
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  );
}

/** A finished painting. */
export function ArtSvg({ id }: { id: string }) {
  const d = artDef(id).drawing;
  return (
    <svg viewBox="0 0 100 100" class="art-svg" aria-label={artDef(id).name}>
      <rect width="100" height="100" fill={d.bg} />
      {d.strokes.map((st, i) => (
        <StrokePath key={i} st={st} />
      ))}
      {d.decor.map((e, i) => (
        <ellipse key={`d${i}`} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={e.fill} />
      ))}
    </svg>
  );
}

function Difficulty({ a }: { a: ArtDef }) {
  const n = ARTS.indexOf(a);
  return (
    <span class="muted small" title="Lines to trace · how close you need to stay">
      {a.drawing.strokes.length} lines · {'●'.repeat(1 + Math.floor(n / 2))}
    </span>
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
          class={'seg-btn' + (s.games.gallery.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.gallery.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

function WallTab() {
  const s = useGame();
  const g = s.games.gallery;
  return (
    <>
      <div class="row between">
        <span class="muted small">{g.frames.length} frames. Gild a frame to multiply what its painting earns.</span>
        <BuyAmtToggle />
      </div>
      <div class="wall">
        {g.frames.map((_, i) => (
          <FrameCard key={i} i={i} />
        ))}
        <NewFrame />
      </div>
    </>
  );
}

function FrameCard({ i }: { i: number }) {
  const s = useGame();
  const f = s.games.gallery.frames[i];
  const n = buyCount(s, i);
  const cost = gildCost(s, i, n);
  const next = nextMilestone(f.level);
  const learned = ARTS.filter((a) => isLearned(s, a.id));
  const picking = ui.galPick === i;
  const paint = () => {
    if (learned.length === 1) setUi({ galEasel: { frame: i, art: learned[0].id }, galPick: null });
    else setUi({ galPick: picking ? null : i });
  };
  return (
    <div class="frame-card">
      <div class="frame" onClick={paint}>
        {f.art ? <ArtSvg id={f.art} /> : <div class="frame-empty">Empty frame</div>}
      </div>
      <div class="small seat-name">
        {f.art ? (
          <>
            {artDef(f.art).name} · <b>{pct(f.q)}</b>
            {f.q >= MASTER_Q && ' ⭐'}
          </>
        ) : (
          <span class="muted">Nothing on the wall yet</span>
        )}
      </div>
      <div class="small">
        Gilded Lv {f.level}
        {milestoneMult(f.level) > 1 && <span class="chip">×{milestoneMult(f.level)}</span>}
        <span class="muted">{next ? ` · ×2 at ${next}` : ''}</span>
      </div>
      <div class="small" style={{ color: COLOR }}>
        {fmt(frameRate(s, i))} ✨/s
      </div>
      {picking ? (
        <div class="picker">
          <div class="muted small">Paint which design?</div>
          {[...learned].reverse().map((a) => (
            <button key={a.id} class="btn small wide picker-btn" onClick={() => setUi({ galEasel: { frame: i, art: a.id }, galPick: null })}>
              {a.icon} {a.name} <span class="muted">×{fmt(a.value)}</span>
            </button>
          ))}
          <button class="btn small ghost wide" onClick={() => setUi({ galPick: null })}>
            Cancel
          </button>
        </div>
      ) : (
        <>
          <button class={'btn small wide' + (f.art ? '' : ' primary') + tut(s, `gal-paint-${i}`)} onClick={paint}>
            🖌️ {f.art ? 'Paint a new one' : 'Paint'}
          </button>
          <BuyButton
            s={s}
            wide
            tutId={`gal-gild-${i}`}
            cur="inspiration"
            cost={cost}
            disabled={!f.art || s.currencies.inspiration.lt(cost)}
            onClick={() => act((st) => gild(st, i))}
            label={`Gild +${n}`}
          />
        </>
      )}
    </div>
  );
}

function NewFrame() {
  const s = useGame();
  const next = nextFrame(s);
  if (!next) return null;
  if (tierOf(s) < next.tier)
    return (
      <div class="frame-card empty">
        <span class="seat-avatar">🔒</span>
        <span class="muted small">More wall space with the villa's windows (stage 5).</span>
      </div>
    );
  return (
    <div class="frame-card empty">
      <span class="seat-avatar">🖼️</span>
      <span class="muted small">A new frame for one more painting.</span>
      <BuyButton
        s={s}
        wide
        tutId="gal-frame"
        cur="inspiration"
        cost={next.cost}
        disabled={s.currencies.inspiration.lt(next.cost)}
        onClick={() => act((st) => buyFrame(st))}
        label="Add frame"
      />
    </div>
  );
}

/** The easel: trace each line of the design, in order. */
function Easel({ frame, art }: { frame: number; art: string }) {
  const s = useGame();
  const a = artDef(art);
  const strokes = a.drawing.strokes;
  const tol = tolerance(s, a);
  const svg = useRef<SVGSVGElement>(null);
  const [inks, setInks] = useState<Pt[][]>([]);
  const [scores, setScores] = useState<number[]>([]);
  // The line being drawn lives in a ref so fast pointer events never see a stale copy.
  const ink = useRef<Pt[] | null>(null);
  const [, redraw] = useState(0);
  const cur = ink.current;
  const k = inks.length;
  const done = k >= strokes.length;
  const q = scorePainting(
    strokes.map((st) => st.pts),
    scores,
  );
  const f = s.games.gallery.frames[frame];

  const toPt = (e: PointerEvent): Pt => {
    const r = svg.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };
  const down = (e: PointerEvent) => {
    if (done) return;
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      /* not a live pointer: drawing still works inside the canvas */
    }
    ink.current = [toPt(e)];
    redraw((n) => n + 1);
  };
  const move = (e: PointerEvent) => {
    const line = ink.current;
    if (!line) return;
    const p = toPt(e);
    const last = line[line.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.4) return;
    line.push(p);
    redraw((n) => n + 1);
  };
  const up = () => {
    const line = ink.current;
    if (!line) return;
    ink.current = null;
    redraw((n) => n + 1);
    if (length(line) < 1.5) return;
    setInks((xs) => [...xs, line]);
    setScores((xs) => [...xs, scoreStroke(strokes[xs.length].pts, line, tol)]);
  };
  const redo = () => {
    setInks(inks.slice(0, -1));
    setScores(scores.slice(0, -1));
  };
  const restart = () => {
    setInks([]);
    setScores([]);
  };
  const close = () => setUi({ galEasel: null });

  const level = f?.level ?? 1;
  const rateOf = (artId: string, quality: number) =>
    D(paintingUnits(s, artId, quality) * level * milestoneMult(level) * lightsMult(s)).mul(incomeMult(s, 'gallery'));
  const newRate = rateOf(art, q);
  const oldRate = f?.art ? rateOf(f.art, f.q) : D(0);
  const last = scores[scores.length - 1];

  return (
    <div class="modal-backdrop easel-backdrop">
      <div class="modal easel">
        <div class="row between tight">
          <b>
            {a.icon} {a.name}
          </b>
          <span class="muted small">{done ? 'Finished!' : `Line ${k + 1} of ${strokes.length}`}</span>
        </div>
        {done ? (
          <div class="easel-canvas done">
            <ArtSvg id={art} />
          </div>
        ) : (
          <svg
            ref={svg}
            viewBox="0 0 100 100"
            class="easel-canvas"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            <rect width="100" height="100" fill={a.drawing.bg} />
            {strokes.map((st, j) =>
              j < k ? (
                <path key={j} d={pathD(st.pts, st.closed)} fill="none" stroke="#0001" stroke-width="1" />
              ) : j > k ? (
                <path key={j} d={pathD(st.pts, st.closed)} fill="none" stroke="#0002" stroke-width="0.8" stroke-dasharray="1.5 1.5" />
              ) : null,
            )}
            {inks.map((ink, j) => (
              <path key={`i${j}`} d={pathD(ink)} fill="none" stroke={OUTLINE} stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
            ))}
            {!done && (
              <>
                <path
                  d={pathD(strokes[k].pts, strokes[k].closed)}
                  fill="none"
                  stroke={COLOR}
                  stroke-opacity="0.3"
                  stroke-width={tol * PERFECT * 2}
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path d={pathD(strokes[k].pts, strokes[k].closed)} fill="none" stroke="#7c3aed" stroke-width="0.9" stroke-dasharray="2 1.5" />
                <circle cx={strokes[k].pts[0][0]} cy={strokes[k].pts[0][1]} r="2" fill="#22c55e" stroke="#fff" stroke-width="0.6" />
              </>
            )}
            {cur && <path d={pathD(cur)} fill="none" stroke="#7c3aed" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />}
          </svg>
        )}
        {!done && (
          <>
            <div class="muted small easel-hint">
              Start at the green dot and follow the purple line in one go. Staying inside the glow is perfect.
              {last !== undefined && (
                <>
                  {' '}
                  Last line: <b>{pct(last)}</b>
                </>
              )}
            </div>
            <div class="row gap">
              <button class="btn grow" disabled={k === 0} onClick={redo}>
                ↩️ Redo line
              </button>
              <button class="btn ghost grow" onClick={close}>
                Put the brush down
              </button>
            </div>
          </>
        )}
        {done && (
          <>
            <div class="easel-score">
              {pct(q)}
              {q >= MASTER_Q && <span> ⭐ Masterwork</span>}
            </div>
            <div class="small center">
              Worth <b style={{ color: COLOR }}>{fmt(newRate)} ✨/s</b> in this frame
              {f?.art && (
                <span class="muted">
                  {' '}
                  (now: {artDef(f.art).name}, {pct(f.q)}, {fmt(oldRate)} ✨/s)
                </span>
              )}
            </div>
            <div class="row gap">
              <button
                class={'btn grow' + (newRate.gte(oldRate) ? ' primary' : '')}
                onClick={() =>
                  act((st) => {
                    if (hang(st, frame, art, q)) toast(`🖼️ ${a.name} (${pct(q)}) is on the wall!`);
                    setUi({ galEasel: null });
                  })
                }
              >
                🖼️ Hang it
              </button>
              <button class="btn grow" onClick={restart}>
                🖌️ Paint again
              </button>
            </div>
            {f?.art && (
              <button class="btn ghost wide" onClick={close}>
                Keep the old one
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SketchbookTab() {
  const s = useGame();
  const tier = tierOf(s);
  const open = ARTS.filter((a) => !isLearned(s, a.id) && isAvailable(s, a));
  const learned = ARTS.filter((a) => isLearned(s, a.id));
  const next = nextArt(s);
  return (
    <>
      <div class="muted small pad">
        Learn a design once, paint it as often as you like. Bigger pieces are worth far more, but they have more lines and less room for a shaky
        hand.
      </div>
      {open.map((a) => (
        <LessonCard key={a.id} a={a} />
      ))}
      {open.length === 0 && <div class="card muted small">Amit is still sketching the next idea.</div>}
      {next && (
        <div class="card muted small">
          🔒 Next lesson at {fmt(units(next.unlock))} ✨ earned in total (now {fmt(s.lifetime.inspiration)}).
        </div>
      )}
      {tier < 2 && <div class="card muted small">🔒 Masterpieces need better light: the villa's windows (stage 5).</div>}
      <div class="section-title">Your designs ({learned.length})</div>
      {learned.map((a) => (
        <div class="card lesson" key={a.id}>
          <div class="lesson-thumb">
            <ArtSvg id={a.id} />
          </div>
          <div class="grow">
            <div class="card-title">
              {a.name} <span class="chip">×{fmt(a.value)}</span>
            </div>
            <Difficulty a={a} />
            <div class="small muted">Best: {s.games.gallery.best[a.id] ? pct(s.games.gallery.best[a.id]) : 'not painted yet'}</div>
          </div>
        </div>
      ))}
    </>
  );
}

function LessonCard({ a }: { a: ArtDef }) {
  const s = useGame();
  const cost = learnCost(a);
  return (
    <div class="card lesson">
      <div class="lesson-thumb">
        <ArtSvg id={a.id} />
      </div>
      <div class="grow">
        <div class="card-title">
          {a.name} <span class="chip">×{fmt(a.value)}</span>
        </div>
        <div class="muted small">{a.flavor}</div>
        <Difficulty a={a} />
        <BuyButton
          s={s}
          wide
          tutId={`gal-learn-${a.id}`}
          cur="inspiration"
          cost={cost}
          disabled={s.currencies.inspiration.lt(cost)}
          onClick={() =>
            act((st) => {
              if (learn(st, a.id)) toast(`✏️ Learned ${a.name}! Paint it on the Wall.`);
            })
          }
          label="Learn"
        />
      </div>
    </div>
  );
}

function AmitTab() {
  const s = useGame();
  const tier = tierOf(s);
  return (
    <>
      <div class="card">
        <div class="card-head">
          <span class="big-icon">🧑‍🎨</span>
          <div class="grow">
            <div class="card-title">Amit</div>
            <div class="muted small">Paints cute things with a very serious face.</div>
          </div>
        </div>
      </div>
      {AMIT_UPGRADES.filter((u) => u.tier <= tier).map((u) => {
        const level = s.games.gallery.upg[u.id];
        const maxed = level >= u.max;
        const cost = upgradeCost(u.id, level);
        return (
          <div class="card upgrade" key={u.id}>
            <div class="card-head">
              <span class="big-icon">{u.icon}</span>
              <div class="grow">
                <div class="card-title">
                  {u.name}{' '}
                  <span class="count">
                    {level}/{u.max}
                  </span>
                </div>
                <div class="muted small">{u.desc}</div>
              </div>
            </div>
            {maxed ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`gal-upg-${u.id}`}
                cur="inspiration"
                cost={cost}
                disabled={s.currencies.inspiration.lt(cost)}
                onClick={() => act((st) => buyUpgrade(st, u.id))}
                label="Upgrade"
              />
            )}
          </div>
        );
      })}
      {tier < 2 && <div class="card muted small">🔒 Famous Name and an Apprentice arrive with the villa's windows (stage 5).</div>}
    </>
  );
}
