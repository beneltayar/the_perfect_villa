import { useId } from 'preact/hooks';
import { CARTOONS } from '../config';
import { LEAKED } from '../leaked';
import { CAPTIONS } from '../lines';
import type { StickerFx } from '../state';
import { MELT_FREQ, NOISE_GAIN, WARP_FREQ, censorLines, fxParams, seedOf, type FxParams } from '../ui/fx';
import { FITS, Friend } from './faces';
import { SCENES } from './props';

/** The leaked manifest slot of an id like `leak-03` (→ 2), or -1. */
export function leakSlot(id: string): number {
  const m = /^leak-(\d+)$/.exec(id);
  if (!m) return -1;
  const slot = Number(m[1]) - 1;
  return slot >= 0 && slot < LEAKED.length ? slot : -1;
}

/** A sticker's words: its caption (cartoons) or its English gloss (leaked). */
export function stickerAlt(id: string): string {
  const slot = leakSlot(id);
  if (slot >= 0) return LEAKED[slot].alt;
  return (CAPTIONS[id] ?? [id]).join(' ');
}

/** How thick the die-cut outline is, in the 512 frame. */
const CUT = 10;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
/** The widest a caption line may be, and the baseline of its last line. */
const CAP_W = 432;
const CAP_BASE = 470;

/**
 * A sticker as live SVG on a 512×512 frame: the friend's cartoon, a prop, the white die-cut outline
 * and the caption. `fx` = the player's sliders, drawn by one SVG filter. Leaked stickers draw their
 * real image. Filter ids come from useId, so many can share a page. Use this only where it must be
 * live (the editor's preview); everywhere else use StickerImg, which bakes it to an <img> once.
 */
export function StickerArt({ id, fx, cls = '' }: { id: string; fx?: StickerFx; cls?: string }) {
  const uid = 'stk' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const slot = leakSlot(id);
  const alt = stickerAlt(id);
  if (slot >= 0) {
    return (
      <svg class={'stk-art ' + cls} viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={alt}>
        <image href={LEAKED[slot].src} x="0" y="0" width="512" height="512" preserveAspectRatio="xMidYMid meet" />
      </svg>
    );
  }
  const def = CARTOONS.find((d) => d.id === id);
  const fit = FITS[id];
  if (!def?.friend || !fit) {
    return (
      <svg class={'stk-art ' + cls} viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={alt}>
        <rect x="40" y="40" width="432" height="432" rx="90" fill="#334155" stroke="#fff" stroke-width="16" />
        <text x="256" y="300" text-anchor="middle" font-family={FONT} font-size="160" font-weight="900" fill="#fff">
          ?
        </text>
      </svg>
    );
  }
  const p = fxParams(fx);
  const scene = SCENES[id] ?? {};
  return (
    <svg class={'stk-art ' + cls} viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={alt}>
      <defs>
        <ArtFilter id={`${uid}-a`} p={p} />
      </defs>
      <g transform={p.fit < 1 ? `translate(256 256) scale(${p.fit}) translate(-256 -256)` : undefined}>
        <g filter={`url(#${uid}-a)`}>
          {scene.back}
          <Friend f={def.friend} fit={fit} />
          {scene.front}
        </g>
      </g>
      {p.mark > 0 && (
        <text x="372" y="92" transform="rotate(14 372 92)" text-anchor="middle" font-family={FONT} font-size="46" font-weight="900" fill="#fff" stroke="#111" stroke-width="7" paint-order="stroke" opacity={p.mark}>
          ✨AI✨
        </text>
      )}
      <CaptionText id={id} uid={uid} censor={p.censor} />
    </svg>
  );
}

/**
 * The sliders in one filter: Warp it (turbulence → displacement), Make it AI (a finer displacement
 * that melts the details), More offensive (the colours go wrong), Shittier (blurred, then crushed
 * to a few colour levels). Then the die-cut outline from the warped shape and a soft drop shadow.
 */
