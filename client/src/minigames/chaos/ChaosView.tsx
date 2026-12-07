import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { nextMilestone } from '../../content/balance';
import { CURRENCIES } from '../../content/roster';
import { currentTutStep } from '../../content/tutorial';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { GameTitle } from '../../ui/HowTo';
import { BuyButton, GameTabs, tut } from '../../ui/common';
import { setSound, soundOn, wakeAudio } from '../../ui/juice';
import { globalsReady, upgradesReady } from '../../ui/shopDots';
import { act, gameTab, getState, useGame } from '../../ui/store';
import { ARENAS, BULK, CHANNEL, CHANNEL_MULT, CHAOS_UPGRADES, FIRE_PAD, ITEMS, PCT_STEP, TIER_NAMES, TIV, WORD, WORD_MULT, type ItemDef } from './config';
import { ARENA_TEXT, arenaLines, BULK_TEXT, CHANNEL_TEXT, GLOBAL_BLURB, IDAN_LINES, LINE_EVERY, SESSION_ARENA, SESSION_COMMON, SPAM_AGAIN, SPAM_LINES, SPAM_OWN, STORES, TIV_TEXT, UPG_TEXT, WORDS, itemName } from './lines';
import {
  autoOrder,
  autoRate,
  buyArena,
  buyBulk,
  buyChannel,
  buyServing,
  buyTiv,
  buyUpgrade,
  buyWord,
  deliverySec,
  fillPresses,
  findItem,
  fireLive,
  fireMult,
  handRate,
  itemDef,
  itemRate,
  left,
  nextArena,
  nextBulk,
  nextChannel,
  nextItem,
  nextTiv,
  nextWord,
  ownedIds,
  press,
  ranOut,
  rateNow,
  reorder,
  servingCost,
  servingCount,
  servingMult,
  servingOpen,
  servingPct,
  shelfSec,
  speed,
  tierOf,
  upgradeCost,
  upgradeMax,
  upgradeShown,
  type NextRung,
} from './logic';
import { Find } from './Find';
import { FridgeArt, Magnet, RoomArt } from './art/Fridge';
import { Idan } from './art/Idan';
import { ItemArt } from './art/ItemArt';
import { Flames, Plane, Surge, Thumb, Wave } from './art/Phone';
import { Scene } from './art/Scene';
import { clearFx, popText } from './ui/fx';
import { buySound, chatSound, deliverySound, emptySound, fireOutSound, lineSound, munchSound, outSound, pressSound, sessionSound, whipSound } from './ui/sfx';

const COLOR = CURRENCIES.chaos.color;
type S = ReturnType<typeof useGame>;

/**
 * Idan's Chaos Factory. Fridge is the game: Idan in his arena, and under him his kitchen: the open
 * fridge he eats his way through, and the phone with the Send button. Upgrades holds everything else you can buy.
 */
export function ChaosView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [string, string, boolean?][] = [
    ['fridge', 'Fridge'],
    ['upgrades', 'Upgrades', upgradesReady(s, 'chaos')],
    ['global', 'Global', globalsReady(s, 'chaos')],
  ];
  const open = gameTab('chaos', 'fridge');
  return (
    <section class="view game chaos" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="chaos">👾 Idan's Chaos Factory</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'chaos'))}
        </div>
      </div>
      {/* On Fridge the rate is in Idan's corner. */}
      {open !== 'fridge' && (
        <div class="card row between tight">
          <span class="small muted">
            <MuteButton /> <Rates s={s} />
          </span>
        </div>
      )}
      <GameTabs s={s} game="chaos" tabs={tabs} />
      {open === 'fridge' && <FridgeTab />}
      {open === 'upgrades' && <UpgradesTab />}
      {open === 'global' && <GlobalTab game="chaos" blurb={GLOBAL_BLURB} />}
    </section>
  );
}

function MuteButton() {
  const [, setV] = useState(0);
  return (
    <button
      class="mute-btn"
      title={soundOn() ? 'Sound on' : 'Sound off'}
      aria-label={soundOn() ? 'Sound on. Tap to mute.' : 'Sound off. Tap to unmute.'}
      onClick={() => {
        setSound(!soundOn());
        setV((v) => v + 1);
      }}
    >
      {soundOn() ? '🔊' : '🔇'}
    </button>
  );
}

