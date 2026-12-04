import type { ComponentChildren } from 'preact';
import type { OutfitId } from '../config';

/** Tal's faces: relaxed, laughing, smug, shocked, and full spam frenzy. */
export type TalMood = 'neutral' | 'laugh' | 'smug' | 'shock' | 'frenzy';
/** How much of Tal is drawn and what he is doing. */
export type TalPose = 'head' | 'body' | 'typing' | 'twohand' | 'avocado';
/** Where Tal's eyes go: straight ahead, down at his phone, or shut in avocado bliss. */
export type TalLook = 'ahead' | 'down' | 'bliss';

/** House outline ink, shared by every friend cartoon. */
export const OUT = '#1f1a17';
/** Olive, light-tan skin with its shadow and line tones. */
export const SKIN = '#ddb089';
export const SKIN_SH = '#c48e66';
export const SKIN_LN = '#9c6644';
/** The heavy, relaxed upper eyelid. */
export const LID = '#cf9f79';
/** Dark brown-black hair and beard, with the lighter strands that show the comb lines. */
export const HAIR = '#1d1613';
export const HAIR_HI = '#4a382d';
export const BEARD = '#231a16';
export const BEARD_HI = '#47372d';
/** Full lips and the inside of the mouth. */
export const LIPS = '#c46f68';
export const LIPS_LN = '#7a3530';
export const MOUTH = '#5e1a19';
export const TONGUE = '#e06a63';
export const IRIS = '#5a3920';
/** Phone-screen green: the factory's currency colour. */
export const GLOW = '#4ade80';
export const GOLD = '#facc15';
export const GOLD_DK = '#b98a0b';

/** The main cloth colour of each outfit (sleeves, the avocado-ball tint). */
export const CLOTH: Record<OutfitId, string> = {
  tee: '#8e9199',
  irondome: '#cbb48a',
  leopard: '#e2a94e',
  pink: '#ff4fa3',
  sequin: '#6d32d6',
  robe: '#f1eadb',
};
/** A darker shade of each outfit, for seams, cuffs and folds. */
export const CLOTH_DK: Record<OutfitId, string> = {
  tee: '#6c6f77',
  irondome: '#a48f63',
  leopard: '#b97c2a',
  pink: '#d42f82',
  sequin: '#4c1fa6',
  robe: '#d7cdb8',
};

/** Draws its children a second time, mirrored across the face's centre line (x = 30). */
export function Mirror({ children }: { children: ComponentChildren }) {
  return <g transform="matrix(-1 0 0 1 60 0)">{children}</g>;
}

/** Both sides: the children as drawn on the viewer's left, plus their mirror image. */
export function Pair({ children }: { children: ComponentChildren }) {
  return (
    <>
      {children}
      <Mirror>{children}</Mirror>
    </>
  );
}

/** A four-point sparkle centred at (x, y). */
export function Sparkle({ x, y, r = 2, fill = '#fff', cls }: { x: number; y: number; r?: number; fill?: string; cls?: string }) {
  const q = r * 0.18;
  return (
    <path
      class={cls}
      d={`M${x},${y - r} Q${x + q},${y - q} ${x + r},${y} Q${x + q},${y + q} ${x},${y + r} Q${x - q},${y + q} ${x - r},${y} Q${x - q},${y - q} ${x},${y - r} Z`}
      fill={fill}
    />
  );
}

/** A little drop (sweat or tears), pointing up, centred near (x, y). */
export function Drop({ x, y, s = 1, fill = '#a5dcff', stroke = '#3b82c4' }: { x: number; y: number; s?: number; fill?: string; stroke?: string }) {
  return (
    <path
      d="M0,-2 C0.9,-0.8 1.5,0.1 1.5,0.8 C1.5,1.7 0.8,2.3 0,2.3 C-0.8,2.3 -1.5,1.7 -1.5,0.8 C-1.5,0.1 -0.9,-0.8 0,-2 Z"
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={fill}
      stroke={stroke}
      stroke-width={0.45 / s}
    />
  );
}

/** Sticker colours (the robe, the flying stickers, the cheek sticker). */
export const STICKER_COLORS = ['#4ade80', '#facc15', '#f472b6', '#60a5fa', '#fb923c', '#a78bfa'];

/** A tiny sticker: a white-bordered rounded square with a doodle, centred at (x, y). */
export function MiniSticker({ x, y, s = 4, r = 0, color = '#4ade80', kind = 0 }: { x: number; y: number; s?: number; r?: number; color?: string; kind?: number }) {
  const h = s / 2;
  const i = h * 0.72;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-h} y={-h} width={s} height={s} rx={s * 0.22} fill="#fff" stroke={OUT} stroke-width={0.35} />
      {kind % 3 === 1 ? (
        // a speech bubble
        <path d={`M${-i},${-i * 0.7} h${i * 2} v${i * 1.2} h${-i * 1.1} l${-i * 0.5},${i * 0.5} v${-i * 0.5} h${-i * 0.4} Z`} fill={color} />
      ) : (
        <rect x={-i} y={-i} width={i * 2} height={i * 2} rx={i * 0.3} fill={color} />
      )}
      {kind % 3 === 2 && (
        // a smiley
        <path
          d={`M${-i * 0.45},${-i * 0.2} v0.01 M${i * 0.45},${-i * 0.2} v0.01 M${-i * 0.5},${i * 0.3} q${i * 0.5},${i * 0.4} ${i},0`}
          stroke={OUT}
          stroke-width={s * 0.09}
          stroke-linecap="round"
          fill="none"
        />
      )}
    </g>
  );
}
