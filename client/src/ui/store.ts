import { useEffect, useState } from 'preact/hooks';
import { OFFLINE_THRESHOLD_SEC, TICK_MS } from '../content/balance';
import { ROSTER, type CurrencyId, type MinigameId } from '../content/roster';
import { advanceTutorial } from '../content/tutorial';
import { hasGains, simulateOffline, type OfflineReport } from '../engine/offline';
import { loadLocal, saveLocal } from '../engine/save';
import { newGame, type GameState } from '../engine/state';
import { advance } from '../engine/tick';

export type ViewId = 'map' | 'hub' | 'friends' | MinigameId;
export type OtakuTab = 'shelves' | 'upgrades' | 'global';
export type CasinoTab = 'floor' | 'upgrades' | 'global';
export type BsTab = 'build' | 'upgrades' | 'global';
export type InflTab = 'studio' | 'agency' | 'irit' | 'global';
export type GalTab = 'wall' | 'sketchbook' | 'amit' | 'global';
export type FarmTab = 'field' | 'seeds' | 'shed' | 'global';
export type ShishaTab = 'bar' | 'menu' | 'schneider' | 'global';
export type SpaceTab = 'launch' | 'hangar' | 'control' | 'global';

interface Toast {
  id: number;
  text: string;
}

/** Transient UI state (not saved). */
export interface UiState {
  view: ViewId;
  otakuTab: OtakuTab;
  casinoTab: CasinoTab;
  bsTab: BsTab;
  inflTab: InflTab;
  /** Influencer Hub: a benched celeb waiting to swap into a full lineup. */
  inflPick: string | null;
  galTab: GalTab;
  /** Gallery: the frame whose design picker is open, and the painting on the easel. */
  galPick: number | null;
  galEasel: { frame: number; art: string } | null;
  /** Gallery: the frame that just got a new painting (it shines). */
  galFresh: number | null;
  farmTab: FarmTab;
  /** Farm: what a tap on the field does (a seed, a sprinkler, the shovel). */
  farmTool: { kind: 'seed'; crop: string } | { kind: 'sprinkler' } | { kind: 'dig' };
  shishaTab: ShishaTab;
  /** Shisha Bar: the flavour in your hand, and the customer you picked at the door. */
  shishaHand: string | null;
  shishaPick: number | null;
  spaceTab: SpaceTab;
  /** The open tab of each game that uses GameTabs (newer games), by game id. */
  tabs: Record<string, string>;
  offline: OfflineReport | null;
  toasts: Toast[];
  rates: Partial<Record<CurrencyId, number>>;
  /** Recently visited mini games, most recent first (quick-switch in the nav bar). */
  recent: MinigameId[];
  /** Battlestation: the part in your hand (ghost on the workbench) and the selected placed part. */
  bsHold: { uid: number; rot: number; x: number; y: number } | null;
  bsSel: number;
}

let state: GameState = newGame();
export const ui: UiState = { view: 'otaku', otakuTab: 'shelves', casinoTab: 'floor', bsTab: 'build', inflTab: 'studio', inflPick: null, galTab: 'wall', galPick: null, galEasel: null, galFresh: null, farmTab: 'field', farmTool: { kind: 'seed', crop: 'green' }, shishaTab: 'bar', shishaHand: null, shishaPick: null, spaceTab: 'launch', tabs: {}, offline: null, toasts: [], rates: {}, recent: ['otaku'], bsHold: null, bsSel: 0 };

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
/** Re-render after outside changes (network, auth). */
export const refresh = notify;

export function useGame(): GameState {
  const [, setV] = useState(0);
  useEffect(() => {
    const l = () => setV((v) => v + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return state;
}

export const getState = (): GameState => state;

/** Run a game action, then re-render. */
export function act<T>(fn: (s: GameState) => T): T {
  const r = fn(state);
  advanceTutorial(state);
  notify();
  return r;
}

/** The open tab of a game (or its first tab). */
export const gameTab = (game: string, first: string): string => ui.tabs[game] ?? first;
export function setGameTab(game: string, tab: string): void {
  setUi({ tabs: { ...ui.tabs, [game]: tab } });
}

export function setUi(patch: Partial<UiState>): void {
  Object.assign(ui, patch);
  notify();
}

const GAME_VIEWS: ViewId[] = ROSTER.map((m) => m.id);

/** Navigate; entering a mini game puts it at the front of the quick-switch list. */
export function go(view: ViewId): void {
  if (GAME_VIEWS.includes(view)) {
    const id = view as MinigameId;
    ui.recent = [id, ...ui.recent.filter((r) => r !== id)].slice(0, 3);
  }
  setUi({ view });
  window.scrollTo(0, 0);
}

let toastId = 0;
export function toast(text: string, ms = 4000): void {
  const t = { id: ++toastId, text };
  ui.toasts = [...ui.toasts, t];
  notify();
  setTimeout(() => {
    ui.toasts = ui.toasts.filter((x) => x.id !== t.id);
    notify();
  }, ms);
}

export function replaceState(s: GameState): void {
  state = s;
  state.lastSeen = Date.now();
  saveLocal(state);
  notify();
}

export const saveNow = (): void => saveLocal(state);

function runOffline(awaySec: number): void {
  const rep = simulateOffline(state, awaySec);
  if (awaySec >= 30 && hasGains(rep)) ui.offline = rep;
  resetRates();
}

// ---------- income rates (EMA over lifetime earnings) ----------

let rateSnap: Partial<Record<CurrencyId, number>> = {};
let rateT = 0;
function resetRates() {
  rateSnap = {};
  rateT = 0;
}
function updateRates(now: number) {
  if (now - rateT < 1000) return;
  const dt = rateT ? (now - rateT) / 1000 : 0;
  rateT = now;
  for (const c of Object.keys(state.lifetime) as CurrencyId[]) {
    const v = state.lifetime[c].toNumber();
    const prev = rateSnap[c];
    rateSnap[c] = v;
    if (prev === undefined || !dt) continue;
    const r = Math.max(0, (v - prev) / dt);
    const old = ui.rates[c];
    ui.rates[c] = old === undefined ? r : old * 0.6 + r * 0.4;
  }
}

// ---------- main loop ----------

let started = false;
export function startGame(): void {
  if (started) return;
  started = true;
  const loaded = loadLocal();
  state = loaded ?? newGame();
  if (loaded) {
    runOffline((Date.now() - state.lastSeen) / 1000);
    if (ui.offline || state.hubLevel > 0 || state.tutorial.step >= 4) ui.view = 'hub';
  }
  state.lastSeen = Date.now();
  advanceTutorial(state);

  let last = Date.now();
  let lastSave = last;
  setInterval(() => {
    const now = Date.now();
    const dt = (now - last) / 1000;
    last = now;
    if (dt > OFFLINE_THRESHOLD_SEC) runOffline(dt);
    else if (dt > 0) advance(state, dt);
    state.lastSeen = now;
    advanceTutorial(state);
    updateRates(now);
    if (now - lastSave > 10_000) {
      lastSave = now;
      saveLocal(state);
    }
    notify();
  }, TICK_MS);

  const persist = () => {
    state.lastSeen = Date.now();
    saveLocal(state);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') persist();
  });
  window.addEventListener('pagehide', persist);
}
