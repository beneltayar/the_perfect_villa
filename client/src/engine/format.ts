import { Decimal } from './decimal';

/**
 * K, M, B, T, then letters: a letter's place in the alphabet is its power of 1000, so after
 * T (1000⁴) comes e (1000⁵), f (1000⁶) ... z (1000²⁶), then A (1000²⁷) ... Z (1000⁵²).
 * Then the alphabet wraps with a prime: a' (1000⁵³) ... z' ... A' ... Z' (1000¹⁰⁴), and again
 * with a double prime: a" (1000¹⁰⁵) ... Z" (1000¹⁵⁶).
 */
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const LETTERS = [...LOWER, ...LOWER.toUpperCase()];
const SUFFIXES = [
  '',
  'K',
  'M',
  'B',
  'T',
  ...LETTERS.slice(4),
  ...LETTERS.map((l) => l + "'"),
  ...LETTERS.map((l) => l + '"'),
];

/** Compact number formatting: 999, 1.23K, 45.6M, 7.00T, 1.50e ... 9.99Z, 1.00a' ... 9.99Z', 1.00a" ... 9.99Z", then scientific. */
export function fmt(x: Decimal | number): string {
  const d = x instanceof Decimal ? x : new Decimal(x);
  if (d.lt(0)) return '-' + fmt(d.neg());
  if (d.lt(1000)) {
    const n = d.toNumber();
    if (n === 0) return '0';
    if (n < 1) return n.toFixed(2).replace(/\.?0+$/, '');
    if (n < 10 && n % 1 !== 0) return n.toFixed(1).replace(/\.0$/, '');
    return Math.floor(n).toString();
  }
  let group = Math.floor(d.exponent / 3);
  if (group < SUFFIXES.length) {
    let m = d.div(Decimal.pow(10, group * 3)).toNumber();
    if (m >= 999.5) {
      group += 1;
      m /= 1000;
      if (group >= SUFFIXES.length) return d.toExponential(2).replace('+', '');
    }
    const digits = m < 10 ? 2 : m < 100 ? 1 : 0;
    return m.toFixed(digits) + SUFFIXES[group];
  }
  return d.toExponential(2).replace('+', '');
}

export function fmtDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export function fmtMult(x: number): string {
  return '×' + fmt(x);
}

export function fmtPct(x: number): string {
  return `${+(x * 100).toFixed(1)}%`;
}
