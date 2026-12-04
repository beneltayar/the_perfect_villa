/**
 * A temporary boost you fire by hand (VISION §5): it multiplies a game's income for a short while,
 * then needs a cooldown. The balance sim fires a game's boost only while it's the newest game open
 * (`ctx.focus`), where a player's attention is; in every other game it's upside for players who
 * come back.
 */
export interface Boost {
  /** Seconds left while it's on, and until it can be fired again. */
  t: number;
  cd: number;
  /** Times fired. */
  n: number;
}

export const newBoost = (): Boost => ({ t: 0, cd: 0, n: 0 });

/** The default for the boosts added after the DJ set and "Objection!". */
export const BOOST_MULT = 2;
export const BOOST_SEC = 30;
export const BOOST_COOLDOWN = 150;

export const boostLive = (b: Boost): boolean => b.t > 0;
export const boostMult = (b: Boost, mult = BOOST_MULT): number => (b.t > 0 ? mult : 1);

export function fireBoost(b: Boost, sec = BOOST_SEC, cooldown = BOOST_COOLDOWN): boolean {
  if (b.cd > 0) return false;
  b.t = sec;
  b.cd = cooldown + sec;
  b.n++;
  return true;
}

export function tickBoost(b: Boost, dt: number): void {
  b.t = Math.max(0, b.t - dt);
  b.cd = Math.max(0, b.cd - dt);
}
