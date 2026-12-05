import { useEffect, useState } from 'preact/hooks';

/**
 * The "?" beside the title: a short tour of the factory, one card at a time. Kept outside the game
 * state (it's only a guide): -1 is closed, otherwise the index of the card showing (lines.tsx HELP).
 */
let step = -1;
const subs = new Set<() => void>();

export const helpStep = (): number => step;

export function setHelp(n: number): void {
  step = n;
  subs.forEach((fn) => fn());
}

export function useHelp(): number {
  const [, setN] = useState(0);
  useEffect(() => {
    const fn = () => setN((n) => n + 1);
    subs.add(fn);
    return () => void subs.delete(fn);
  }, []);
  return step;
}
