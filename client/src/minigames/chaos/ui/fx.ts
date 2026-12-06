// The Chaos Factory's number pops: one fixed, click-through layer on <body> with a small pool of
// elements. Element.animate only (transform and opacity), never Preact state. Viewport pixels.

const MAX_POPS = 8;

let layer: HTMLDivElement | null = null;
const pops: HTMLDivElement[] = [];
let next = 0;

const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function getLayer(): HTMLDivElement {
  if (!layer || !layer.isConnected) {
    layer = document.createElement('div');
    layer.className = 'chs-fx';
    document.body.appendChild(layer);
    pops.length = 0;
    next = 0;
  }
  return layer;
}

/** A number or a word that pops and floats up from (x, y). `big` is for a session's bites. */
export function popText(x: number, y: number, text: string, big = false): void {
  const el = (pops[next] ??= getLayer().appendChild(document.createElement('div')));
  next = (next + 1) % MAX_POPS;
  el.className = 'chs-pop' + (big ? ' big' : '');
  el.textContent = text;
  el.style.left = `${Math.max(70, Math.min(innerWidth - 70, x + (calm() ? 0 : (Math.random() - 0.5) * 36)))}px`;
  el.style.top = `${y}px`;
  const rise = calm() ? 0 : big ? 64 : 46;
  el.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0.6)', opacity: 0 },
      { transform: 'translate(-50%, -70%) scale(1.1)', opacity: 1, offset: 0.15 },
      { transform: `translate(-50%, calc(-50% - ${rise}px)) scale(1)`, opacity: 0 },
    ],
    { duration: big ? 1000 : 750, easing: 'ease-out', fill: 'forwards' },
  );
}

/** Take the layer off the page (leaving the Fridge tab). */
export function clearFx(): void {
  layer?.remove();
  layer = null;
  pops.length = 0;
  next = 0;
}
