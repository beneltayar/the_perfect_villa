import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { currentTutStep } from '../../content/tutorial';
import { boostLive } from '../../engine/boost';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { globalsReady, upgradesReady } from '../../ui/shopDots';
import { Bar, BuyButton, GameTabs, tut } from '../../ui/common';
import { wakeAudio } from '../../ui/juice';
import { act, gameTab, getState, useGame } from '../../ui/store';
import { FASHION, FX_KEYS, OFFICE, OFFICE_MULT, PLANS, SPAM_TAPS, STK_UPGRADES, TIER_NAMES, packDef, type FxKey } from './config';
import { FRIENDS, GROUP_NAME, INTERNET_LABELS, LEAK_DANIELLA, LEAK_NEWS, PHOTO_STUDIO, QUOTE_LEAK, STOP_IT, STUDIO, TAL_QUOTES, friendOf } from './lines';
import {
  ackLeak,
  aiRate,
  aiTaps,
  autoRate,
  botRate,
  buyFashion,
  buyOffice,
  buyPlan,
  buyUpgrade,
  createSticker,
  handRate,
  isLeaked,
  meterFloor,
  nextFashion,
  nextOffice,
  nextPlan,
  nextSendId,
  nextSticker,
  ownedIds,
  sendDraft,
  spamLive,
  spamMult,
  spamReady,
  spamSec,
  spamSession,
  stickerDef,
  tap,
  tierOf,
  units,
  upgradeCost,
  upgradeMax,
  upgradeShown,
} from './logic';
import type { StickerFx } from './state';
import { StickerArt, leakSlot } from './art/StickerArt';
import { StickerImg, stickerSrc } from './art/StickerImg';
import { Scene } from './tal/Scene';
import { TalSvg, type TalMood } from './tal/TalSvg';
import { isTyping, listenAuto, post, settle, stopTyping, talTypes, useChat, useTyping, type ChatItem } from './ui/chat';
import { DEFAULT_FX, randomFx } from './ui/fx';
import { burstSticker, clearFx, popText } from './ui/fxLayer';
import { drawPhoto, randomPhotoFx } from './ui/photoWarp';
import { RINGERS, botSound, buySound, critSound, leakSound, madeSound, messageSound, ringer, sendSound, setRinger, spamSound, type Ringer } from './ui/sfx';

const COLOR = CURRENCIES.sent.color;
type S = ReturnType<typeof useGame>;

/**
 * Tal's Sticker Factory. Chat is the game: Tal up top in his suit with the spam meter, and below him his
 * phone, where you make stickers and send them. Upgrades holds everything you can buy.
 */
export function StickersView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [string, string, boolean?][] = [
    ['chat', 'Chat'],
    ['upgrades', 'Upgrades', upgradesReady(s, 'stickers')],
    ['global', 'Global', globalsReady(s, 'stickers')],
  ];
  const open = gameTab('stickers', 'chat');
  return (
    <section class="view game stickers" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <div class="game-title">🏭 Tal's Sticker Factory</div>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'stickers'))}
        </div>
      </div>
      {/* On Chat the same line sits in Tal's bar. */}
      {open !== 'chat' && (
        <div class="card row between tight">
          <span class="small muted">
            <RingButton /> <Rates s={s} />
          </span>
        </div>
      )}
      <GameTabs s={s} game="stickers" tabs={tabs} />
      {open === 'chat' && <ChatTab />}
      {open === 'upgrades' && <UpgradesTab />}
      {open === 'global' && <GlobalTab game="stickers" blurb="Global upgrades affect the whole game, not just the factory." />}
    </section>
  );
}

/** What the factory makes a second without you (the Sticker Bot and the AI), and what tapping adds. */
function Rates({ s }: { s: S }) {
  const auto = autoRate(s).add(aiRate(s));
  return (
    <>
      {auto.gt(0) ? `🤖 ${fmt(auto)} 💬/s · ` : ''}
      <span style={{ color: COLOR }} title="Stickers Sent per second, tapping about 3 times a second">
        ✋ {fmt(handRate(s))} 💬/s
      </span>
    </>
  );
}

