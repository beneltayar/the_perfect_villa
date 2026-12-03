import { OUTLINE, type Pt, type Stroke } from './art';
import { artDef } from './config';

export const pathD = (pts: Pt[], closed?: boolean) =>
  'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + (closed ? ' Z' : '');

export function StrokePath({ st, cls }: { st: Stroke; cls?: string }) {
  return (
    <path
      class={cls}
      d={pathD(st.pts, st.closed)}
      fill={st.fill ?? 'none'}
      stroke={st.ink ?? OUTLINE}
      stroke-width={2.2}
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  );
}

/** A finished painting. */
export function ArtSvg({ id, cls }: { id: string; cls?: string }) {
  const d = artDef(id).drawing;
  return (
    <svg viewBox="0 0 100 100" class={'art-svg' + (cls ? ` ${cls}` : '')} aria-label={artDef(id).name}>
      <rect width="100" height="100" fill={d.bg} />
      {d.strokes.map((st, i) => (
        <StrokePath key={i} st={st} />
      ))}
      {d.decor.map((e, i) => (
        <ellipse key={`d${i}`} class="decor" style={{ animationDelay: `${0.25 + i * 0.06}s` }} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={e.fill} />
      ))}
    </svg>
  );
}