/** What the fridge earns a second with nobody there, and with every shelf kept stocked and the button on fire. */
function Rates({ s }: { s: S }) {
  const auto = autoRate(s);
  return (
    <>
      {auto.gt(0) ? `🤖 ${fmt(auto)} 👾/s · ` : ''}
      <span style={{ color: COLOR }} title="Chaos per second with every shelf stocked and the Send button on fire">
        🔥 {fmt(handRate(s))} 👾/s
      </span>
    </>
  );
}

// ---------------------------------------------------------------- fridge

const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const noMenu = (e: Event) => e.preventDefault();

function FridgeTab() {
  const s = useGame();
  const p = s.games.chaos;
  const fire = fireLive(s);

  // Idan's line, every so many presses.
  const [line, setLine] = useState<string | null>(null);
  const lineT = useRef(0);
  const onPress = (presses: number) => {
    if (presses % LINE_EVERY !== 0) return;
    setLine(pick(IDAN_LINES));
    lineSound();
    clearTimeout(lineT.current);
    lineT.current = window.setTimeout(() => setLine(null), 2600);
  };

  // Idan eating is heard (softly), a shelf running out too, and what he made is seen now and then.
  const hero = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let out = ITEMS.filter((d) => ranOut(getState(), d.id)).length;
    let hot = fireLive(getState());
    let n = 0;
    const iv = setInterval(() => {
      const st = getState();
      if (hot && !fireLive(st)) fireOutSound();
      hot = fireLive(st);
      if (st.games.chaos.draft) return;
      const now = ITEMS.filter((d) => ranOut(st, d.id)).length;
      if (now > out) outSound();
      out = now;
      const rate = rateNow(st);
      if (rate.lte(0)) return;
      // He's heard eating only while nobody is hammering the phone.
      if (++n % 3 === 0 && !hot && st.games.chaos.juice < 0.05) munchSound();
      if (n % 4) return;
      const r = hero.current?.querySelector('.chs-idan')?.getBoundingClientRect();
      if (r && r.bottom > 0 && r.top < innerHeight) popText(r.left + r.width * 0.5, r.top + r.height * 0.78, `+${fmt(rate)} 👾`, fireLive(st));
    }, 300);
    return () => {
      clearInterval(iv);
      clearTimeout(lineT.current);
      clearFx();
    };
  }, []);

  // What the eye is on, the fridge or the phone: the other goes soft, as it would through a camera.
  // A touch moves it (and still does what it touched).
  const [focus, setFocus] = useState<'fridge' | 'phone'>('fridge');
  const step = currentTutStep(s);
  useEffect(() => {
    if (step?.id === 'chaos-spam') setFocus('phone');
  }, [step?.id]);

  // The stage is the game: bring all of it into view (above the tutorial card, while there is one).
  const stage = useRef<HTMLDivElement>(null);
  const guided = step?.view === 'chaos';
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    el.scrollIntoView({ block: 'end' });
    if (guided) return;
    // On a short screen that would push things under the top bar. Keep the title (and its "?") in
    // sight when there's room for it above the nav, and the Fridge / Upgrades / Global tabs in any case.
    const root = el.closest('.chaos');
    const bar = document.querySelector('.topbar');
    if (!root || !bar) return;
    const top = bar.getBoundingClientRect().bottom + 4;
    const below = (sel: string): number => {
      const part = root.querySelector(sel);
      return part ? top - part.getBoundingClientRect().top : 0;
    };
    const nav = document.querySelector('nav');
    const room = nav ? nav.getBoundingClientRect().top - el.getBoundingClientRect().bottom : 0;
    const forHead = below('.game-head');
    const up = forHead > 0 && forHead <= room ? forHead : below('.tabs');
    if (up > 0) window.scrollBy(0, -up);
  }, [guided, !!p.draft]);

  return (
    <>
      <div ref={stage} class={'chs-stage' + (guided ? ' guided' : '') + (fire ? ' fire' : '') + (p.draft ? ' hunting' : '') + (servingOpen(s) ? ' serving' : '')}>
        <div ref={hero} class="chs-hero-wrap">
          <Hero s={s} line={line} />
        </div>
        <div class={'chs-floor f-' + focus}>
          <RoomArt />
          <Fridge s={s} onFocus={() => setFocus('fridge')} />
          <Phone s={s} onPress={onPress} onFocus={() => setFocus('phone')} />
        </div>
        {p.draft && itemDef(p.draft) && <Find key={p.draft} id={p.draft} s={s} />}
      </div>
      {servingOpen(s) && <Serving s={s} />}
    </>
  );
}

