import { useEffect, useState } from 'preact/hooks';
import type { FriendId } from '../config';
import type { StickerFx } from '../state';

/**
 * What's on Tal's screen: the last few stickers and messages, and the line he's typing. Kept
 * outside the game state (it's only decoration) and outside Preact (it changes many times a second).
 *
 * While Tal writes, the stickers wait: his line sits in the message box long enough to read, goes
 * out, stays on the screen a moment, and then the stickers that piled up pour out together.
 */
/** `auto`: sent by the Sticker Bot, the AI or a Spam Session, not by a tap. `old`: it was on screen before the chat was last closed (it doesn't load again). */
type Sticker = { k: 'stk'; id: string; fx?: StickerFx; gold?: boolean; fresh?: boolean; auto?: boolean; old?: boolean };
type New = Sticker | { k: 'txt'; from: FriendId | 'tal'; text: string } | { k: 'sys'; text: string };
/** `row` groups stickers two to a line; `at` is the time under a sticker. */
export type ChatItem = New & { key: number; row: number; at: string };

const MAX_ITEMS = 16;
/** Tal types fast: one letter per step. */
const STEP_MS = 18;
/** Steps a finished line waits in the box, and steps it stays on screen before stickers return. */
const READ_STEPS = 115;
const SHOWN_STEPS = 140;
/** Stickers kept while waiting, and the steps between two of them on the way out. */
const MAX_HELD = 10;
const POUR_STEPS = 3;

let items: ChatItem[] = [];
let typing = '';
let nextKey = 1;
let row = 0;
let rowHalf = false;
const itemSubs = new Set<() => void>();
const typeSubs = new Set<() => void>();
const lines: { text: string; sent: () => void }[] = [];
const held: Sticker[] = [];
let timer: ReturnType<typeof setInterval> | null = null;

const tell = (subs: Set<() => void>) => subs.forEach((fn) => fn());

/** Called whenever an automatic sticker lands on the screen (for its sound). */
let onAuto: (() => void) | null = null;
export const listenAuto = (fn: (() => void) | null): void => {
  onAuto = fn;
};

function add(item: New): void {
  if (item.k === 'stk' && rowHalf) rowHalf = false;
  else {
    row++;
    rowHalf = item.k === 'stk';
  }
  const at = new Date().toTimeString().slice(0, 5);
  items = [...items, { ...item, key: nextKey++, row, at }].slice(-MAX_ITEMS);
  tell(itemSubs);
  if (item.k === 'stk' && item.auto) onAuto?.();
}

/** Add a sticker or a message at the bottom of the chat (the oldest scroll away). Stickers wait while Tal writes. */
export function post(item: New): void {
  if (item.k === 'stk' && timer) {
    held.push(item);
    // Too many waiting: the oldest goes, but never a brand-new sticker.
    if (held.length > MAX_HELD) {
      const i = held.findIndex((h) => !h.fresh);
      held.splice(i < 0 ? 0 : i, 1);
    }
  } else add(item);
}

/** Tal types a line in the message box, quickly, then sends it. Lines queue up. */
export function talTypes(text: string, sent: () => void = () => {}): void {
  lines.push({ text, sent });
  if (timer) return;
  // Steps into the line being written, and steps into the pour after it.
  let n = 0;
  let pour = 0;
  timer = setInterval(() => {
    const line = lines[0];
    if (line) {
      n++;
      const len = line.text.length;
      if (n <= len) typing = line.text.slice(0, n);
      else if (n === len + READ_STEPS) {
        typing = '';
        add({ k: 'txt', from: 'tal', text: line.text });
        line.sent();
      } else if (n >= len + READ_STEPS + SHOWN_STEPS) {
        lines.shift();
        n = 0;
      } else return;
      tell(typeSubs);
    } else {
      // No line left: the stickers that waited pour out. A line that arrives meanwhile starts from its first letter.
      n = 0;
      if (++pour % POUR_STEPS === 0) {
        const next = held.shift();
        if (next) add(next);
        else stopTyping();
      }
    }
  }, STEP_MS);
}

/** Drop whatever Tal was typing (leaving the chat). */
export function stopTyping(): void {
  if (timer) clearInterval(timer);
  timer = null;
  lines.length = 0;
  held.length = 0;
  typing = '';
  tell(typeSubs);
}

/** Tal has a line on the way: being written, waiting in the box, or just sent. */
export const isTyping = (): boolean => lines.length > 0;

/** The chat is closing: what's on screen has arrived, so it won't load again when the chat is back. */
export function settle(): void {
  items = items.map((it) => (it.k === 'stk' ? { ...it, old: true, fresh: false } : it));
}

function useStore<T>(subs: Set<() => void>, get: () => T): T {
  const [, setN] = useState(0);
  useEffect(() => {
    const fn = () => setN((n) => n + 1);
    subs.add(fn);
    return () => void subs.delete(fn);
  }, []);
  return get();
}

export const useChat = (): ChatItem[] => useStore(itemSubs, () => items);
export const useTyping = (): string => useStore(typeSubs, () => typing);
