import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { milestoneMult } from '../../content/balance';
import { D } from '../../engine/decimal';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { act, setUi, toast, useGame } from '../../ui/store';
import { OUTLINE, type Pt } from './art';
import { ArtSvg, StrokePath, pathD } from './ArtSvg';
import { MASTER_Q, artDef } from './config';
import { fanfare, lineSound, setSound, soundOn, sparkleSound, wakeAudio } from '../../ui/juice';
import { hang, lightsMult, paintingUnits, tolerance } from './logic';
import { PERFECT, distToLine, length, scorePainting, scoreStroke } from './trace';

const pct = (q: number) => `${Math.floor(q * 100)}%`;

/** How a single line went. */
const RATINGS = [
  { min: 0.97, text: 'PERFECT!', color: '#facc15', icon: '⭐' },
  { min: 0.85, text: 'Great!', color: '#c084fc', icon: '💜' },
  { min: 0.7, text: 'Good', color: '#60a5fa', icon: '💙' },
  { min: 0, text: 'Wobbly…', color: '#f87171', icon: '💔' },
];
const ratingOf = (sc: number) => RATINGS.findIndex((r) => sc >= r.min);

const GRADES = [
  { min: 0.97, g: 'S', color: '#facc15' },
  { min: 0.9, g: 'A', color: '#c084fc' },
  { min: 0.8, g: 'B', color: '#60a5fa' },
  { min: 0.65, g: 'C', color: '#4ade80' },
  { min: 0, g: 'D', color: '#f87171' },
];
const gradeOf = (q: number) => GRADES.find((x) => q >= x.min)!;

const AMIT_SAYS: Record<string, string[]> = {
  S: ['Sugoi!! I have nothing left to teach you.', 'Kawaii level: illegal.', 'Frame it twice. No, three times.'],
  A: ['So cute I might cry.', 'Collectors are going to fight over this.', 'Very kawaii. Very sellable.'],
  B: ['Cute! A little wobbly, but cute.', 'That one has charm.', 'Good! Now do it again, but better.'],
  C: ['It has… personality.', 'Abstract. I respect it.', 'Your hand was shaking. Too much coffee?'],
  D: ['Is that… a potato?', 'Bold choice. Wrong, but bold.', "Let's never speak of this."],
};

/** Ink colour by how close the pen is: 0 inside the glow, 1 close enough, 2 off the line. */
const INK = ['#f59e0b', '#7c3aed', '#ef4444'];
const CONFETTI = ['✨', '💖', '⭐', '🌸', '💜', '🎉'];

interface InkPt {
  p: Pt;
  c: number;
}
interface Spark {
  id: number;
  x: number;
  y: number;
}

let uid = 0;