function ArtFilter({ id, p }: { id: string; p: FxParams }) {
  let src = 'SourceGraphic';
  const nodes = [];
  // Fractal noise hugs 0.5: stretch its contrast so the scale really moves things (alpha forced opaque).
  const lo = 0.5 - 0.5 * NOISE_GAIN;
  const displace = (k: string, freq: number, octaves: number, seed: number, scale: number, x: 'R' | 'G', y: 'G' | 'B') => {
    nodes.push(<feTurbulence key={k + 'n'} type="fractalNoise" baseFrequency={freq} numOctaves={octaves} seed={seed} result={k + 'n'} />);
    nodes.push(
      <feComponentTransfer key={k + 'g'} in={k + 'n'} result={k + 'g'}>
        <feFuncR type="linear" slope={NOISE_GAIN} intercept={lo} />
        <feFuncG type="linear" slope={NOISE_GAIN} intercept={lo} />
        <feFuncB type="linear" slope={NOISE_GAIN} intercept={lo} />
        <feFuncA type="linear" slope="0" intercept="1" />
      </feComponentTransfer>,
    );
    nodes.push(<feDisplacementMap key={k} in={src} in2={k + 'g'} scale={scale} xChannelSelector={x} yChannelSelector={y} result={k} />);
    src = k;
  };
  if (p.warp > 0) displace('w', WARP_FREQ, 2, p.seed, p.warp, 'R', 'G');
  if (p.melt > 0) displace('m', MELT_FREQ, 2, p.seed + 17, p.melt, 'G', 'B');
  if (p.hue > 0) {
    nodes.push(<feColorMatrix key="h" in={src} type="hueRotate" values={String(p.hue)} result="h" />);
    src = 'h';
  }
  if (p.levels > 0) {
    const table = Array.from({ length: p.levels }, (_, i) => (i / (p.levels - 1)).toFixed(3)).join(' ');
    nodes.push(<feGaussianBlur key="b" in={src} stdDeviation={p.blur} result="b" />);
    nodes.push(<feColorMatrix key="f" in="b" type="saturate" values={String(p.fry)} result="f" />);
    nodes.push(
      <feComponentTransfer key="j" in="f" result="j">
        <feFuncR type="discrete" tableValues={table} />
        <feFuncG type="discrete" tableValues={table} />
        <feFuncB type="discrete" tableValues={table} />
      </feComponentTransfer>,
    );
    src = 'j';
  }
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x="-64" y="-64" width="640" height="640" color-interpolation-filters="sRGB">
      {nodes}
      <feMorphology in={src} operator="dilate" radius={CUT} result="d1" />
      <feGaussianBlur in="d1" stdDeviation="3.2" result="d2" />
      <feComponentTransfer in="d2" result="cut">
        <feFuncA type="linear" slope="4" intercept="-1" />
      </feComponentTransfer>
      <feFlood flood-color="#ffffff" result="wf" />
      <feComposite in="wf" in2="cut" operator="in" result="white" />
      <feGaussianBlur in="cut" stdDeviation="6" result="sb" />
      <feOffset in="sb" dy="7" result="so" />
      <feFlood flood-color="#000000" flood-opacity="0.34" result="sf" />
      <feComposite in="sf" in2="so" operator="in" result="shadow" />
      <feMerge>
        <feMergeNode in="shadow" />
        <feMergeNode in="white" />
        <feMergeNode in={src} />
      </feMerge>
    </filter>
  );
}

/** Extra room between words: the thick outline would otherwise swallow the spaces. */
const WORD_GAP = 0.12;

/** Roughly how wide a line is in em at weight 900 (measured on Segoe UI Black), so it can be fitted (textLength) and never clipped. */
function widthEm(line: string): number {
  let w = 0;
  for (const ch of Array.from(line)) {
    if (ch === ' ') w += 0.27 + WORD_GAP;
    else if (/[.,:;!'’|]/.test(ch)) w += 0.28;
    else if (/[Iijlft()\-]/.test(ch)) w += 0.36;
    else if (/[mwMW]/.test(ch)) w += 0.86;
    else if (/[A-Z?█]/.test(ch)) w += 0.63;
    else if (/[0-9a-z]/.test(ch)) w += 0.56;
    else if (/[\u2070-\u209f]/.test(ch)) w += 0.4;
    else w += ch.codePointAt(0)! > 0x2000 ? 1.1 : 0.6;
  }
  return w;
}

/** The caption: white, weight 900, a black outline (paint-order stroke), the white die-cut round it. Never warped. */
function CaptionText({ id, uid, censor }: { id: string; uid: string; censor: number }) {
  const lines = CAPTIONS[id];
  if (!lines?.length) return null;
  const shown = censorLines(lines, censor, seedOf(id));
  const ems = lines.map(widthEm);
  const fs = Math.round(Math.min(66, CAP_W / Math.max(...ems)));
  const lh = fs * 1.04;
  const ys = lines.map((_, i) => Math.round(CAP_BASE - (lines.length - 1 - i) * lh));
  const ink = Math.max(8, fs * 0.2);
  // Censored letters are black blocks (█); the rest is white with a black outline.
  const runs = (l: string) => l.split(/(█+)/).filter(Boolean);
  const text = (stroke: string, sw: number, fill: string, key: string, ink = false) =>
    shown.map((l, i) => (
      <text
        key={key + i}
        x="256"
        y={ys[i]}
        textLength={Math.round(Math.min(CAP_W, ems[i] * fs))}
        lengthAdjust="spacingAndGlyphs"
        fill={fill}
        stroke={stroke}
        stroke-width={sw}
        stroke-linejoin="round"
        paint-order="stroke"
      >
        {ink && l.includes('█')
          ? runs(l).map((r, k) =>
              r[0] === '█' ? (
                <tspan key={k} fill="#111">
                  {r}
                </tspan>
              ) : (
                r
              ),
            )
          : l}
      </text>
    ));
  return (
    <g font-family={FONT} font-weight="900" font-size={fs} text-anchor="middle" word-spacing={`${WORD_GAP}em`}>
      <defs>
        <filter id={`${uid}-c`} filterUnits="userSpaceOnUse" x="-32" y="-32" width="576" height="576" color-interpolation-filters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6" />
          <feOffset dy="7" result="o" />
          <feFlood flood-color="#000" flood-opacity="0.3" />
          <feComposite in2="o" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${uid}-c)`}>{text('#fff', ink + CUT * 2 + 4, '#fff', 's')}</g>
      {text('#fff', ink + CUT * 2 + 4, '#fff', 'w')}
      {text('#111', ink, '#fff', 't', true)}
    </g>
  );
}
