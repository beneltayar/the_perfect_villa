import { useEffect, useState } from 'preact/hooks';

/**
 * Small arrows that hover over whatever the tutorial or the "?" tour is pointing at in the factory
 * (everything that carries `tut-pulse`). In the studio the arrow goes to the lit button (or to Try
 * again), not to the whole panel. They are measured from the page, so the phone's tilt and any scrolling are followed.
 */
const TARGETS = '.stickers .tut-pulse:not(.stk-editor), .stickers .stk-editor.tut-pulse .stk-fix.lit, .stickers .stk-editor.tut-pulse .stk-retry';
/** The arrow's height, and its gap from the thing it points at. */
const SIZE = 30;
const GAP = 4;
/**
 * Parts that need care, so the arrow covers as little text as it can:
 * [selector, a smaller arrow, how far its tip dips into the part, how far along the part it sits (0 to 1)].
 */
const FIT: [string, boolean, number, number][] = [
  // The big keys have room inside: dip in, clear of the message line above.
  ['.stk-key', false, 12, 0.5],
  // The studio's buttons and the tabs are small and close to their neighbours.
  ['.stk-fix', true, 6, 0.5],
  ['.tab', true, 10, 0.5],
  ['.mute-btn', true, -GAP, 0.5],
  // The meter: from below, past the end of the stats line under it.
  ['.stk-meter', true, 0, 0.9],
];
/** These have something to read right above them, so their arrow comes from below. */
const FROM_BELOW = '.stk-save, .stk-retry, .stk-meter';

type Spot = { x: number; y: number; up: boolean; small: boolean };

export function Pointers() {
  const [spots, setSpots] = useState<Spot[]>([]);
  useEffect(() => {
    let last = '';
    const measure = () => {
      const top = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0;
      const bottom = document.querySelector('.tutorial')?.getBoundingClientRect().top ?? window.innerHeight;
      const next: Spot[] = [];
      document.querySelectorAll(TARGETS).forEach((el) => {
        const r = el.getBoundingClientRect();
        // Hidden, or scrolled under the top bar or the card: nothing to point at.
        if (!r.width || r.bottom <= top || r.top >= bottom) return;
        const [, small, dip, along] = FIT.find(([sel]) => el.matches(sel)) ?? ['', false, -GAP, 0.5];
        // No room above it, or text right there: the arrow comes from below and points up.
        const up = r.top - SIZE - GAP < top || el.matches(FROM_BELOW);
        next.push({ x: Math.round(r.left + r.width * along), y: Math.round(up ? r.bottom - dip : r.top + dip), up, small });
      });
      const key = JSON.stringify(next);
      if (key === last) return;
      last = key;
      setSpots(next);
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
  }, []);
  return (
    <div class="stk-arrows" aria-hidden="true">
      {spots.map((at, i) => (
        <i key={i} class={'stk-arrow' + (at.up ? ' up' : '') + (at.small ? ' small' : '')} style={{ left: `${at.x}px`, top: `${at.y}px` }}>
          <svg viewBox="0 0 24 28">
            <path d="M8.5 2h7v11.5h5.5L12 26 3 13.5h5.5z" />
          </svg>
        </i>
      ))}
    </div>
  );
}
