// The factory's effects: one fixed, click-through layer on <body> with a small pool of number pops
// and of stickers that burst across the screen during a Spam Session. Element.animate only
// (transform and opacity), never Preact state. Coordinates are viewport pixels.

const MAX_POPS = 8;
const MAX_BURSTS = 16;

let layer: HTMLDivElement | null = null;
const pops: HTMLDivElement[] = [];
const bursts: HTMLImageElement[] = [];
let popNext = 0;
let burstNext = 0;

const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function getLayer(): HTMLDivElement {
  if (!layer || !layer.isConnected) {
    layer = document.createElement('div');
    layer.className = 'stk-fx';
    document.body.appendChild(layer);
  }
  return layer;
}

/** A number or a word that pops and floats up from (x, y). */
export function popText(x: number, y: number, text: string, gold = false): void {
  const el = (pops[popNext] ??= getLayer().appendChild(document.createElement('div')));
  popNext = (popNext + 1) % MAX_POPS;
  el.className = 'stk-pop' + (gold ? ' gold' : '');
  el.textContent = text;
  el.style.left = `${Math.max(70, Math.min(innerWidth - 70, x))}px`;
  el.style.top = `${y}px`;
  const rise = calm() ? 0 : gold ? 70 : 50;
  el.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0.6)', opacity: 0 },
      { transform: 'translate(-50%, -70%) scale(1.1)', opacity: 1, offset: 0.15 },
      { transform: `translate(-50%, calc(-50% - ${rise}px)) scale(1)`, opacity: 0 },
    ],
    { duration: gold ? 1300 : 800, easing: 'ease-out', fill: 'forwards' },
  );
}

/** Spam Session: a sticker bursts somewhere on the screen, spins and fades. */
export function burstSticker(src: string): void {
  if (calm()) return;
  const el = (bursts[burstNext] ??= getLayer().appendChild(document.createElement('img')));
  burstNext = (burstNext + 1) % MAX_BURSTS;
  el.className = 'stk-burst';
  el.src = src;
  el.style.left = `${8 + Math.random() * 84}%`;
  el.style.top = `${28 + Math.random() * 56}%`;
  const spin = (Math.random() - 0.5) * 70;
  el.animate(
    [
      { transform: `translate(-50%, -50%) scale(0.2) rotate(${-spin}deg)`, opacity: 0 },
      { transform: `translate(-50%, -50%) scale(1.15) rotate(0deg)`, opacity: 1, offset: 0.2 },
      { transform: `translate(-50%, -80%) scale(1) rotate(${spin}deg)`, opacity: 0 },
    ],
    { duration: 1100, easing: 'ease-out', fill: 'forwards' },
  );
}

/** Take the layer off the page (leaving the chat). */
export function clearFx(): void {
  layer?.remove();
  layer = null;
  pops.length = bursts.length = 0;
}
