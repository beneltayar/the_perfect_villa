import { PIPES } from './config';

const OUT = '#1f2937';

/** A little hookah in a 40×48 box, styled by pipe type; `smoking` adds rising smoke. */
export function HookahSvg({ pipe, smoking = false, cls = '' }: { pipe: number; smoking?: boolean; cls?: string }) {
  const { glass, metal } = PIPES[Math.min(pipe, PIPES.length - 1)].look;
  return (
    <svg class={'hookah-svg ' + cls} viewBox="0 0 40 48" aria-hidden="true">
      {smoking && (
        <g class="smoke" fill="#e5e7eb">
          <circle cx="20" cy="6" r="3" />
          <circle cx="24" cy="4" r="2.4" />
          <circle cx="17" cy="3" r="2" />
        </g>
      )}
      <path d="M17,13 h6 l-1,4 h-4 z" fill="#b45309" stroke={OUT} stroke-width="0.9" />
      {smoking && <ellipse cx="20" cy="12.6" rx="3.4" ry="1.1" fill="#f97316" class="ember" />}
      <rect x="18.6" y="17" width="2.8" height="15" fill={metal} stroke={OUT} stroke-width="0.9" />
      <path d="M14,24 h12" stroke={metal} stroke-width="2" stroke-linecap="round" />
      <path d="M21,27 C30,28 34,34 31,42" stroke="#334155" stroke-width="1.6" fill="none" stroke-linecap="round" />
      <path d="M13,33 Q10,40 14,45 H26 Q30,40 27,33 Z" fill={glass} stroke={OUT} stroke-width="0.9" opacity="0.95" />
      <path d="M12.5,38 Q20,36 27.5,38 Q28,42 26,45 H14 Q12,42 12.5,38 Z" fill="#38bdf8" opacity="0.35" />
      <circle cx="16" cy="36" r="1" fill="#fff" opacity="0.7" />
    </svg>
  );
}
