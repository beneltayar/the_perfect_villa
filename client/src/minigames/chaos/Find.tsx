import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { tut } from '../../ui/common';
import { wakeAudio } from '../../ui/juice';
import { act, useGame } from '../../ui/store';
import { ITEMS } from './config';
import { ITEM_NAMES } from './lines';
import { stockDraft } from './logic';
import { FAKES, HUNT_UI, MONO, PLACES, PLACE_H, PLACE_W, TWINS, haul, routeFor, sayFor, slotBox, type PlaceId } from './places';
import { ItemArt } from './art/ItemArt';
import { BasketBack, BasketFront, PlaceArt } from './art/Places';
import { popText } from './ui/fx';
import { foundSound, rightSound, whipSound, wrongSound } from './ui/sfx';

type S = ReturnType<typeof useGame>;

/** One product on a shelf: an item, or (fake 1…FAKES) a copy of the wanted one in the wrong colour. */
interface Product {
  id: string;
  fake: number;
}

/** Where a hunt has got to. `at` is the place he's in (the route's length once the last one is emptied). */
interface Hunt {
  id: string;
  at: number;
  /** How many are in the basket. */
  got: number;
  /** What stands in this place, slot by slot, and the slots already tapped by mistake. */
  shelf: Product[];
  wrong: number[];
}

/**
 * The hop into the basket, the pause after it, and the whip-pan to the next place (ms): the old
 * place smears out for WHIP_MS, then the new one smears in and snaps sharp (`chs-whip-…` in the CSS).
 */
const HOP_MS = 460;
const TOOK_MS = 1300;
const WHIP_MS = 160;
/** The rest of the shelf follows the first one into the basket: this many, this far apart (ms). */
const FLOCK = 7;
const FLOCK_GAP_MS = 55;
/** How long the basket's number takes to catch up (ms). */
const COUNT_MS = 620;

const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const shuffled = <T,>(xs: T[]): T[] =>
  xs
    .map((x) => [Math.random(), x] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, x]) => x);

/**
 * What stands in a place: the wanted item once, its near-twin if it has one, other items, and from
 * the second place on a few copies of it in the wrong colour (one more per place). By then the
 * real one is in the basket to compare with, so it's a second look and never a guess. The golden
 * hummus is a secret until it is his (`secret`): before that no shop has it on a shelf.
 */
function stock(id: string, at: number, place: PlaceId, secret: boolean): Product[] {
  const room = PLACES[place].slots.length;
  const fakes = shuffled(Array.from({ length: FAKES }, (_, i) => i + 1)).slice(0, Math.min(at, FAKES));
  const hidden = (x: string): boolean => secret && !!ITEMS.find((d) => d.id === x)?.gold;
  const twin = TWINS[id] && !hidden(TWINS[id]) ? TWINS[id] : undefined;
  const rest = ITEMS.map((d) => d.id).filter((x) => x !== id && x !== twin && !hidden(x));
  const others = [...(twin ? [twin] : []), ...shuffled(rest)];
  // A long shelf has more room than there are other items: some stand there twice.
  while (others.length < room && rest.length) others.push(...shuffled(rest));
  return shuffled([{ id, fake: 0 }, ...fakes.map((fake) => ({ id, fake })), ...others.slice(0, room - 1 - fakes.length).map((x) => ({ id: x, fake: 0 }))]);
}

/** The hunt for the current item: kept here, so a look at another tab doesn't restart it. */
let memo: Hunt | null = null;