/** The easel: trace each line of the design, in order. */
export function Easel({ frame, art }: { frame: number; art: string }) {
  const s = useGame();
  const a = artDef(art);
  const strokes = a.drawing.strokes;
  const tol = tolerance(s, a);
  const perfect = tol * PERFECT;
  const svg = useRef<SVGSVGElement>(null);
  const [inks, setInks] = useState<Pt[][]>([]);
  const [scores, setScores] = useState<number[]>([]);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [pop, setPop] = useState<{ id: number; r: number; x: number; y: number; combo: number } | null>(null);
  const [sound, setSoundState] = useState(soundOn());
  // The line being drawn lives in a ref so fast pointer events never see a stale copy.
  const ink = useRef<InkPt[] | null>(null);
  const sparks = useRef<Spark[]>([]);
  const lastSpark = useRef<Pt | null>(null);
  const [, redraw] = useState(0);
  const cur = ink.current;
  const k = inks.length;
  const done = k >= strokes.length;
  const q = scorePainting(
    strokes.map((st) => st.pts),
    scores,
  );
  const grade = gradeOf(q);
  const f = s.games.gallery.frames[frame];

  useEffect(() => {
    if (done) fanfare(grade.g);
  }, [done]);
  const says = useMemo(() => {
    const lines = AMIT_SAYS[grade.g];
    return lines[Math.floor(Math.random() * lines.length)];
  }, [done, grade.g]);

  const toPt = (e: PointerEvent): Pt => {
    const r = svg.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };
  const closeness = (p: Pt): number => {
    const d = distToLine(p, strokes[k].pts);
    return d <= perfect ? 0 : d <= tol ? 1 : 2;
  };
  const down = (e: PointerEvent) => {
    if (done) return;
    wakeAudio();
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      /* not a live pointer: drawing still works inside the canvas */
    }
    const p = toPt(e);
    ink.current = [{ p, c: closeness(p) }];
    sparks.current = [];
    lastSpark.current = p;
    redraw((n) => n + 1);
  };
  const move = (e: PointerEvent) => {
    const line = ink.current;
    if (!line) return;
    const p = toPt(e);
    const last = line[line.length - 1].p;
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.4) return;
    const c = closeness(p);
    line.push({ p, c });
    // Sparkles trail the pen while it stays in the glow.
    const ls = lastSpark.current;
    if (c === 0 && (!ls || Math.hypot(p[0] - ls[0], p[1] - ls[1]) > 5)) {
      sparks.current = [...sparks.current.slice(-14), { id: ++uid, x: p[0], y: p[1] }];
      lastSpark.current = p;
      if (sound) sparkleSound();
    }
    redraw((n) => n + 1);
  };
  const up = () => {
    const line = ink.current;
    if (!line) return;
    ink.current = null;
    redraw((n) => n + 1);
    const pts = line.map((x) => x.p);
    if (length(pts) < 1.5) return;
    const sc = scoreStroke(strokes[k].pts, pts, tol);
    const r = ratingOf(sc);
    const nextCombo = r <= 1 ? combo + 1 : 0;
    setInks((xs) => [...xs, pts]);
    setScores((xs) => [...xs, sc]);
    setCombo(nextCombo);
    setBest((b) => Math.max(b, nextCombo));
    const end = pts[pts.length - 1];
    setPop({ id: ++uid, r, x: end[0], y: end[1], combo: nextCombo });
    lineSound(r, nextCombo);
  };
  const redo = () => {
    setInks(inks.slice(0, -1));
    setScores(scores.slice(0, -1));
    setCombo(0);
    setPop(null);
  };
  const restart = () => {
    setInks([]);
    setScores([]);
    setCombo(0);
    setBest(0);
    setPop(null);
  };
  const close = () => setUi({ galEasel: null });
  const toggleSound = () => {
    setSound(!sound);
    setSoundState(!sound);
  };

  const level = f?.level ?? 1;
  const rateOf = (artId: string, quality: number) =>
    D(paintingUnits(s, artId, quality) * level * milestoneMult(level) * lightsMult(s)).mul(incomeMult(s, 'gallery'));
  const newRate = rateOf(art, q);
  const oldRate = f?.art ? rateOf(f.art, f.q) : D(0);

  // Ink as runs of one colour, so the line shows where it strayed.
  const runs: { c: number; pts: Pt[] }[] = [];
  for (const x of cur ?? []) {
    const run = runs[runs.length - 1];
    if (run && run.c === x.c) run.pts.push(x.p);
    else runs.push({ c: x.c, pts: run ? [run.pts[run.pts.length - 1], x.p] : [x.p] });
  }
  const tip = cur?.[cur.length - 1];

  return (
    <div class="modal-backdrop easel-backdrop">
      <div class="modal easel">
        <div class="row between tight">
          <b>
            {a.icon} {a.name}
          </b>
          <span class="row gap-s">
            {combo >= 2 && !done && (
              <span class="combo-chip" key={combo}>
                🔥 ×{combo}
              </span>
            )}
            <span class="muted small">{done ? 'Finished!' : `Line ${k + 1}/${strokes.length}`}</span>
            <button class="btn small ghost icon-btn" onClick={toggleSound} aria-label={sound ? 'Mute' : 'Sound on'}>
              {sound ? '🔊' : '🔇'}
            </button>
          </span>
        </div>
        <div class="easel-progress">
          {strokes.map((_, j) => (
            <span key={j} class={'pip' + (j === k && !done ? ' now' : '')} style={j < k ? { background: RATINGS[ratingOf(scores[j])].color } : undefined} />
          ))}
        </div>
        <div class="easel-stage">
          {done ? (
            <>
              <ArtSvg id={art} cls="easel-canvas reveal" />
              <div class="confetti">
                {Array.from({ length: grade.g === 'D' ? 0 : grade.g === 'C' ? 10 : 26 }, (_, i) => {
                  const ang = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
                  const dist = 90 + Math.random() * 90;
                  return (
                    <span
                      key={i}
                      style={{
                        '--dx': `${Math.cos(ang) * dist}px`,
                        '--dy': `${Math.sin(ang) * dist - 40}px`,
                        '--r': `${Math.random() * 540 - 270}deg`,
                        animationDelay: `${Math.random() * 0.15}s`,
                      }}
                    >
                      {CONFETTI[i % CONFETTI.length]}
                    </span>
                  );
                })}
              </div>
              <div class="grade-stamp" style={{ '--g': grade.color }}>
                {grade.g}
              </div>
            </>
          ) : (
            <svg ref={svg} viewBox="0 0 100 100" class="easel-canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <rect width="100" height="100" fill={a.drawing.bg} />
              {strokes.map((st, j) =>
                j > k ? <path key={`g${j}`} d={pathD(st.pts, st.closed)} fill="none" stroke="#0002" stroke-width="0.8" stroke-dasharray="1.5 1.5" /> : null,
              )}
              {/* Finished lines ink in with their colours, so the picture comes alive as you go. */}
              {strokes.slice(0, k).map((st, j) => (
                <StrokePath key={`d${j}`} st={st} cls="inked" />
              ))}
              <path
                class="glow"
                d={pathD(strokes[k].pts, strokes[k].closed)}
                fill="none"
                stroke="#a78bfa"
                stroke-opacity="0.32"
                stroke-width={perfect * 2}
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path d={pathD(strokes[k].pts, strokes[k].closed)} fill="none" stroke="#7c3aed" stroke-width="0.9" stroke-dasharray="2 1.5" class="march" />
              {!cur && <circle class="start-dot" cx={strokes[k].pts[0][0]} cy={strokes[k].pts[0][1]} r="2.2" fill="#22c55e" stroke="#fff" stroke-width="0.6" />}
              {runs.map((r, j) => (
                <path key={`r${j}`} d={pathD(r.pts)} fill="none" stroke={INK[r.c]} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              ))}
              {sparks.current.map((sp) => (
                <text key={sp.id} class="spark" x={sp.x} y={sp.y} font-size="5" text-anchor="middle" dominant-baseline="middle">
                  ✦
                </text>
              ))}
              {tip && <circle class="pen-tip" cx={tip.p[0]} cy={tip.p[1]} r="2.6" fill={INK[tip.c]} stroke="#fff" stroke-width="0.7" />}
              {k === 0 && !cur && (
                <text x="50" y="96" font-size="3.6" text-anchor="middle" fill={OUTLINE} opacity="0.55">
                  Start at the green dot ✦ stay in the glow
                </text>
              )}
            </svg>
          )}
          {pop && !done && (
            <div
              key={pop.id}
              class="line-pop"
              style={{ left: `${Math.min(80, Math.max(20, pop.x))}%`, top: `${Math.min(85, Math.max(10, pop.y))}%`, color: RATINGS[pop.r].color }}
            >
              {RATINGS[pop.r].text}
              {pop.combo >= 2 && <small>combo ×{pop.combo}</small>}
            </div>
          )}
        </div>
        {!done && (
          <div class="row gap">
            <button class="btn grow" disabled={k === 0} onClick={redo}>
              ↩️ Redo line
            </button>
            <button class="btn ghost grow" onClick={close}>
              Put the brush down
            </button>
          </div>
        )}
        {done && (
          <>
            <div class="easel-score">
              <CountUp to={q} />
              {q >= MASTER_Q && <span> ⭐ Masterwork</span>}
            </div>
            <div class="line-icons">
              {scores.map((sc, j) => (
                <span key={j} style={{ animationDelay: `${0.4 + j * 0.05}s` }}>
                  {RATINGS[ratingOf(sc)].icon}
                </span>
              ))}
              {best >= 3 && <span class="muted small"> best combo ×{best}</span>}
            </div>
            <div class="amit-says">
              <span class="big-icon">🧑‍🎨</span>
              <span class="bubble">{says}</span>
            </div>
            <div class="small center">
              Worth <b class="accent">{fmt(newRate)} ✨/s</b> in this frame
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
                    setUi({ galEasel: null, galFresh: frame });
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

/** The score ticks up like a slot machine. */
function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const x = Math.min(1, (t - start) / 900);
      setV(to * (1 - (1 - x) ** 3));
      if (x < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span>{pct(v)}</span>;
}
