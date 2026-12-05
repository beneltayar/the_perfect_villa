import { backfillProgress } from './progress';
import { Decimal } from './decimal';
import { syncUnlocks } from './hub';
import { newGame, SAVE_VERSION, type GameState } from './state';
import { BLESS_UNIT, OLD_JAR_COST } from '../minigames/evileye/config';

const KEY = 'perfect-villa:save:v1';

function replacer(this: Record<string, unknown>, key: string, value: unknown): unknown {
  // JSON.stringify calls Decimal#toJSON before the replacer, so check the raw holder value.
  const raw = this[key];
  if (raw instanceof Decimal) return { $d: raw.toString() };
  return value;
}

function reviver(_key: string, value: unknown): unknown {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const o = value as Record<string, unknown>;
    if (typeof o.$d === 'string' && Object.keys(o).length === 1) return new Decimal(o.$d);
  }
  return value;
}

const isPlain = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === 'object' && !Array.isArray(x) && !(x instanceof Decimal);

/** Fill fields missing from an older save with current defaults. */
function mergeDefaults(def: unknown, loaded: unknown): unknown {
  if (!isPlain(def) || !isPlain(loaded)) return loaded === undefined ? def : loaded;
  const out: Record<string, unknown> = { ...loaded };
  for (const k of Object.keys(def)) {
    out[k] = k in loaded ? mergeDefaults(def[k], loaded[k]) : def[k];
  }
  return out;
}

export const serialize = (s: GameState): string => JSON.stringify(s, replacer);

export function deserialize(str: string): GameState {
  const raw = JSON.parse(str, reviver);
  // An old save has no `progress`: mergeDefaults would give it newGame's start entry (dated now), so drop that first.
  const base = newGame();
  if (!Array.isArray(raw.progress)) base.progress = [];
  const s = syncUnlocks(mergeDefaults(base, raw) as GameState);
  migrate(s);
  backfillProgress(s);
  return s;
}

/** One-time changes for saves made by an older version of the game, by its `v`. */
function migrate(s: GameState): void {
  // v2: Waifu Motivation's cap went from 20 to 21. A player who had already maxed it gets the new level.
  if (s.v < 2 && (s.globals['otaku.waifu'] ?? 0) >= 20) s.globals['otaku.waifu'] = 21;
  // v3: Yanna's Salt Jar was taken out (her stove is played by hand). A player who bought it gets the Blessings back.
  if (s.v < 3) {
    const helpers = s.games.evileye.helpers as Record<string, boolean>;
    if (helpers.jar) s.currencies.blessings = s.currencies.blessings.add(OLD_JAR_COST * BLESS_UNIT);
    delete helpers.jar;
  }
  s.v = SAVE_VERSION;
}

export function saveLocal(s: GameState): void {
  try {
    localStorage.setItem(KEY, serialize(s));
  } catch {
    /* storage unavailable: the game still runs */
  }
}

export function loadLocal(): GameState | null {
  try {
    const str = localStorage.getItem(KEY);
    return str ? deserialize(str) : null;
  } catch {
    return null;
  }
}

export function clearLocal(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const exportSave = (s: GameState): string => btoa(unescape(encodeURIComponent(serialize(s))));
export const importSave = (str: string): GameState => deserialize(decodeURIComponent(escape(atob(str.trim()))));