/** Every arena bought: from then on a tap on the backdrop picks which one is on show. */
const allArenas = (s: S): boolean => s.games.chaos.arena >= ARENAS.length - 1;
/** The arena on show: the newest one, or once all are bought, the one picked. Only the look changes, never the pay. */
const shownArena = (s: S) => {
  const p = s.games.chaos;
  return ARENAS[allArenas(s) && p.look != null ? Math.min(Math.max(0, p.look), p.arena) : p.arena].id;
};

/**
 * Idan, where every game shows its friend: in front of his arena's backdrop, dressed for it, with
 * the blood pressure of whoever he is arguing with (it follows the Send button), and under it what
 * the fridge is making and what that is multiplied by: ×1, or the fire's ×2 and up.
 */
function Hero({ s, line }: { s: S; line: string | null }) {
  const p = s.games.chaos;
  const fire = fireLive(s);
  const arena = shownArena(s);
  const text = ARENA_TEXT[arena];
  const fill = fire ? 1 : p.juice;
  const rate = rateNow(s);
  const mult = fire ? fireMult(s) : 1;
  const pick = allArenas(s);
  // Every arena bought: a tap on the backdrop (not on the gauge or the mute button) shows the next one.
  const switchArena = (e: MouseEvent) => {
    if (!pick || (e.target as Element).closest('.chs-hero-info, button')) return;
    wakeAudio();
    let to = 0;
    act((st) => {
      const c = st.games.chaos;
      to = c.look = ((c.look ?? c.arena) + 1) % ARENAS.length;
    });
    whipSound();
    const t = ARENA_TEXT[ARENAS[to].id];
    popText(e.clientX, e.clientY - 30, `${t.icon} ${t.name}`);
  };
  return (
    <div class={`chs-hero arena-${arena}` + (fire ? ' live' : '') + (pick ? ' pick' : '')} title={pick ? 'Tap the backdrop to switch arenas' : undefined} onClick={switchArena}>
      <Scene arena={arena} />
      <div class="chs-idan">
        <Idan arena={arena} mood={fire ? 'shout' : rate.gt(0) ? 'chew' : 'calm'} />
      </div>
      {line && (
        <div class="chs-bubble" key={`line${Math.floor(p.presses / LINE_EVERY)}`}>
          {line}
        </div>
      )}
      {fire && (
        <div class="chs-burst" key={`fire${p.fires}`}>
          LAHATZ-DAM!
        </div>
      )}
      <span class="chs-chip">
        {text.icon} {text.name}
      </span>
      <div class="chs-hero-info">
        <span class="chs-target">
          <b>🩸 Blood pressure</b> <i>{text.target.replace(/^The /, 'the ')}</i>
        </span>
        {/* The gauge is a glass tube, and it fills with blood as the Send button does with juice. Its reading sits beside it. */}
        <div class="chs-target-row">
          <div class={'chs-gauge' + (fire ? ' hot' : '')} style={{ '--j': fill, '--f': fire ? p.fire / FIRE_PAD : 0 }}>
            <span class="chs-blood">
              <Surge />
              <i class="chs-bub u1" />
              <i class="chs-bub u2" />
              <i class="chs-bub u3" />
            </span>
            <i class="chs-fuse" />
            <i class="chs-glass" />
          </div>
          <span class="chs-bp">
            {Math.round(120 + 80 * fill)}/{Math.round(80 + 50 * fill)}
          </span>
        </div>
        <div class="chs-rate">
          <MuteButton />
          <b>{fmt(rate.div(mult))} 👾/s</b>
          <span class={'chs-x' + (fire ? ' hot' : '')} key={mult} title="What the Send button multiplies it by">
            {fire ? '🔥' : ''}×{mult}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Where each item stands, in percent of the fridge's box (see art/Fridge.tsx): the drinks in the
 * door, the rest on the shelves, and nothing quite lined up (`dx` nudges it sideways, `sc` is its
 * size, `rot` its lean).
 */
const SPOT: Record<string, { l: number; t: number; w: number; h: number; dx?: number; sc?: number; rot?: number; door?: boolean }> = {
  pro25: { l: 3, t: 21, w: 27, h: 23.5, sc: 0.94, rot: -3, door: true },
  pro40: { l: 3, t: 46.5, w: 27, h: 23.5, rot: 2, door: true },
  monster: { l: 3, t: 71.5, w: 27, h: 23, sc: 0.95, rot: -2, door: true },
  achla: { l: 34, t: 25.2, w: 30, h: 21.3, dx: -2, rot: -4 },
  challah: { l: 64, t: 25.2, w: 31, h: 21.3, dx: 2, sc: 1.1, rot: 3 },
  halva: { l: 34, t: 47.8, w: 32, h: 22.6, dx: 3, sc: 1.08, rot: -2 },
  supps: { l: 66, t: 47.8, w: 29, h: 22.6, dx: -1, sc: 0.96, rot: 4 },
  cheesecake: { l: 34, t: 71.6, w: 31, h: 21, dx: -3, sc: 1.05, rot: -3 },
  goldhummus: { l: 65, t: 71.6, w: 30, h: 21, dx: 1, sc: 1.1 },
};
const spot = (id: string) => {
  const q = SPOT[id];
  return q ? { left: `${q.l}%`, top: `${q.t}%`, width: `${q.w}%`, height: `${q.h}%`, '--dx': `${q.dx ?? 0}px`, '--sc': q.sc ?? 1, '--rot': `${q.rot ?? 0}deg` } : {};
};

/** The last item is a secret until it stands in the fridge. */
const shownName = (s: S, d: ItemDef): string => (d.gold && !s.games.chaos.owned[d.id] ? '???' : itemName(d.id, s.games.chaos.word));

/**
 * The fridge, standing open: nine places, in the door and on three shelves. Idan eats what's there
 * by himself; a place that ran out is tapped to reorder; the next item's shape is where it is bought.
 */
function Fridge({ s, onFocus }: { s: S; onFocus: () => void }) {
  const p = s.games.chaos;
  const next = p.draft ? null : nextItem(s);
  const poor = !!next && s.currencies.chaos.lt(next.cost);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    if (!sel) return;
    const t = setTimeout(() => setSel(null), 3500);
    return () => clearTimeout(t);
  }, [sel]);
  const selDef = sel && p.owned[sel] ? itemDef(sel) : undefined;
  let note: ComponentChildren;
  if (selDef)
    note = (
      <>
        <b>{itemName(selDef.id, p.word)}</b> {fmt(itemRate(s, selDef))} 👾/s · lasts {Math.round(shelfSec(s, selDef))}s
      </>
    );
  else if (p.draft) note = `Looking for ${itemName(p.draft, p.word)}…`;
  else if (!next) note = servingOpen(s) ? 'Full! Pump up the Protein per Serving.' : 'Full! Buy out Upgrades and Global for what comes next.';
  else if (!next.open) note = `🔒 ${shownName(s, next.def)}: next villa stage.`;
  else
    note = (
      <>
        Next: <b>{shownName(s, next.def)}</b> {STORES[next.def.store].icon}
        {poor && <> · {fmt(next.cost)} 👾</>}
      </>
    );
  return (
    <div class="chs-fridge" onPointerDown={onFocus}>
      <FridgeArt />
      <div class="chs-note">
        <Magnet />
        <span>{note}</span>
      </div>
      <div class="chs-shelves">
        {ITEMS.map((d) =>
          p.owned[d.id] ? (
            <Shelf key={d.id} s={s} d={d} sel={sel === d.id} onSel={() => setSel(d.id)} />
          ) : // No food you can't press: an empty place shows only the item being looked for, and the next one once it can be bought.
          p.draft === d.id || (next?.def.id === d.id && next.open && !poor) ? (
            <Gap key={d.id} s={s} d={d} next={next?.def.id === d.id ? next : null} />
          ) : null,
        )}
      </div>
    </div>
  );
}