const RING_ICON: Record<Ringer, string> = { normal: '🔔', vibrate: '📳', silent: '🔕' };
const RING_NAME: Record<Ringer, string> = { normal: 'Sound on', vibrate: 'Vibrate only', silent: 'Silent' };

/** The phone's ringer: sound, vibrate only, silent. `onMode` hears the new mode (the phone shakes on vibrate). */
function RingButton({ onMode }: { onMode?: (mode: Ringer) => void }) {
  const [, setV] = useState(0);
  const mode = ringer();
  return (
    <button
      class="mute-btn"
      title={RING_NAME[mode]}
      aria-label={`Ringer: ${RING_NAME[mode]}. Tap to change.`}
      onClick={() => {
        const next = RINGERS[(RINGERS.indexOf(mode) + 1) % RINGERS.length];
        setRinger(next);
        if (next === 'normal') {
          wakeAudio();
          messageSound();
        }
        onMode?.(next);
        setV((v) => v + 1);
      }}
    >
      {RING_ICON[mode]}
    </button>
  );
}

// ---------------------------------------------------------------- chat

/** The Sticker Bot never draws more than this many stickers a second, however fast it sends. */
const BOT_SHOWN = 5;
/**
 * How long a sticker takes to go out, and a brand-new one to load. Faster Internet cuts both, and
 * once it's fast enough there's nothing to wait for: 0 means it just appears.
 */
const sendSec = (internet: number): number => (internet >= 6 ? 0 : 0.6 * 0.72 ** internet);
const loadSec = (internet: number): number => (internet >= 10 ? 0 : 3 * 0.8 ** internet);

const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const shuffled = <T,>(xs: T[]): T[] =>
  xs
    .map((x) => [Math.random(), x] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, x]) => x);
let quote = 0;
/** Tal's next line (he goes round his three). */
const nextQuote = (): string => TAL_QUOTES[quote++ % TAL_QUOTES.length];

const fxOf = (s: S, id: string): StickerFx | undefined => s.games.stickers.owned[id]?.fx;

