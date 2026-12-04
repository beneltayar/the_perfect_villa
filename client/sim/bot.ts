/**
 * What the balance simulator needs from each mini game: what a player can buy, what they do by hand,
 * and what counts as "having" something for the progression chart. One file per game lives in
 * sim/games/, listed in sim/games/index.ts. See CONTRIBUTING.md.
 */
import type { GameState } from '../src/engine/state';
import type { Decimal } from '../src/engine/decimal';
import type { CurrencyId, MinigameId } from '../src/content/roster';

export interface Bot {
  name: string;
  /** Seconds between check-ins (buying, restocking, tending). */
  checkEvery: number;
  /** Plays hands, taps steps and fires every temporary boost the moment it's ready. */
  active: boolean;
  /** Seconds between blackjack hands when active. */
  handEvery: number;
}

/** One thing the bot could buy right now. The bot buys whatever costs the smallest share of its balance. */
export interface Option {
  label: string;
  cur: CurrencyId;
  cost: Decimal;
  buy: () => boolean;
}

export interface SimCtx {
  bot: Bot;
  /** Simulated seconds since the start, and the tick length. */
  t: number;
  dt: number;
  /** Seconds since the last check-in (0 on a check-in tick). */
  sinceCheck: number;
  /**
   * This is the newest open game, the one the player is focused on. Only it fires its temporary
   * boost: nobody runs every boost in every game at once.
   */
  focus: boolean;
  /**
   * This game's own numbers that must survive a checkpoint (timers, tap budgets). Store plain
   * numbers only; it's saved and restored with the cached villa-stage checkpoints.
   */
  mem: Record<string, number>;
  /** Add a line to the sim log, stamped with the current time. */
  stamp(msg: string): void;
}

/** Counts one item for the progression chart: owned, or affordable now (and shown). */
export type TallyAdd = (owned: boolean, cur: CurrencyId, cost: Decimal | null, shown?: boolean) => void;

export interface SimGame {
  id: MinigameId;
  /** Everything buyable right now (only called once the game is unlocked). */
  options(s: GameState): Option[];
  /** Each distinct item kind and level 1 of each upgrade, for the progression chart. */
  tally(s: GameState, add: TallyAdd): void;
  /** Hand work done at every check-in, before buying (restock, harvest, paint...). */
  checkIn?(s: GameState, ctx: SimCtx): void;
  /** Every tick, after check-ins: tapping steps, firing boosts, relaunching. */
  tick?(s: GameState, ctx: SimCtx): void;
  /** Every tick, before check-ins (the casino deals its hands here). */
  preTick?(s: GameState, ctx: SimCtx): void;
  /** After the bot buys one of this game's options. */
  onBuy?(s: GameState, label: string, ctx: SimCtx): void;
  /** One status line, logged every 15 simulated minutes. */
  report?(s: GameState): string;
  /** The end-of-run summary fields for this game. */
  summary(s: GameState): string;
  /** Clear module-level caches before a new run. */
  reset?(): void;
}