/** One item in the fridge: it's eaten in front of you, and when it's gone a tap brings more. */
function Shelf({ s, d, sel, onSel }: { s: S; d: ItemDef; sel: boolean; onSel: () => void }) {
  const p = s.games.chaos;
  const f = left(s, d.id);
  const out = ranOut(s, d.id);
  const wait = p.wait[d.id] ?? 0;
  const name = itemName(d.id, p.word);
  const tap = (el: HTMLElement) => {
    wakeAudio();
    if (!out) return onSel();
    if (!act((st) => reorder(st, d.id))) return;
    deliverySound();
    const r = el.getBoundingClientRect();
    popText(r.left + r.width / 2, r.top + 6, 'Restocked!');
    if (!calm()) el.animate([{ transform: 'scale(0.8)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  };
  return (
    <button
      class={'chs-slot owned' + (SPOT[d.id]?.door ? ' door' : '') + (d.gold ? ' gold' : '') + (out ? ' out chs-out' + tut(s, 'chs-out') : '') + (sel ? ' sel' : '')}
      style={spot(d.id)}
      aria-label={out ? `${name}: ran out. Tap to reorder.` : `${name}: ${Math.round(f * 100)}% left`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        tap(e.currentTarget);
      }}
      onClick={(e) => {
        // Keyboard only: pointers already did it on the way down.
        if (e.detail === 0) tap(e.currentTarget);
      }}
      onContextMenu={noMenu}
    >
      <span class="chs-lean">
        <span class={'chs-food' + (out ? '' : ' eating')} style={{ '--i': ITEMS.indexOf(d) }}>
          <ItemArt id={d.id} shadow={out} />
          {!out && f < 0.75 && <i class="chs-bite b1" />}
          {!out && f < 0.5 && <i class="chs-bite b2" />}
          {!out && f < 0.25 && <i class="chs-bite b3" />}
        </span>
      </span>
      {out ? (
        autoOrder(s) ? (
          <span class="chs-tag wait">
            🛒 {Math.max(1, Math.ceil(wait || deliverySec(s)))}s
          </span>
        ) : (
          <span class="chs-tag order">RESTOCK</span>
        )
      ) : (
        <span class={'chs-timer' + (f < 0.25 ? ' low' : '')}>
          <i style={{ width: `${f * 100}%` }} />
        </span>
      )}
    </button>
  );
}

/** A place in the fridge with nothing on it yet: the item being looked for, or the next one, glowing, with its price. */
function Gap({ s, d, next }: { s: S; d: ItemDef; next: ReturnType<typeof nextItem> }) {
  const p = s.games.chaos;
  const can = !!next;
  let tag = '';
  if (p.draft === d.id) tag = '🔎';
  else if (next) tag = next.cost.gt(0) ? `NEW! ${fmt(next.cost)}` : 'NEW! FREE';
  // The golden one isn't shown before it's his: not even its shape.
  const secret = !!d.gold && p.draft !== d.id;
  return (
    <button
      class={'chs-slot gap' + (SPOT[d.id]?.door ? ' door' : '') + (next ? ' chs-next' + tut(s, 'chs-next') : '') + (can ? ' can' : '')}
      style={spot(d.id)}
      disabled={!can}
      aria-label={next ? `Find the next item: ${shownName(s, d)}` : 'An empty place in the fridge'}
      onClick={() => {
        wakeAudio();
        if (can && act((st) => findItem(st))) buySound();
      }}
    >
      <span class="chs-lean">
        <span class="chs-food">{secret ? <b class="chs-secret">?</b> : <ItemArt id={d.id} shadow={!can} />}</span>
      </span>
      {tag && <span class={'chs-tag' + (next ? ' price' : '')}>{tag}</span>}
    </button>
  );
}

const AMTS: (1 | 10 | 'max')[] = [1, 10, 'max'];

/**
 * Protein per Serving, the endless one, under the fridge once everything else is bought: the
 * average protein in everything Idan eats (past 100% is fine), and every bite pays more for it.
 */
function Serving({ s }: { s: S }) {
  const p = s.games.chaos;
  const n = servingCount(s);
  const cost = servingCost(s, n);
  const poor = s.currencies.chaos.lt(cost);
  const milestone = nextMilestone(p.serving);
  // The same card as every upgrade, just here under the kitchen instead of in Upgrades.
  return (
    <div class="chs-serving">
      <ShopCard
        icon="📊"
        title={`Protein per Serving: ${servingPct(p.serving)}%`}
        chip={p.serving ? `Lv ${p.serving}` : undefined}
        desc={`The average protein in everything Idan eats. Past 100% is fine. Every bite ×${fmt(servingMult(p.serving))}: +10% a level${milestone ? `, and double at level ${milestone}` : ''}.`}
      >
        <div class="seg chs-amt">
          {AMTS.map((a) => (
            <button
              key={String(a)}
              class={'seg-btn' + (p.buyAmt === a ? ' active' : '')}
              onClick={() =>
                act((st) => {
                  st.games.chaos.buyAmt = a;
                })
              }
            >
              {a === 'max' ? 'Max' : `×${a}`}
            </button>
          ))}
        </div>
        <BuyButton s={s} wide cur="chaos" cost={cost} disabled={poor} onClick={() => act((st) => buyServing(st)) && buySound()} label={`+${n} level${n > 1 ? 's' : ''} (+${PCT_STEP * n}% protein)`} />
      </ShopCard>
    </div>
  );
}

/** `*like this*` is bold, as the chat app would show it. */
const rich = (t: string): ComponentChildren => t.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

interface Msg {
  k: number;
  text: string;
  sys?: boolean;
}

/**
 * The phone, pulled over at an angle, with Idan's thumb on Send. The whole phone is the button:
 * every press sends what he typed, types the next message, and adds juice to the Send button. A
 * full button burns for as long as the presses keep coming.
 */
function Phone({ s, onPress, onFocus }: { s: S; onPress: (presses: number) => void; onFocus: () => void }) {
  const p = s.games.chaos;
  const fire = fireLive(s);
  const arena = shownArena(s);
  const any = ownedIds(s).length > 0;
  const seq = useRef(0);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  // What's in the input box. (A ref as well: two presses can land before the next render.)
  const [typing, setTyping] = useState<Msg>({ k: 0, text: '' });
  const typed = useRef('');
  const again = useRef(0);
  // What he types next: half the time one of this arena's own lines (at World Level, any arena's),
  // and now and then the very same thing again (he does that), up to three in a row.
  const nextLine = (): string => {
    const cur = typed.current;
    if (cur && again.current < 2 && Math.random() < SPAM_AGAIN) {
      again.current++;
      return cur;
    }
    again.current = 0;
    const own = arenaLines(shownArena(getState())).filter((t) => t !== cur);
    return pick(own.length && Math.random() < SPAM_OWN ? own : SPAM_LINES.filter((t) => t !== cur));
  };
  const thumb = useRef<HTMLSpanElement>(null);
  const say = (m: Omit<Msg, 'k'>) => setMsgs((c) => [...c.slice(-3), { ...m, k: ++seq.current }]);

  // While it burns the group answers back: how the fight is going, never what it is about.
  useEffect(() => {
    if (!fire) return;
    let last = '';
    const iv = setInterval(() => {
      const pool = [...SESSION_COMMON, ...SESSION_ARENA[shownArena(getState())]].filter((x) => x !== last);
      last = pick(pool);
      say({ text: last, sys: true });
      chatSound();
    }, 1300);
    return () => clearInterval(iv);
  }, [fire]);

  const hit = (x: number, y: number) => {
    wakeAudio();
    onFocus();
    const r = act((st) => press(st));
    if (!r) return emptySound();
    pressSound(getState().games.chaos.juice, fireLive(getState()));
    if (typed.current) say({ text: typed.current });
    typed.current = nextLine();
    setTyping({ k: ++seq.current, text: typed.current });
    if (!calm()) thumb.current?.animate([{ transform: 'translate(0, 0) rotate(0deg)' }, { transform: 'translate(-7px, -9px) rotate(-7deg)' }, { transform: 'translate(0, 0) rotate(0deg)' }], { duration: 110 });
    if (r.lit) {
      sessionSound();
      // Above the phone, never over the chat he is reading.
      const box = thumb.current?.closest('.chs-phone')?.getBoundingClientRect();
      popText(box ? box.left + box.width / 2 : x, box ? box.top + 4 : y - 60, `ON FIRE! ×${fireMult(getState())}`, true);
    }
    onPress(getState().games.chaos.presses);
  };

  return (
    <button
      class={'chs-phone chs-send' + tut(s, 'chs-send') + (fire ? ' fire' : '') + (any ? '' : ' off')}
      disabled={!any}
      aria-label={fire ? 'Send: on fire. Keep pressing.' : `Send a message. The button is ${Math.round(p.juice * 100)}% full.`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        hit(e.clientX, e.clientY);
      }}
      onClick={(e) => {
        // Keyboard only: pointers already pressed on the way down.
        if (e.detail === 0) {
          const r = e.currentTarget.getBoundingClientRect();
          hit(r.left + r.width / 2, r.top + r.height / 2);
        }
      }}
      onContextMenu={noMenu}
    >
      <span class="chs-phone-body">
        <span class="chs-notch" />
        <span class="chs-screen" data-arena={arena}>
          <span class="chs-chat-head">
            <i class="chs-avatar">{ARENA_TEXT[arena].icon}</i>
            <b>{ARENA_TEXT[arena].chat}</b>
          </span>
          <span class="chs-msgs">
            {msgs.map((m) => (
              <span class={'chs-msg' + (m.sys ? ' sys' : '')} key={m.k}>
                {rich(m.text)}
              </span>
            ))}
            {!msgs.length && <span class="chs-msg sys">{any ? 'Hammer Send!' : 'Nobody argues on an empty stomach'}</span>}
          </span>
          <span class="chs-input-row">
            <span class="chs-input">
              <span class="chs-typed" key={typing.k}>
                {typing.text}
              </span>
              <i class="chs-caret" />
            </span>
            <span class="chs-sendbtn" style={{ '--j': fire ? 1 : p.juice, '--f': fire ? p.fire / FIRE_PAD : 0 }}>
              <span class="chs-juice">
                <Wave />
                <i class="chs-bub u1" />
                <i class="chs-bub u2" />
              </span>
              <Plane />
            </span>
            {fire && <Flames />}
          </span>
        </span>
      </span>
      <span class="chs-thumb" ref={thumb}>
        <Thumb />
      </span>
      <span class="chs-press-hint">{fire ? 'KEEP GOING!' : `${Math.max(0, Math.ceil((1 - p.juice) * fillPresses(s) - 1e-6))} to fire`}</span>
    </button>
  );
}

// ---------------------------------------------------------------- upgrades

function UpgradesTab() {
  const s = useGame();
  const p = s.games.chaos;
  const tier = tierOf(s);
  const bought = (ok: boolean) => ok && buySound();
  const poor = (r: NextRung) => s.currencies.chaos.lt(r.cost);
  const bulk = nextBulk(s);
  const arena = nextArena(s);
  const channel = nextChannel(s);
  const tiv = nextTiv(s);
  const word = nextWord(s);
  const here = ARENA_TEXT[ARENAS[p.arena].id];
  const locked = (what: string) => <div class="muted small">🔒 {what} arrives with the next villa stage.</div>;
  return (
    <>
      <ShopCard
        icon={BULK_TEXT[BULK[p.bulk].id].icon}
        title={`Bulking Season: ${BULK_TEXT[BULK[p.bulk].id].name}`}
        desc={p.bulk ? `Idan eats ×${speed(s)} as fast: everything in the fridge pays faster, and runs out sooner.` : 'He eats at his own pace. Start the bulk and he eats faster: everything in the fridge pays faster, and runs out sooner.'}
      >
        {bulk ? (
          <BuyButton s={s} wide cur="chaos" cost={bulk.cost} disabled={poor(bulk)} onClick={() => bought(act((st) => buyBulk(st)))} label={`${BULK_TEXT[BULK[bulk.i].id].name} ${BULK_TEXT[BULK[bulk.i].id].icon} (×${BULK[bulk.i].speed} speed)`} />
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      <ShopCard icon={here.icon} title={`Arena: ${here.name}`} desc={`Every bite ×${ARENAS[p.arena].mult}. Raising the blood pressure of: ${here.target}. Every arena has its own backdrop and look (now: ${here.look}).${arena ? '' : ' All bought: tap the backdrop to switch between them.'}`}>
        {!arena ? (
          <div class="maxed">MAX</div>
        ) : arena.tier > tier ? (
          locked(`${ARENA_TEXT[ARENAS[arena.i].id].icon} ${ARENA_TEXT[ARENAS[arena.i].id].name}`)
        ) : (
          <BuyButton
            s={s}
            wide
            cur="chaos"
            cost={arena.cost}
            disabled={poor(arena)}
            onClick={() => bought(act((st) => buyArena(st)))}
            label={`${ARENA_TEXT[ARENAS[arena.i].id].name} ${ARENA_TEXT[ARENAS[arena.i].id].icon} (×${ARENAS[arena.i].mult})`}
          />
        )}
      </ShopCard>
      <ShopCard
        icon="📺"
        title={`Channel 14 Subscription ${p.channel}/${CHANNEL.length}`}
        desc={`Something to shout about, all day. Every bite ×${CHANNEL_MULT} per level, and Eli's Cabbage Farm earns ×${CHANNEL_MULT} too: Idan got him one as well.`}
      >
        {!channel ? (
          <div class="maxed">MAX</div>
        ) : channel.tier > tier ? (
          locked(`📺 ${CHANNEL_TEXT[p.channel]}`)
        ) : (
          <BuyButton s={s} wide cur="chaos" cost={channel.cost} disabled={poor(channel)} onClick={() => bought(act((st) => buyChannel(st)))} label={`${CHANNEL_TEXT[p.channel]} 📺`} />
        )}
      </ShopCard>
      <ShopCard
        icon="🛒"
        title={`Tiv Taam: ${TIV_TEXT[p.tiv]}`}
        desc={
          p.tiv
            ? `A shelf that runs out reorders by itself, even while you're away. The delivery takes ${TIV[p.tiv].sec}s; a tap is still at once.`
            : 'A standing order: a shelf that runs out reorders by itself after a wait, even while you are away. Without it, an empty shelf stays empty until you tap it.'
        }
      >
        {tiv ? (
          <BuyButton s={s} wide cur="chaos" cost={tiv.cost} disabled={poor(tiv)} onClick={() => bought(act((st) => buyTiv(st)))} label={`${TIV_TEXT[tiv.i]} 🛒 (${TIV[tiv.i].sec}s delivery)`} />
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      {CHAOS_UPGRADES.filter((u) => upgradeShown(s, u.id)).map((u) => {
        const level = p.upg[u.id];
        const cost = upgradeCost(u.id, level);
        const t = UPG_TEXT[u.id];
        return (
          <ShopCard key={u.id} icon={t.icon} title={`${t.name} ${level}/${upgradeMax(u.id)}`} desc={t.desc}>
            {level >= upgradeMax(u.id) ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton s={s} wide cur="chaos" cost={cost} disabled={s.currencies.chaos.lt(cost)} onClick={() => bought(act((st) => buyUpgrade(st, u.id)))} label="Upgrade" />
            )}
          </ShopCard>
        );
      })}
      {tier >= 2 && (
        <ShopCard
          icon="🏷️"
          title={`More Protein in the Name ${p.word}/${WORD.length}`}
          desc={`Every bite ×${WORD_MULT} per level, and one more word on everything in the fridge. Now: “${itemName('achla', p.word)}”.`}
        >
          {word ? (
            <BuyButton s={s} wide cur="chaos" cost={word.cost} disabled={poor(word)} onClick={() => bought(act((st) => buyWord(st)))} label={`Add “${WORDS[p.word]}”: ${itemName('achla', p.word + 1)}`} />
          ) : (
            <div class="maxed">MAX</div>
          )}
        </ShopCard>
      )}
      {tier < 2 && <div class="card muted small">🔒 Hightech, World Level, more Channel 14, Forward to All Groups and More Protein in the Name arrive with the next villa stage.</div>}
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
