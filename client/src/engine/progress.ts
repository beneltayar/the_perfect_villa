/**
 * The progression log: one entry per milestone (the start, every villa stage, every game and
 * tier it unlocks), stamped with the date, active play time and time away. It's append-only
 * and never trimmed, so friends can compare how long each stage took. Signed-in players also
 * upload it to the `progress_log` table (see net/sync).
 */
import { HUB_STAGES, type HubStage } from '../content/hubStages';
import { ROSTER, type MinigameId } from '../content/roster';
import type { GameState } from './state';

export type ProgressKind = 'start' | 'stage' | 'game' | 'tier';

export interface ProgressEntry {
  /** Unique per player: 'start', 'stage:3', 'game:casino', 'tier:space:2'. */
  key: string;
  kind: ProgressKind;
  /** Stage number (1-based) for stages, tier for tiers. */
  n: number | null;
  game: MinigameId | null;
  label: string;
  /** Wall-clock ms, active play seconds and seconds away when it happened (null if unknown). */
  t: number | null;
  playSec: number | null;
  awaySec: number | null;
}

const gameName = (g: MinigameId) => {
  const r = ROSTER.find((x) => x.id === g);
  return r ? `${r.friend}'s ${r.name}` : g;
};

function push(s: GameState, e: Omit<ProgressEntry, 't' | 'playSec' | 'awaySec'>, when: Pick<ProgressEntry, 't' | 'playSec' | 'awaySec'>): void {
  if (s.progress.some((x) => x.key === e.key)) return;
  s.progress.push({ ...e, ...when });
}

const now = (s: GameState) => ({ t: s.lastSeen, playSec: Math.floor(s.playTimeSec), awaySec: Math.floor(s.awaySec) });

/** The entries a stage adds: the stage itself, then whatever it unlocks that wasn't open yet. */
function stageEntries(s: GameState, idx: number, st: HubStage, when: Pick<ProgressEntry, 't' | 'playSec' | 'awaySec'>, before: { unlocked: MinigameId[]; tiers: Record<string, number> }): void {
  push(s, { key: `stage:${idx + 1}`, kind: 'stage', n: idx + 1, game: null, label: `${st.icon} ${st.name}` }, when);
  for (const g of st.unlockGames ?? []) {
    if (!before.unlocked.includes(g)) push(s, { key: `game:${g}`, kind: 'game', n: 1, game: g, label: `Opened ${gameName(g)}` }, when);
  }
  for (const [g, t] of Object.entries(st.unlockTiers ?? {}) as [MinigameId, number][]) {
    if ((before.tiers[g] ?? 0) < t) push(s, { key: `tier:${g}:${t}`, kind: 'tier', n: t, game: g, label: `${gameName(g)}: tier ${t}` }, when);
  }
}

export function logStart(s: GameState): void {
  push(s, { key: 'start', kind: 'start', n: 0, game: 'otaku', label: 'Started the villa' }, { t: s.createdAt, playSec: 0, awaySec: 0 });
}

/** Call right after buying stage `idx` (0-based), with the unlocks as they were before it. */
export function logStage(s: GameState, idx: number, before: { unlocked: MinigameId[]; tiers: Record<string, number> }): void {
  stageEntries(s, idx, HUB_STAGES[idx], now(s), before);
}

/**
 * Older saves have no log: rebuild what we can. Stage dates come from the "Built …" events
 * (the last 20 are kept); play time and time away at those moments are unknown.
 */
export function backfillProgress(s: GameState): void {
  if (s.progress.some((e) => e.kind === 'start')) return;
  const later = s.progress;
  s.progress = [];
  logStart(s);
  const unlocked: MinigameId[] = ['otaku'];
  const tiers: Record<string, number> = { otaku: 1 };
  HUB_STAGES.slice(0, s.hubLevel).forEach((st, i) => {
    const ev = s.events.find((e) => e.text === `Built ${st.icon} ${st.name}`);
    stageEntries(s, i, st, { t: ev?.t ?? null, playSec: null, awaySec: null }, { unlocked: [...unlocked], tiers: { ...tiers } });
    for (const g of st.unlockGames ?? []) {
      if (!unlocked.includes(g)) unlocked.push(g);
      tiers[g] = Math.max(tiers[g] ?? 0, 1);
    }
    for (const [g, t] of Object.entries(st.unlockTiers ?? {})) tiers[g] = Math.max(tiers[g] ?? 0, t as number);
  });
  for (const e of later) if (!s.progress.some((x) => x.key === e.key)) s.progress.push(e);
}

/** The stage entries, compact, for the friends summary: [stage, t, playSec]. */
export function stageSummary(s: GameState): [number, number | null, number | null][] {
  return s.progress.filter((e) => e.kind === 'stage').map((e) => [e.n ?? 0, e.t, e.playSec]);
}