/** The picked product hops off its shelf and into the basket. */
function hop(el: HTMLElement, to: HTMLElement | null): void {
  if (calm() || !to || typeof el.animate !== 'function') return;
  const a = el.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  el.animate(
    [
      { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${Math.min(dy * 0.45, 0) - 30}px) scale(1.25) rotate(-16deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.45) rotate(14deg)`, opacity: 1, offset: 0.92 },
      { transform: `translate(${dx}px, ${dy + 6}px) scale(0.3) rotate(14deg)`, opacity: 0 },
    ],
    { duration: HOP_MS, easing: 'ease-in-out', fill: 'forwards' },
  );
}

/** The basket's number: it runs up to the new total instead of jumping there. */
function Count({ n }: { n: number }) {
  const [shown, setShown] = useState(n);
  const from = useRef(n);
  useEffect(() => {
    const start = from.current;
    if (start === n) return;
    if (calm()) {
      from.current = n;
      setShown(n);
      return;
    }
    const t0 = performance.now();
    let raf = requestAnimationFrame(function tick(t) {
      const k = Math.min(1, (t - t0) / COUNT_MS);
      from.current = Math.round(start + (n - start) * (1 - (1 - k) ** 3));
      setShown(from.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [n]);
  if (!shown) return null;
  return (
    <b key={n} class={'chs-count' + (shown > 999 ? ' wide' : '')}>
      {shown}
    </b>
  );
}

/** Where the rest of the shelf flies from, and how far to the basket (px, inside the hunt's box). */
interface Flock {
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
}

const WHO_COLOURS = ['#38bdf8', '#f472b6', '#a3e635', '#fbbf24', '#c084fc'];
const whoColour = (who: string): string => WHO_COLOURS[[...who].reduce((n, c) => n + c.charCodeAt(0), 0) % WHO_COLOURS.length];

/**
 * Finding an item, once it's paid for: a hunt through a few places (places.tsx), each its own
 * drawing. In every place he spots the item among the lookalikes and taps it; that takes all the
 * place has (a big "+N", and the basket's number runs up), which is never enough, so the camera
 * whips round to the next one. The last place is the item's own store, and from there it goes into
 * the fridge. A wrong tap costs nothing, and there's no clock. This is only a view: the rules know
 * just `draft`, and `stockDraft` when the hunt is over; how many he "took" is for show (`haul`).
 */
export function Find({ id, s }: { id: string; s: S }) {
  const route = useMemo(() => routeFor(id), [id]);
  // Nobody has seen the golden hummus before it's his: until then it's on no shelf but its own hunt's.
  const gold = ITEMS.find((d) => d.gold)?.id;
  const secret = !!gold && id !== gold && !s.games.chaos.owned[gold];
  // The cut from the kitchen to the first shop is a whip-pan too.
  useEffect(() => whipSound(), []);
  const [hunt, show] = useState<Hunt | null>(() => {
    if (!route.length) return null;
    if (memo?.id !== id) memo = { id, at: 0, got: 0, shelf: stock(id, 0, route[0], secret), wrong: [] };
    return memo;
  });
  const [phase, setPhase] = useState<'look' | 'took' | 'whip'>('look');
  const [taken, setTaken] = useState(-1);
  const [note, setNote] = useState<string | null>(null);
  const [took, setTook] = useState(0);
  const [flock, setFlock] = useState<Flock | null>(null);
  /** One more for every whip-pan: the first is the cut from the kitchen to the first place. */
  const [whips, setWhips] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const basket = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => void timers.current.push(window.setTimeout(fn, ms));

  /** The last place is emptied: into the fridge. */
  const finish = () => {
    const r = root.current?.getBoundingClientRect();
    memo = null;
    if (!act((st) => stockDraft(st))) return;
    foundSound();
    if (r) popText(r.left + r.width / 2, r.top + r.height / 2, HUNT_UI.stocked, true);
  };

  useEffect(() => {
    // Back from another tab after the last place was emptied: it only has to be put away.
    if (hunt && hunt.at >= route.length) finish();
    return () => timers.current.forEach((t) => clearTimeout(t));
  }, []);

  if (!hunt) return null;
  const places = route.length;
  const at = Math.min(hunt.at, places - 1);
  const place = PLACES[route[at]];
  const name = ITEM_NAMES[id] ?? id;
  const say = sayFor(id, at, places);
  const index = ITEMS.findIndex((d) => d.id === id);

  const pick = (i: number, el: HTMLElement) => {
    wakeAudio();
    if (phase !== 'look' || hunt.at >= places) return;
    const p = hunt.shelf[i];
    if (p.id !== id || p.fake) {
      wrongSound();
      setNote(p.id === id ? HUNT_UI.wrongColour : HUNT_UI.wrong);
      if (!hunt.wrong.includes(i)) show((memo = { ...hunt, wrong: [...hunt.wrong, i] }));
      return;
    }
    // He takes everything the place has.
    const n = haul(index, at, Math.random());
    const got = hunt.got + n;
    const last = at >= places - 1;
    // The hunt moves on at once, so leaving in the middle of the hop loses nothing.
    const next: Hunt = { id, at: at + 1, got, shelf: last ? hunt.shelf : stock(id, at + 1, route[at + 1], secret), wrong: last ? hunt.wrong : [] };
    memo = next;
    rightSound();
    setPhase('took');
    setTaken(i);
    setTook(n);
    setNote(last ? HUNT_UI.enough : HUNT_UI.more(PLACES[route[at + 1]].go));
    hop(el, basket.current);
    const r = root.current?.getBoundingClientRect();
    const a = el.getBoundingClientRect();
    const b = basket.current?.getBoundingClientRect();
    if (r && b && !calm()) {
      const size = Math.min(a.width, a.height) * 0.62;
      const x = a.left + a.width / 2 - r.left;
      const y = a.top + a.height / 2 - r.top;
      setFlock({ x, y, dx: b.left + b.width / 2 - r.left - x, dy: b.top + b.height / 2 - r.top - y, size });
    }
    later(() => show({ ...hunt, got }), calm() ? 0 : HOP_MS - 40);
    if (last) return later(finish, TOOK_MS);
    later(() => {
      setPhase('whip');
      setWhips((n) => n + 1);
      whipSound();
    }, TOOK_MS);
    later(
      () => {
        show(next);
        setTaken(-1);
        setTook(0);
        setFlock(null);
        setNote(null);
        setPhase('look');
      },
      TOOK_MS + (calm() ? 0 : WHIP_MS),
    );
  };

  return (
    <div ref={root} class={'chs-find' + tut(s, 'chs-find')} role="dialog" aria-label={HUNT_UI.dialog(name)}>
      <div class="chs-hunt-head">
        <div class="chs-list">
          <ItemArt id={id} shadow />
          <span class="chs-list-text">
            <i>{HUNT_UI.list}</i>
            <b>{name}</b>
          </span>
        </div>
        <div class="chs-steps" role="img" aria-label={HUNT_UI.place(at + 1, places)}>
          <span>{HUNT_UI.place(at + 1, places)}</span>
          <span class="chs-dots">
            {route.map((_, i) => (
              <i key={i} class={i < at || (i === at && phase !== 'look') ? 'done' : i === at ? 'on' : ''} />
            ))}
          </span>
        </div>
        <div ref={basket} class="chs-basket" role="img" aria-label={HUNT_UI.basket(hunt.got)}>
          <div key={hunt.got} class={'chs-basket-in' + (hunt.got ? ' full' : '')}>
            <BasketBack />
            {hunt.got > 0 && <ItemArt id={id} cls="chs-peek" />}
            <BasketFront />
          </div>
          <Count n={hunt.got} />
        </div>
      </div>

      <div class="chs-place-wrap">
        <div key={at} class={`chs-place chs-at-${place.id}` + (phase === 'whip' ? ' out' : '')}>
          <PlaceArt place={place.id} />
          {hunt.shelf.slice(0, place.slots.length).map((p, i) => {
            const b = slotBox(place.id, i);
            const fake = p.id === id && p.fake > 0;
            const wrong = hunt.wrong.includes(i);
            return (
              <button
                key={i}
                class={'chs-prod' + (b.as ? ' ' + b.as : '') + (wrong ? ' wrong' : '') + (i === taken ? ' taken' : '')}
                style={`left:${(b.x / PLACE_W) * 100}%;top:${(b.y / PLACE_H) * 100}%;width:${(b.w / PLACE_W) * 100}%;height:${(b.h / PLACE_H) * 100}%;--i:${i};--tilt:${b.tilt}deg`}
                disabled={wrong}
                aria-label={fake ? HUNT_UI.fake(name) : (ITEM_NAMES[p.id] ?? p.id)}
                onClick={(e) => pick(i, e.currentTarget)}
              >
                <ItemArt id={p.id} cls={fake ? `chs-fake-${p.fake}` + (MONO[id] ? ' mono' : '') : ''} />
              </button>
            );
          })}
          <PlaceArt place={place.id} front />
          {took > 0 && taken >= 0 && (
            <div class="chs-took">
              <i class="chs-took-rays" />
              <b class="chs-took-n">{HUNT_UI.plus(took)}</b>
              <span class="chs-took-all">{HUNT_UI.took(took)}</span>
            </div>
          )}
        </div>
        <i key={whips} class="chs-whip" />
      </div>

      {flock &&
        Array.from({ length: FLOCK }, (_, k) => (
          <i
            key={k}
            class="chs-fly"
            style={`left:${flock.x}px;top:${flock.y}px;width:${flock.size}px;height:${flock.size}px;--dx:${flock.dx}px;--dy:${flock.dy}px;--sx:${((k * 37) % 50) - 25}px;--sy:${((k * 23) % 36) - 18}px;animation-delay:${HOP_MS * 0.35 + k * FLOCK_GAP_MS}ms`}
          >
            <ItemArt id={id} />
          </i>
        ))}

      <div class={'chs-say' + (note ? ' note' : '')} aria-live="polite">
        {note ? (
          <p key={note}>{note}</p>
        ) : (
          say && (
            <>
              <span class="chs-who" style={{ background: whoColour(say.who) }} aria-hidden="true">
                {say.who === HUNT_UI.gemini ? 'AI' : say.who.slice(0, 1)}
              </span>
              <p key={at}>
                <b>{say.who}</b> {say.text}
              </p>
            </>
          )
        )}
      </div>
    </div>
  );
}
