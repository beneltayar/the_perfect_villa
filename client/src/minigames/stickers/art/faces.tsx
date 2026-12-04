import type { ComponentChildren } from 'preact';
import { BenelSvg } from '../../battlestation/BenelSvg';
import { SkuchiSvg } from '../../casino/SkuchiSvg';
import { EliSvg } from '../../farm/EliSvg';
import { AmitSvg } from '../../gallery/AmitSvg';
import { IritSvg } from '../../influencer/IritSvg';
import { DaniellaSvg } from '../../law/DaniellaSvg';
import { IftachSvg } from '../../otaku/IftachSvg';
import { IdoSvg } from '../../party/IdoSvg';
import { SchneiderSvg } from '../../shisha/SchneiderSvg';
import { AvramoonSvg } from '../../space/AvramoonSvg';
import type { FriendId } from '../config';

/**
 * The ten friends' own cartoons (reused unedited) and where each sticker puts them. Every cartoon
 * is drawn in a 60-wide box: heads 60×64, bodies 60×80 (Avramoon's hair needs 27 more on top).
 */

/** One friend's cartoon, with or without shoulders. Skuchi's shoulders are his dealer outfit; Schneider is a head with the hookah hose. */
function cartoon(f: FriendId, body: boolean, alt: boolean): ComponentChildren {
  switch (f) {
    case 'iftach':
      return <IftachSvg body={body} />;
    case 'skuchi':
      return <SkuchiSvg dealer={body} />;
    case 'benel':
      return <BenelSvg body={body} />;
    case 'irit':
      return <IritSvg body={body} />;
    case 'amit':
      return <AmitSvg body={body} />;
    case 'eli':
      return <EliSvg body={body} munch={alt} />;
    case 'schneider':
      return <SchneiderSvg puff={alt} />;
    case 'avramoon':
      return <AvramoonSvg body={body} />;
    case 'ido':
      return <IdoSvg body={body} />;
    case 'daniella':
      return <DaniellaSvg body={body} />;
  }
}

/** Initials and a colour per friend (the placeholder tile while a sticker bakes). */
export const FRIEND_TINT: Record<FriendId, string> = {
  iftach: '#f472b6',
  skuchi: '#22c55e',
  benel: '#38bdf8',
  irit: '#e879f9',
  amit: '#fb923c',
  eli: '#84cc16',
  schneider: '#a78bfa',
  avramoon: '#818cf8',
  ido: '#facc15',
  daniella: '#f43f5e',
};

/** Where a sticker puts its friend: the face centre (cx, cy) in the 512 frame, the width of the 60-unit box, a tilt and a flip. */
export interface Fit {
  body: boolean;
  cx: number;
  cy: number;
  size: number;
  rot?: number;
  flip?: boolean;
  /** Eli munching, Schneider puffing. */
  alt?: boolean;
}

/** The face centre inside every cartoon's own box. */
const FACE_X = 30;
const FACE_Y = 31;

/** A friend's cartoon nested at its fit: their own <svg> sizes itself to the wrapper box, so 1 unit = size / 60 px. */
export function Friend({ f, fit }: { f: FriendId; fit: Fit }) {
  const k = fit.size / 60;
  const tall = f === 'avramoon' ? 27 : 0;
  const h = (fit.body || f === 'schneider' ? (f === 'schneider' ? 64 : 80) : 64) + tall;
  const x = fit.cx - FACE_X * k;
  const y = fit.cy - (FACE_Y + tall) * k;
  const flip = fit.flip ? ` translate(${fit.cx} 0) scale(-1 1) translate(${-fit.cx} 0)` : '';
  return (
    <g transform={`rotate(${fit.rot ?? 0} ${fit.cx} ${fit.cy})${flip}`}>
      <svg x={round(x)} y={round(y)} width={round(60 * k)} height={round(h * k)} overflow="visible">
        {cartoon(f, fit.body && f !== 'schneider', !!fit.alt)}
      </svg>
    </g>
  );
}

/** Each cartoon sticker's friend placement. Heads go big and punchy; busts leave room for props. */
export const FITS: Record<string, Fit> = {
  // ☀️ Good Morning
  'p1-iftach': { body: true, cx: 262, cy: 196, size: 250, rot: -5 },
  'p1-skuchi': { body: true, cx: 236, cy: 192, size: 252, rot: 6 },
  'p1-benel': { body: true, cx: 256, cy: 178, size: 236, rot: -4 },
  'p1-irit': { body: true, cx: 244, cy: 192, size: 232, rot: 4 },
  'p1-amit': { body: false, cx: 318, cy: 210, size: 286, rot: 9 },
  // 🌶️ Spicy
  'p2-eli': { body: false, cx: 262, cy: 214, size: 330, rot: -7, alt: true },
  'p2-schneider': { body: false, cx: 220, cy: 206, size: 316, rot: -8, alt: true },
  'p2-avramoon': { body: false, cx: 196, cy: 248, size: 250, rot: -6 },
  'p2-ido': { body: true, cx: 272, cy: 196, size: 250, rot: 5 },
  'p2-daniella': { body: true, cx: 222, cy: 200, size: 246, rot: -6 },
  // 🔥 Roast Night
  'p3-iftach': { body: false, cx: 206, cy: 214, size: 300, rot: -10 },
  'p3-skuchi': { body: false, cx: 256, cy: 212, size: 318, rot: 7 },
  'p3-benel': { body: false, cx: 268, cy: 196, size: 300, rot: -4 },
  'p3-irit': { body: true, cx: 284, cy: 186, size: 226, rot: 6 },
  'p3-amit': { body: true, cx: 330, cy: 200, size: 224, rot: -4 },
  // ⚖️ Daniella Said No
  'p4-eli': { body: true, cx: 262, cy: 178, size: 236, rot: 5, alt: true },
  'p4-schneider': { body: false, cx: 260, cy: 196, size: 318, rot: 4 },
  'p4-avramoon': { body: true, cx: 196, cy: 250, size: 210, rot: -4 },
  'p4-ido': { body: false, cx: 196, cy: 206, size: 290, rot: -8 },
  'p4-daniella': { body: true, cx: 226, cy: 190, size: 244, rot: 3 },
};

const round = (x: number): number => Math.round(x * 10) / 10;
