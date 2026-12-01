/**
 * Cloud sync and the social layer. The game runs locally; this only
 * backs up saves, publishes a view-only summary, and fetches friends/buffs.
 */
import { HUB_STAGES } from '../content/hubStages';
import { fmt } from '../engine/format';
import { deserialize, serialize } from '../engine/save';
import type { Buff, GameEvent, GameState } from '../engine/state';
import { getState, refresh, replaceState, toast } from '../ui/store';
import { api, ApiError } from './api';
import { getAuth, initAuth, onAuthChange } from './auth';
import { ONLINE_CONFIGURED } from './config';

export interface FriendSummary {
  hubLevel?: number;
  stageName?: string;
  tiers?: Record<string, number>;
  unlocked?: string[];
  villaLifetime?: string;
  playTimeSec?: number;
  events?: GameEvent[];
}

export interface Friend {
  id: string;
  name: string;
  avatar_url: string | null;
  online: boolean;
  boost_ready_at: string | null;
  summary: FriendSummary;
}

interface RemoteSave {
  data: string;
  save_version: number;
}

export const social = {
  friends: [] as Friend[],
  lastSync: 0,
  error: '',
  /** A newer cloud save from another device, waiting for the player to choose. */
  cloudOffer: null as null | { state: GameState; version: number },
};

const POLL_MS = 20_000;
const SAVE_EVERY_POLLS = 3;
let timer: ReturnType<typeof setInterval> | null = null;
let polls = 0;

export function startSync(): void {
  if (!ONLINE_CONFIGURED) return;
  onAuthChange((a) => {
    if (a.status === 'signedIn') void onSignedIn();
    else stopLoop();
    refresh();
  });
  void initAuth();
  const flush = () => {
    if (document.visibilityState === 'hidden') void pushSave(true);
  };
  document.addEventListener('visibilitychange', flush);
  window.addEventListener('pagehide', () => void pushSave(true));
}

const signedIn = () => getAuth().status === 'signedIn';

function stopLoop() {
  if (timer) clearInterval(timer);
  timer = null;
  social.friends = [];
  social.cloudOffer = null;
}

async function onSignedIn() {
  await pullSave();
  await poll();
  stopLoopTimerOnly();
  timer = setInterval(() => void poll(), POLL_MS);
}

function stopLoopTimerOnly() {
  if (timer) clearInterval(timer);
  timer = null;
}

// ---------- saves ----------

/** A fresh device with barely any progress just takes the cloud save. */
const isPristine = (s: GameState) => s.hubLevel === 0 && s.playTimeSec < 120;

async function pullSave() {
  try {
    const remote = await api<RemoteSave | null>('GET', '/me/save');
    const local = getState();
    if (!remote) {
      await pushSave();
      return;
    }
    if (remote.save_version <= local.cloud.lastSynced) {
      await pushSave();
      return;
    }
    const state = deserialize(remote.data);
    state.cloud.lastSynced = remote.save_version;
    if (isPristine(local)) {
      replaceState(state);
      toast('☁️ Loaded your cloud save');
    } else {
      social.cloudOffer = { state, version: remote.save_version };
      refresh();
    }
  } catch (e) {
    fail(e);
  }
}

export async function pushSave(keepalive = false): Promise<void> {
  if (!signedIn() || social.cloudOffer) return;
  const s = getState();
  const version = Date.now();
  try {
    await api('PUT', '/me/save', { data: serialize(s), save_version: version }, { keepalive });
    s.cloud.lastSynced = version;
    social.lastSync = version;
    social.error = '';
  } catch (e) {
    if (e instanceof ApiError && e.status === 409) await pullSave();
    else fail(e);
  }
}

export function resolveCloudOffer(useCloud: boolean): void {
  const offer = social.cloudOffer;
  if (!offer) return;
  social.cloudOffer = null;
  if (useCloud) {
    replaceState(offer.state);
    toast('☁️ Loaded your cloud save');
  } else {
    void pushSave();
    toast("☁️ Kept this device's progress");
  }
  refresh();
}

// ---------- summary, friends, buffs ----------

function summary(s: GameState): FriendSummary {
  return {
    hubLevel: s.hubLevel,
    stageName: s.hubLevel > 0 ? HUB_STAGES[s.hubLevel - 1].name : 'Empty lot',
    tiers: s.tiers,
    unlocked: s.unlocked,
    villaLifetime: fmt(s.lifetime.villa),
    playTimeSec: Math.floor(s.playTimeSec),
    events: s.events.slice(0, 5),
  };
}

interface BoostRow {
  id: number;
  from_name: string;
  mult: number;
  expires_at: string;
}
interface GroupBuffRow {
  id: number;
  source_name: string;
  text: string;
  mult: number;
  expires_at: string;
}

export async function poll(): Promise<void> {
  if (!signedIn() || social.cloudOffer) return;
  try {
    const s = getState();
    const [, friends, boosts, group] = await Promise.all([
      api('PUT', '/me/summary', { summary: summary(s) }),
      api<Friend[]>('GET', '/friends'),
      api<BoostRow[]>('GET', '/me/boosts'),
      api<GroupBuffRow[]>('GET', '/group-buffs'),
    ]);
    social.friends = friends;
    const buffs: Buff[] = [
      ...boosts.map((b) => ({
        id: `boost-${b.id}`,
        kind: 'friend' as const,
        mult: b.mult,
        expiresAt: Date.parse(b.expires_at),
        label: `🙌 High five with ${b.from_name}`,
      })),
      ...group.map((g) => ({
        id: `group-${g.id}`,
        kind: 'group' as const,
        mult: g.mult,
        expiresAt: Date.parse(g.expires_at),
        label: `🎉 ${g.source_name} ${g.text}`,
      })),
    ];
    announceNew(s.buffs, buffs);
    s.buffs = buffs;
    social.lastSync = Date.now();
    social.error = '';
    if (++polls % SAVE_EVERY_POLLS === 0) await pushSave();
  } catch (e) {
    fail(e);
  }
  refresh();
}

function announceNew(old: Buff[], next: Buff[]) {
  const seen = new Set(old.map((b) => b.id));
  for (const b of next) if (!seen.has(b.id)) toast(`${b.label}: income ×${b.mult}`, 5000);
}

export async function sendBoost(friend: Friend): Promise<void> {
  try {
    await api('POST', '/boosts', { to_user: friend.id });
    toast(`🙌 High five sent to ${friend.name}!`);
    await poll();
  } catch (e) {
    toast(e instanceof ApiError ? e.message : 'Could not send the boost');
  }
}

/** Tell the group about an achievement; the server decides whether it fires a buff. */
export function fireAchievement(id: string): void {
  if (!signedIn()) return;
  api('POST', '/group-buffs', { achievement_id: id })
    .then(() => poll())
    .catch(() => undefined);
}

function fail(e: unknown) {
  social.error = e instanceof ApiError ? `${e.status}: ${e.message}` : 'Server unreachable';
  refresh();
}
