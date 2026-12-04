import { CARTOONS, PACKS, type PackId } from '../config';
import { LEAKED } from '../leaked';
import { FRIENDS } from '../lines';
import type { StickerFx } from '../state';
import { bakedUrl, bakeKey, requestSticker, useBaked } from '../ui/bake';
import { isPlainPhoto, photoUrl, usePhoto } from '../ui/photoWarp';
import { FRIEND_TINT } from './faces';
import { leakSlot, stickerAlt } from './StickerArt';

/** Each pack's colour (the placeholder tile while a sticker bakes). */
export const PACK_TINT: Record<PackId, string> = { p1: '#f59e0b', p2: '#ef4444', p3: '#a855f7', p4: '#3b82f6', leak: '#64748b' };

const stop = (e: Event) => e.preventDefault();
const placeholders = new Map<string, string>();

/** A cheap, filter-free stand-in while a cartoon bakes: a rounded tile in the pack's colour with the friend's initial. */
export function placeholderSrc(id: string): string {
  let src = placeholders.get(id);
  if (src) return src;
  const def = CARTOONS.find((d) => d.id === id);
  const pack = PACK_TINT[def?.pack ?? 'leak'];
  const friend = def?.friend;
  const tint = friend ? FRIEND_TINT[friend] : '#94a3b8';
  const initial = friend ? (FRIENDS.find((f) => f.id === friend)?.name[0] ?? '?') : '?';
  const icon = PACKS.find((p) => p.id === def?.pack)?.icon ?? '';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">` +
    `<rect x="36" y="36" width="440" height="440" rx="110" fill="${pack}" stroke="#fff" stroke-width="20"/>` +
    `<circle cx="256" cy="236" r="132" fill="${tint}" stroke="#1f1a17" stroke-width="10"/>` +
    `<text x="256" y="292" text-anchor="middle" font-family="system-ui,sans-serif" font-size="160" font-weight="900" fill="#fff" stroke="#1f1a17" stroke-width="12" paint-order="stroke">${initial}</text>` +
    `<text x="256" y="446" text-anchor="middle" font-size="64">${icon}</text>` +
    `</svg>`;
  src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  placeholders.set(id, src);
  return src;
}

/**
 * Any sticker as a cheap <img>: cartoons are baked once to a blob URL (cached by id + fx), leaked
 * ones are their webp, or a warped copy of it if they were bent in the studio (the plain photo
 * shows until that copy is ready). Never draggable, no long-press menu.
 */
export function StickerImg({ id, fx, cls = '' }: { id: string; fx?: StickerFx; cls?: string }) {
  const slot = leakSlot(id);
  const bent = slot >= 0 && !isPlainPhoto(fx);
  const baked = useBaked(slot >= 0 ? null : id, fx);
  const photo = usePhoto(bent ? id : null, slot, fx);
  const src = slot >= 0 ? (photo ?? LEAKED[slot].src) : baked;
  return (
    <img
      class={'stk-img ' + (src ? '' : 'stk-img-wait ') + cls}
      src={src ?? placeholderSrc(id)}
      alt={stickerAlt(id)}
      draggable={false}
      decoding="async"
      onContextMenu={stop}
      data-id={id}
    />
  );
}

/** The image URL for a sticker once it's ready (baked or webp), or null while baking. For flySticker. */
export function stickerSrc(id: string, fx?: StickerFx): string | null {
  const slot = leakSlot(id);
  if (slot >= 0) return (isPlainPhoto(fx) ? null : photoUrl(id, slot, fx)) ?? LEAKED[slot].src;
  const url = bakedUrl(bakeKey(id, fx));
  if (!url) requestSticker(id, fx);
  return url;
}