function ChatTab() {
  const s = useGame();
  const p = s.games.stickers;
  const live = spamLive(s);

  // The bot's sends and the Spam Session show up on the screen; now and then somebody asks Tal to stop.
  useEffect(() => {
    let acc = 0;
    let beat = 0;
    let nextStop = Date.now() + 40_000 + Math.random() * 30_000;
    const iv = setInterval(() => {
      const st = getState();
      const ids = ownedIds(st);
      if (!ids.length) return;
      const spam = spamLive(st);
      // What goes out by itself: the bot's sends, the AI's taps (two-handed ones too), and a session's flood.
      acc += (Math.min(BOT_SHOWN, botRate(st)) + aiTaps(st) * (1 + st.games.stickers.upg.flex)) * 0.15 + (spam ? 0.9 : 0);
      for (; acc >= 1; acc--) {
        const id = pick(ids);
        post({ k: 'stk', id, fx: fxOf(st, id), auto: true });
      }
      if (spam) {
        const id = pick(ids);
        const src = stickerSrc(id, fxOf(st, id));
        if (src) burstSticker(src);
        // Tal has a line of his own right after a session: a friend's turn waits a while.
        nextStop = Math.max(nextStop, Date.now() + 15_000);
      } else if (Date.now() > nextStop && !isTyping()) {
        nextStop = Date.now() + 50_000 + Math.random() * 40_000;
        const f = pick(FRIENDS);
        post({ k: 'txt', from: f.id, text: pick(STOP_IT[f.id]) });
        messageSound();
        talTypes(nextQuote(), messageSound);
      } else beat = 0;
    }, 150);
    // Every sticker that lands by itself is heard: a soft blip, or the climbing send sound in a session.
    listenAuto(() => (spamLive(getState()) ? sendSound(beat++) : botSound()));
    return () => {
      clearInterval(iv);
      listenAuto(null);
      stopTyping();
      settle();
      clearFx();
    };
  }, []);

  // A second after a Spam Session, Tal sends one of his lines.
  const was = useRef(live);
  useEffect(() => {
    const ended = was.current && !live;
    was.current = live;
    if (!ended) return;
    const t = setTimeout(() => talTypes(nextQuote(), messageSound), 1000);
    return () => clearTimeout(t);
  }, [live]);

  // The leak (it may have happened while away).
  useEffect(() => {
    if (p.leak !== 1) return;
    post({ k: 'sys', text: LEAK_NEWS });
    leakSound();
    talTypes(TAL_QUOTES[QUOTE_LEAK], () => {
      post({ k: 'txt', from: 'daniella', text: LEAK_DANIELLA });
      messageSound();
    });
    act((st) => ackLeak(st));
  }, [p.leak]);

  // The phone is the game: bring all of it into view (above the tutorial card, while there is one).
  const stage = useRef<HTMLDivElement>(null);
  const guided = currentTutStep(s)?.view === 'stickers';
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    el.scrollIntoView({ block: 'end' });
    if (guided) return;
    // On a short screen that would push the Chat / Upgrades / Global tabs under the top bar: keep them in sight.
    const tabs = el.closest('.stickers')?.querySelector('.tabs');
    const bar = document.querySelector('.topbar');
    if (!tabs || !bar) return;
    const hidden = bar.getBoundingClientRect().bottom + 4 - tabs.getBoundingClientRect().top;
    if (hidden > 0) window.scrollBy(0, -hidden);
  }, [guided]);

  // Switched to vibrate: the whole phone buzzes on the table (keeping its tilt).
  const phone = useRef<HTMLDivElement>(null);
  const buzzPhone = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const at = (x: number) => ({ transform: `rotateX(13deg) translateX(${x}px) rotate(${x * 0.17}deg)` });
    phone.current?.animate([at(0), at(-4), at(4), at(-4), at(4), at(0)], { duration: 140, iterations: 5 });
  };

  return (
    <>
      <Hero s={s} onRinger={(mode) => mode === 'vibrate' && buzzPhone()} />
      <div ref={stage} class={'stk-stage' + (guided ? ' guided' : '')}>
        <div
          ref={phone}
          class={'stk-phone' + (live ? ' spam' : '') + (sendSec(p.upg.internet) ? '' : ' fast') + (loadSec(p.upg.internet) ? '' : ' fastest')}
          style={{ '--send': `${sendSec(p.upg.internet)}s`, '--load': `${loadSec(p.upg.internet)}s` }}
        >
          <div class="stk-frame">
            <div class="stk-screen">
              <Feed />
              {p.draft && stickerDef(p.draft) && <Editor key={p.draft} id={p.draft} s={s} />}
              <InputLine s={s} />
              <StickerLine s={s} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/** Tal's faces, in the order a tap on him goes through them; the last one is the avocado. */
const FACES: (TalMood | 'avocado')[] = ['neutral', 'laugh', 'smug', 'shock', 'frenzy', 'avocado'];
let face = 0;

/**
 * Tal, where every game shows its friend: in the suit he bought, in front of that suit's backdrop,
 * with the spam meter. Tap him and he pulls his next face.
 */
function Hero({ s, onRinger }: { s: S; onRinger: (mode: Ringer) => void }) {
  const p = s.games.stickers;
  const b = p.spam;
  const live = boostLive(b);
  const [, redraw] = useState(0);
  const outfit = FASHION[p.fashion].id;
  const now = live ? 'frenzy' : FACES[face];
  let text = `Tap fast to fill it. Full: every send ×${spamMult(s)} for ${spamSec(s)}s.`;
  if (live) text = `Spamming! Every send ×${spamMult(s)} · ${Math.ceil(b.t)}s`;
  else if (b.cd > 0) text = `Tal's thumbs need a break · ${Math.ceil(b.cd)}s`;
  else if (spamReady(s)) text = 'Full! Hit SPAM! on the phone.';
  const floor = meterFloor(s) / SPAM_TAPS;
  const fill = live || b.cd > 0 ? 0 : p.meter / SPAM_TAPS;
  return (
    <div class={`boost-card spam-card stk-hero scene-${outfit}` + (live ? ' live' : '')}>
      <Scene outfit={outfit} />
      <button
        class="stk-tal"
        title="Tap Tal"
        aria-label="Change Tal's face"
        onClick={() => {
          face = (face + 1) % FACES.length;
          redraw((n) => n + 1);
        }}
      >
        <TalSvg key={now} pose={now === 'avocado' ? 'avocado' : p.upg.flex ? 'twohand' : 'typing'} mood={now === 'avocado' ? 'neutral' : now} outfit={outfit} />
      </button>
      {live && (
        <div class="boost-burst" key={b.n}>
          SPAM SESSION!
        </div>
      )}
      <div class="boost-info stk-hero-info">
        <div class="row between">
          <b>Spam meter</b>
          <RingButton onMode={onRinger} />
        </div>
        <span class="small stk-hint">{text}</span>
        <div class="stk-meter">
          <Bar pct={live ? b.t / spamSec(s) : fill} color={live ? '#fde047' : COLOR} />
          {floor > 0 && !live && <i style={{ left: `${floor * 100}%` }} title="Determination" />}
        </div>
        <span class="stk-stats muted">
          <Rates s={s} />
        </span>
      </div>
    </div>
  );
}

/** The chat: Tal's stickers, two to a line, and a message now and then. */
function Feed() {
  const items = useChat();
  const rows: ChatItem[][] = [];
  for (const it of items) {
    const last = rows[rows.length - 1];
    if (last && last[0].row === it.row) last.push(it);
    else rows.push([it]);
  }
  return (
    <div class="stk-feed" aria-live="off">
      <div class="stk-sys">
        <span>{GROUP_NAME}</span>
      </div>
      {rows.map((row) => {
        const it = row[0];
        if (it.k === 'stk') {
          return (
            <div key={it.key} class="stk-pair">
              {row.map(
                (m) =>
                  m.k === 'stk' && (
                    <span key={m.key} class={'stk-msg' + (m.fresh ? ' fresh' : '') + (m.old ? ' old' : '') + (m.gold ? ' gold' : '')}>
                      <StickerImg id={m.id} fx={m.fx} />
                      <i class="stk-meta">
                        {m.gold && '⏩ '}
                        {m.at} <b class="stk-clock">🕓</b>
                        <b class="stk-ticks">✓✓</b>
                      </i>
                    </span>
                  ),
              )}
            </div>
          );
        }
        if (it.k === 'sys') {
          return (
            <div key={it.key} class="stk-sys">
              <span>{it.text}</span>
            </div>
          );
        }
        const friend = it.from === 'tal' ? null : friendOf(it.from);
        return (
          <div key={it.key} class={'stk-row' + (friend ? '' : ' me')}>
            <p>
              {friend && <b style={{ color: CURRENCIES[friend.cur].color }}>{friend.name}</b>}
              {it.text}
              {!friend && <i class="stk-read">{it.at} ✓✓</i>}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/** The studio's little game: presses that smash one button, and the seconds to smash all four. */
const SMASH = 3;
const STUDIO_SEC = 6;
/** How long Save stays asleep once the sliders appear. */
const SAVE_WAIT_MS = 1500;
/** The sticker whose buttons are already smashed, and its sliders: a look at Upgrades mustn't undo that. */
let tuned: { id: string; fx: StickerFx } | null = null;

/**
 * The studio, right in the chat. A new sticker arrives ruined four ways. One button lights up at a
 * time: smash it, then the next, before the time runs out (the clock starts on the first press).
 * Make it and four sliders appear, to ruin it again your own way: a cartoon gets the same four, a
 * leaked photo gets bent (fisheye, skew, blender) under a grid that shows while a slider moves.
 * Save puts it in the pack.
 */
function Editor({ id, s }: { id: string; s: S }) {
  const leaked = isLeaked(id);
  const pack = packDef(stickerDef(id)!.pack);
  // The very first sticker is the tutorial's: no hurry.
  const sec = ownedIds(s).length ? STUDIO_SEC : STUDIO_SEC * 2;
  const [order, setOrder] = useState<FxKey[]>(() => shuffled(FX_KEYS));
  const [hits, setHits] = useState(0);
  const [left, setLeft] = useState(sec);
  const [phase, setPhase] = useState<'smash' | 'late' | 'tune'>(tuned?.id === id ? 'tune' : 'smash');
  const [fx, setFx] = useState<StickerFx>(tuned?.id === id ? tuned.fx : DEFAULT_FX);
  useEffect(() => {
    if (phase === 'tune') tuned = { id, fx };
  }, [phase, fx]);
  // A leaked photo's live preview, with a grid over it for a moment after a slider moves.
  const slot = leakSlot(id);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [grid, setGrid] = useState(false);
  const gridOff = useRef(0);
  const tuning = phase === 'tune';
  // Save wakes up a moment after the smashing ends, so a leftover tap never saves by accident.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!tuning) return;
    const t = setTimeout(() => setArmed(true), SAVE_WAIT_MS);
    return () => clearTimeout(t);
  }, [tuning]);
  useEffect(() => {
    if (leaked && tuning && canvas.current) drawPhoto(canvas.current, slot, fx, grid);
  }, [tuning, fx, grid]);
  useEffect(() => () => clearTimeout(gridOff.current), []);
  const showGrid = () => {
    if (!leaked) return;
    setGrid(true);
    clearTimeout(gridOff.current);
    gridOff.current = window.setTimeout(() => setGrid(false), 900);
  };
  const slide = (k: FxKey, v: number) => {
    setFx((f) => ({ ...f, [k]: v }));
    showGrid();
  };
  const lit = phase === 'smash' ? order[Math.floor(hits / SMASH)] : null;
  const running = phase === 'smash' && hits > 0;
  useEffect(() => {
    if (!running) return;
    const iv = setInterval(() => setLeft((l) => l - 0.1), 100);
    return () => clearInterval(iv);
  }, [running]);
  useEffect(() => {
    if (running && left <= 0) setPhase('late');
  }, [left]);
  /** How ruined each layer still is (0–10): every press on its button fixes a third. */
  const mess = (k: FxKey): number => Math.round(10 * (1 - Math.max(0, Math.min(SMASH, hits - order.indexOf(k) * SMASH)) / SMASH));
  const shown: StickerFx = phase === 'tune' ? fx : { w: mess('w'), a: mess('a'), o: mess('o'), s: mess('s'), seed: 7 };
  const press = (k: FxKey, e: MouseEvent) => {
    wakeAudio();
    if (k !== lit) return;
    const n = hits + 1;
    setHits(n);
    sendSound(n);
    if (n === SMASH * FX_KEYS.length) {
      setPhase('tune');
      madeSound();
      popText(e.clientX, e.clientY - 40, 'SUCCESS!', true);
    } else if (n % SMASH === 0) popText(e.clientX, e.clientY - 40, pick(STUDIO[k].gags));
  };
  const retry = () => {
    setOrder(shuffled(FX_KEYS));
    setHits(0);
    setLeft(sec);
    setPhase('smash');
  };
  const save = () => {
    if (!armed) return;
    wakeAudio();
    if (!act((st) => sendDraft(st, fx))) return;
    tuned = null;
    post({ k: 'stk', id, fx, fresh: true });
    madeSound();
  };
  return (
    <div class={'stk-editor' + tut(s, 'stk-studio')}>
      {/* A leaked photo is blurred and greyed instead: the cartoon filter is drawn for cartoons. */}
      <div class="stk-preview" style={leaked && phase !== 'tune' ? { filter: `blur(${(shown.s + shown.w) / 3}px) grayscale(${shown.o / 10}) contrast(${1 + shown.a / 10})` } : undefined}>
        {leaked && tuning ? <canvas ref={canvas} class="stk-art" width="384" height="384" role="img" aria-label="The sticker, bent by the sliders" /> : <StickerArt id={id} fx={leaked ? undefined : shown} />}
      </div>
      <div class="stk-edit-side">
        <b class="small">
          {pack.icon} {pack.name}: {phase === 'tune' ? '✅ success!' : phase === 'late' ? 'too slow!' : "it's ruined! Smash the lit button."}
        </b>
        {phase === 'smash' && <Bar pct={left / sec} color={left < sec / 3 ? 'var(--danger)' : COLOR} />}
        {phase === 'smash' && (
          <div class="stk-grid">
            {FX_KEYS.map((k) => (
              <button key={k} class={'btn small stk-fix' + (k === lit ? ' lit' : '')} disabled={mess(k) === 0} onClick={(e) => press(k, e)}>
                {STUDIO[k].icon} {STUDIO[k].label}
                {mess(k) === 0 && ' ✓'}
              </button>
            ))}
          </div>
        )}
        {phase === 'late' && (
          <>
            <span class="muted small">The sticker is still ruined. Smash all four before the time runs out.</span>
            <button class="btn small primary" onClick={retry}>
              Try again
            </button>
          </>
        )}
        {phase === 'tune' && (
          <div class="stk-grid">
            {FX_KEYS.map((k) => {
              const name = leaked ? PHOTO_STUDIO[k] : STUDIO[k];
              // A photo's three warps go both ways, with nothing in the middle.
              const twoWay = leaked && k !== 's';
              return (
                <label key={k} class={'stk-slider' + (twoWay ? ' two-way' : '')}>
                  <span>
                    {name.icon} {name.label}
                    {twoWay && fx[k] !== 0 && ` ${fx[k] > 0 ? '+' : ''}${fx[k]}`}
                  </span>
                  <input type="range" min={twoWay ? -10 : 0} max="10" step="1" value={fx[k]} onInput={(e) => slide(k, Number(e.currentTarget.value))} />
                </label>
              );
            })}
          </div>
        )}
        {phase === 'tune' && (
          <div class="stk-edit-btns">
            <button
              class="btn small"
              title="Surprise me"
              aria-label="Random sliders"
              onClick={() => {
                setFx(leaked ? randomPhotoFx() : randomFx());
                showGrid();
              }}
            >
              🎲
            </button>
            <button class={'btn small primary stk-save' + (armed ? tut(s, 'stk-save') : ' waiting')} disabled={!armed} onClick={save}>
              Save to the pack ✓
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** The message box (Tal types his lines here) and the send button, which lights up as SPAM! when the meter is full. */
function InputLine({ s }: { s: S }) {
  const typing = useTyping();
  const p = s.games.stickers;
  const live = spamLive(s);
  const ready = spamReady(s);
  const rest = !live && p.spam.cd > 0;
  return (
    <div class="stk-input">
      <div class={'stk-box' + (typing ? ' typing' : '')}>
        <span>{typing || 'Message'}</span>
      </div>
      <button
        class={'stk-send' + (ready ? ' ready' : live ? ' live' : '')}
        disabled={!ready}
        aria-label={ready ? 'Start a Spam Session' : 'Send'}
        onClick={() => {
          wakeAudio();
          if (act((st) => spamSession(st))) spamSound();
        }}
      >
        {live ? `🔥 ${Math.ceil(p.spam.t)}s` : rest ? `😮‍💨 ${Math.ceil(p.spam.cd)}s` : ready ? <span class="stk-send-word">SPAM!</span> : null}
        {!live && !rest && <span class="stk-send-arrow">➤</span>}
      </button>
    </div>
  );
}

const noMenu = (e: Event) => e.preventDefault();

/** Two squares: New sticker, then the sticker itself. Every press on it sends it and shows another. */
function StickerLine({ s }: { s: S }) {
  const p = s.games.stickers;
  const id = nextSendId(s);
  const streak = useRef({ n: 0, t: 0 });
  const send = (x: number, y: number) => {
    wakeAudio();
    const r = act((st) => tap(st));
    if (!r) return;
    const st = getState();
    post({ k: 'stk', id: r.id, fx: fxOf(st, r.id), gold: r.crit });
    for (const rider of r.flexIds) post({ k: 'stk', id: rider, fx: fxOf(st, rider) });
    popText(x, y - 80, r.crit ? `⏩ Forwarded many times! +${fmt(r.earned)} 💬` : `+${fmt(r.earned)} 💬`, r.crit);
    const now = Date.now();
    streak.current = { n: now - streak.current.t < 600 ? streak.current.n + 1 : 0, t: now };
    if (r.crit) critSound();
    else sendSound(streak.current.n);
  };
  const next = p.draft ? null : nextSticker(s);
  const pack = next && packDef(next.def.pack);
  const poor = !!next && s.currencies.sent.lt(next.cost);
  let note = '';
  if (p.draft) note = 'Finish the new sticker first.';
  else if (!next) note = 'Every sticker made!';
  else if (!next.open && pack) note = `🔒 ${pack.icon} ${pack.name} ${tierOf(s) < pack.tier ? 'opens with the next villa stage.' : `opens at ${fmt(units(pack.at))} 💬 sent.`}`;
  return (
    <div class="stk-line">
      <button
        class={'stk-key stk-new' + tut(s, 'stk-new')}
        disabled={!next || !next.open || poor}
        aria-label="Create a new sticker"
        onClick={() => {
          wakeAudio();
          if (act((st) => createSticker(st))) buySound();
        }}
      >
        <b>{next && !next.open ? '🔒' : next ? '＋' : p.draft ? '⏳' : '✓'}</b>
        <span>{next?.open ? (next.cost.gt(0) ? `${fmt(next.cost)} 💬` : 'New sticker') : pack ? pack.icon : ''}</span>
      </button>
      <button
        class={'stk-key' + tut(s, 'stk-sticker')}
        disabled={!id}
        aria-label="Send a sticker"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          send(e.clientX, e.clientY);
        }}
        onClick={(e) => {
          // Keyboard only: pointers already sent on the way down.
          if (e.detail === 0) {
            const r = e.currentTarget.getBoundingClientRect();
            send(r.left + r.width / 2, r.top);
          }
        }}
        onContextMenu={noMenu}
      >
        {id ? <StickerImg id={id} fx={p.owned[id].fx} /> : <span class="muted small">Your sticker</span>}
        {/* The AI's finger, tapping at his pace. */}
        {id && aiTaps(s) > 0 && (
          <i class="stk-finger" style={{ animationDuration: `${(1 / aiTaps(s)).toFixed(2)}s` }}>
            👆
          </i>
        )}
      </button>
      {note && <span class="stk-note muted small">{note}</span>}
    </div>
  );
}

// ---------------------------------------------------------------- upgrades

function UpgradesTab() {
  const s = useGame();
  const p = s.games.stickers;
  const tier = tierOf(s);
  const plan = nextPlan(s);
  const look = nextFashion(s);
  const off = nextOffice(s);
  const bought = (ok: boolean) => ok && buySound();
  return (
    <>
      <ShopCard
        icon={PLANS[p.plan].icon}
        title={`WhatsApp API: ${PLANS[p.plan].name}`}
        desc={p.plan ? `The Sticker Bot sends ${fmt(botRate(s))} stickers a second for you, even while you're away.` : 'No bot yet: every sticker is sent by hand.'}
      >
        {plan ? (
          <BuyButton s={s} wide cur="sent" cost={plan.cost} disabled={s.currencies.sent.lt(plan.cost)} onClick={() => bought(act((st) => buyPlan(st)))} label={`${PLANS[plan.i].name} ${PLANS[plan.i].icon} (${PLANS[plan.i].rate}/s)`} />
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      <ShopCard icon={FASHION[p.fashion].icon} title={`Bolder Fashion Choices: ${FASHION[p.fashion].name}`} desc={`Every send ×${FASHION[p.fashion].mult}. Every suit comes with its own backdrop.`}>
        {!look ? (
          <div class="maxed">MAX</div>
        ) : look.tier > tier ? (
          <div class="muted small">
            🔒 {FASHION[look.i].icon} {FASHION[look.i].name} arrives with the next villa stage.
          </div>
        ) : (
          <BuyButton s={s} wide cur="sent" cost={look.cost} disabled={s.currencies.sent.lt(look.cost)} onClick={() => bought(act((st) => buyFashion(st)))} label={`${FASHION[look.i].name} ${FASHION[look.i].icon} (×${FASHION[look.i].mult})`} />
        )}
      </ShopCard>
      <ShopCard
        icon="📎"
        title={`Office Supplies for Daniella Corp ${p.office}/${OFFICE.length}`}
        desc={`More protection from the law, so the stickers can get more offensive. Every send ×${OFFICE_MULT} per level, and Daniella's Law Firm earns ×${OFFICE_MULT} too.`}
      >
        {!off ? (
          <div class="maxed">MAX</div>
        ) : off.tier > tier ? (
          <div class="muted small">
            🔒 {OFFICE[p.office].icon} {OFFICE[p.office].name} arrives with the next villa stage.
          </div>
        ) : (
          <BuyButton s={s} wide cur="sent" cost={off.cost} disabled={s.currencies.sent.lt(off.cost)} onClick={() => bought(act((st) => buyOffice(st)))} label={`${OFFICE[p.office].name} ${OFFICE[p.office].icon}`} />
        )}
      </ShopCard>
      {STK_UPGRADES.filter((u) => upgradeShown(s, u.id)).map((u) => {
        const level = p.upg[u.id];
        const max = upgradeMax(s, u.id);
        const cost = upgradeCost(u.id, level);
        return (
          <ShopCard key={u.id} icon={u.icon} title={`${u.name} ${level}/${u.max}`} chip={u.id === 'internet' ? INTERNET_LABELS[level] : undefined} desc={u.desc}>
            {level >= u.max ? (
              <div class="maxed">MAX</div>
            ) : level >= max ? (
              <div class="muted small">🔒 The next level arrives with the next villa stage.</div>
            ) : (
              <BuyButton s={s} wide cur="sent" cost={cost} disabled={s.currencies.sent.lt(cost)} onClick={() => bought(act((st) => buyUpgrade(st, u.id)))} label="Upgrade" />
            )}
          </ShopCard>
        );
      })}
      {tier < 2 && <div class="card muted small">🔒 The Sticker Antenna and Broadcast Lists arrive with the next villa stage.</div>}
    </>
  );
}

function ShopCard({ icon, title, chip, desc, children }: { icon: string; title: string; chip?: string; desc: string; children: ComponentChildren }) {
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{icon}</span>
        <div class="grow">
          <div class="card-title">
            {title}
            {chip && <span class="chip">{chip}</span>}
          </div>
          <div class="muted small">{desc}</div>
        </div>
      </div>
      {children}
    </div>
  );
}
