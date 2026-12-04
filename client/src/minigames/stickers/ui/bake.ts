import { h, render, type VNode } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { StickerArt } from '../art/StickerArt';
import type { StickerFx } from '../state';
import { fxHash } from './fx';

/**
 * Baking: a sticker is rendered once as static SVG (Preact into a detached element), serialised
 * and turned into a blob URL, so the chat, the tray and the flyers show a cheap <img> instead of
 * a live SVG with filters (ui/photoWarp.ts keeps its warped photos here too). One bake per idle frame, at most MAX_BAKED kept (least recently used
 * goes first, and its URL is revoked). Lives under ui/ so the balance sim never fingerprints it.
 */

export const MAX_BAKED = 64;

/** key → blob URL; Map order is the LRU order (oldest first). */
const cache = new Map<string, string>();
/** Builds the sticker to bake (any component props). */
export type Make = () => VNode<any>;
const queue: { key: string; make: Make }[] = [];
const queued = new Set<string>();
const waiters = new Map<string, Set<() => void>>();
let pumping = false;

const hasDom = (): boolean => typeof document !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';

/** The cache key of a sticker with its warp sliders. */
export const bakeKey = (id: string, fx?: StickerFx | null): string => `${id}:${fxHash(fx)}`;

/** A ready URL for a key (marks it recently used), or null. */
export function bakedUrl(key: string): string | null {
  const url = cache.get(key);
  if (!url) return null;
  cache.delete(key);
  cache.set(key, url);
  return url;
}

/** Ask for a key to be baked (soon: one per idle frame). `urgent` jumps the queue (the studio). */
export function requestBake(key: string, make: Make, urgent = false): void {
  if (cache.has(key) || !hasDom()) return;
  if (queued.has(key)) {
    if (urgent) {
      const i = queue.findIndex((q) => q.key === key);
      if (i > 0) queue.unshift(...queue.splice(i, 1));
    }
    return;
  }
  queued.add(key);
  if (urgent) queue.unshift({ key, make });
  else queue.push({ key, make });
  pump();
}

/** Bake a sticker with its sliders (the usual case). */
export function requestSticker(id: string, fx?: StickerFx | null, urgent = false): string {
  const key = bakeKey(id, fx);
  requestBake(key, () => h(StickerArt, { id, fx: fx ?? undefined }), urgent);
  return key;
}

function pump(): void {
  if (pumping || !queue.length) return;
  pumping = true;
  const next = () => {
    pumping = false;
    const job = queue.shift();
    if (!job) return;
    queued.delete(job.key);
    try {
      putBaked(job.key, bakeNow(job.make()));
    } catch {
      /* a sticker that can't bake keeps its placeholder */
    }
    pump();
  };
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(next, { timeout: 120 });
  else setTimeout(next, 16);
}

let host: HTMLElement | null = null;

/** Render a vnode to an SVG string → Blob → object URL. */
export function bakeNow(vnode: VNode<any>): string {
  host ??= document.createElement('div');
  render(vnode, host);
  const svg = host.querySelector('svg');
  if (!svg) throw new Error('nothing to bake');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', '512');
  svg.setAttribute('height', '512');
  svg.removeAttribute('class');
  const text = new XMLSerializer().serializeToString(svg);
  render(null, host);
  return URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
}

/** Keep a ready picture under a key (the oldest ones make room), and tell whoever waits for it. */
export function putBaked(key: string, url: string): void {
  const old = cache.get(key);
  if (old && old !== url) URL.revokeObjectURL(old);
  cache.delete(key);
  cache.set(key, url);
  while (cache.size > MAX_BAKED) {
    const [k, u] = cache.entries().next().value as [string, string];
    cache.delete(k);
    URL.revokeObjectURL(u);
  }
  const ws = waiters.get(key);
  if (ws) for (const fn of [...ws]) fn();
}

/** Call `fn` whenever `key` finishes baking. Returns the unsubscribe. */
export function onBaked(key: string, fn: () => void): () => void {
  let ws = waiters.get(key);
  if (!ws) waiters.set(key, (ws = new Set()));
  ws.add(fn);
  return () => {
    ws!.delete(fn);
    if (!ws!.size) waiters.delete(key);
  };
}

/**
 * A baked URL for any key, or null while it bakes (the component re-renders when it's ready).
 * While a new key bakes it keeps returning the last URL it had, so a slider drag never flashes.
 */
export function useBakedKey(key: string | null, make: Make, urgent = false): string | null {
  const [, setN] = useState(0);
  const bump = () => setN((n) => n + 1);
  const last = useRef<string | null>(null);
  const url = key ? bakedUrl(key) : null;
  if (key && !url) requestBake(key, make, urgent);
  useEffect(() => {
    if (!key || url) return;
    const off = onBaked(key, bump);
    // It may have finished between this render and now.
    if (cache.has(key)) bump();
    return off;
  }, [key, !!url]);
  if (!key) return null;
  if (url) last.current = url;
  return url ?? last.current;
}

/** A sticker's baked URL (with its warp sliders), or null while it bakes. A null id bakes nothing. */
export function useBaked(id: string | null, fx?: StickerFx | null): string | null {
  return useBakedKey(id ? bakeKey(id, fx) : null, () => h(StickerArt, { id: id!, fx: fx ?? undefined }));
}
