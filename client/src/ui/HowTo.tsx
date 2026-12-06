import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { currentTutStep } from '../content/tutorial';
import type { GameState } from '../engine/state';
import type { HowToCard } from '../minigames/gameDef';
import { gameDef } from '../minigames/games';
import { ui, useGame } from './store';

/**
 * How To Play: the "?" beside a game's title starts a short tour of that game (GameDef.howTo), one
 * card at a time, with an arrow over the part each card talks about. Kept outside the game state
 * (it's only a guide). Tal's Sticker Factory has its own tour (stickers/ui/help.ts).
 */
let tour: { game: string; i: number } | null = null;
const subs = new Set<() => void>();

function setTour(next: { game: string; i: number } | null): void {
  tour = next;
  subs.forEach((fn) => fn());
}

function useTour() {
  const [, setN] = useState(0);
  useEffect(() => {
    const fn = () => setN((n) => n + 1);
    subs.add(fn);
    return () => void subs.delete(fn);
  }, []);
  return tour;
}

/** The cards of a game's tour that apply right now. */
const cardsOf = (s: GameState, game: string): HowToCard[] => (gameDef(game as never)?.howTo ?? []).filter((c) => !c.when || c.when(s));

/** The game's screen, and the first visible match of a selector inside it. */
const screen = (): Element | null => document.querySelector('main .view.game');
function find(sel: string): Element | null {
  const root = screen();
  if (!root) return null;
  for (const el of root.querySelectorAll(sel)) if (el.getBoundingClientRect().width) return el;
  return null;
}

/** Opens one of the game's tabs by pressing it, so every game's own tab state stays in charge. */
function openTab(i: number): void {
  const tab = screen()?.querySelector(':scope > .tabs')?.children[i];
  if (tab instanceof HTMLElement && !tab.classList.contains('active')) tab.click();
}

/** A game's title, with the "?" beside it (hidden while a tutorial card is up: the two would overlap). */
export function GameTitle({ game, children }: { game: string; children: ComponentChildren }) {
  const s = useGame();
  return (
    <div class="row between tight">
      <div class="game-title">{children}</div>
      {!currentTutStep(s) && cardsOf(s, game).length > 0 && (
        <button class="howto-btn" title="How to play" aria-label="How to play: a short tour of this game" onClick={() => setTour({ game, i: 0 })}>
          ?
        </button>
      )}
    </div>
  );
}

/** Starts a game's tour from somewhere other than its title (a spare "?" where the title is scrolled away). */
export const startTour = (game: string): void => setTour({ game, i: 0 });

/** The tour's card and arrow, over whichever game is open. Leaving the game, or a tutorial card showing up, ends it. */
export function HowToTour() {
  const s = useGame();
  const t = useTour();
  const busy = !!currentTutStep(s);
  const off = !t || t.game !== ui.view || busy;
  useEffect(() => {
    if (t && off) setTour(null);
  }, [off]);
  const cards = t ? cardsOf(s, t.game) : [];
  const card = t ? cards[Math.min(t.i, cards.length - 1)] : undefined;
  // Each card: open its tab (the first one, unless it says otherwise), then bring its part into view.
  useEffect(() => {
    if (off || !card) return;
    openTab(card.tab ?? 0);
    const id = setTimeout(() => {
      const el = card.at ? find(card.at) : null;
      if (!el) return;
      // Clear of the top bar and of this card, at the bottom.
      const top = (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0) + 44;
      const bottom = (document.querySelector('.howto')?.getBoundingClientRect().top ?? window.innerHeight) - 12;
      const r = el.getBoundingClientRect();
      if (r.top < top) window.scrollBy({ top: r.top - top, behavior: 'smooth' });
      else if (r.bottom > bottom) window.scrollBy({ top: Math.min(r.bottom - bottom, r.top - top), behavior: 'smooth' });
    }, 60);
    return () => clearTimeout(id);
  }, [off, t?.i, card?.at]);
  if (off || !card) return null;
  const i = cards.indexOf(card);
  const last = i === cards.length - 1;
  // The tour sits outside the game's screen: it borrows the game's colour.
  const root = screen();
  const accent = root ? getComputedStyle(root).getPropertyValue('--accent').trim() : '';
  return (
    <div style={accent ? { '--accent': accent } : undefined}>
      {card.at && <Pointer sel={card.at} />}
      <div class="tutorial howto" role="dialog" aria-label="How to play">
        <div class="tutorial-text">
          <b class="small muted">
            How to play · {i + 1}/{cards.length}
          </b>
          <br />
          {card.text}
        </div>
        <div class="row gap">
          {i > 0 && (
            <button class="btn small ghost" onClick={() => setTour({ game: t!.game, i: i - 1 })}>
              Back
            </button>
          )}
          {!last && (
            <button class="btn small ghost" onClick={() => setTour(null)}>
              Close
            </button>
          )}
          <button class="btn small primary" onClick={() => setTour(last ? null : { game: t!.game, i: i + 1 })}>
            {last ? 'Got it' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The arrow's height, and its gap from the thing it points at. */
const SIZE = 30;
const GAP = 4;
type Spot = { x: number; y: number; up: boolean; box: [number, number, number, number] };

/**
 * A ring around the part the card talks about, and an arrow hovering over it (from below when
 * there's no room above). Measured from the page, so scrolling and moving parts are followed.
 */
function Pointer({ sel }: { sel: string }) {
  const [spot, setSpot] = useState<Spot | null>(null);
  useEffect(() => {
    let last = '';
    const measure = () => {
      const top = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0;
      const bottom = document.querySelector('.howto')?.getBoundingClientRect().top ?? window.innerHeight;
      const el = find(sel);
      const r = el?.getBoundingClientRect();
      let next: Spot | null = null;
      if (r && r.bottom > top && r.top < bottom) {
        const up = r.top - SIZE - GAP < top;
        next = {
          x: Math.round(r.left + r.width / 2),
          y: Math.round(up ? r.bottom + GAP : r.top - GAP),
          up,
          box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
        };
      }
      const key = JSON.stringify(next);
      if (key === last) return;
      last = key;
      setSpot(next);
    };
    measure();
    const iv = setInterval(measure, 120);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      clearInterval(iv);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [sel]);
  if (!spot) return null;
  const [x, y, w, h] = spot.box;
  return (
    <div class="howto-layer" aria-hidden="true">
      <i class="howto-ring" style={{ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }} />
      <i class={'howto-arrow' + (spot.up ? ' up' : '')} style={{ left: `${spot.x}px`, top: `${spot.y}px` }}>
        <svg viewBox="0 0 24 28">
          <path d="M8.5 2h7v11.5h5.5L12 26 3 13.5h5.5z" />
        </svg>
      </i>
    </div>
  );
}
