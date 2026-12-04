/**
 * Cloud sync and the social layer. The game runs locally; this only
 * backs up saves, publishes a view-only summary, and fetches friends/buffs.
 */
import { HUB_STAGES } from '../content/hubStages';
import { fmt } from '../engine/format';
import { deserialize, saveLocal, serialize } from '../engine/save';
import type { Buff, GameEvent, GameState } from '../engine/state';
import { getState, refresh, replaceState, toast } from '../ui/store';
import { setSignedIn } from '../engine/multipliers';
import { boostText } from '../content/balance';
import { stageSummary } from '../engine/progress';
import { getAuth, getSupabase, initAuth, onAuthChange } from './auth';
import { ONLINE_CONFIGURED, SUPABASE_ANON_KEY, SUPABASE_URL } from './config';

export interface FriendSummary {
  hubLevel?: number;
  stageName?: string;
  tiers?: Record<string, number>;
  unlocked?: string[];
  villaLifetime?: string;
  playTimeSec?: number;
  events?: GameEvent[];
  /** When the save was started (ms). */
  startedAt?: number;
  /** Villa stages reached: [stage, date ms, play seconds] (null when unknown). */
  stages?: [number, number | null, number | null][];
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
    setSignedIn(a.status === 'signedIn');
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

/** The cloud copy is this same save (same start time) and hasn't been played further than this device. */
const sameSaveNotAhead = (cloud: GameState, local: GameState) => cloud.createdAt === local.createdAt && cloud.playTimeSec <= local.playTimeSec + 1;

/** A fresh device with barely any progress just takes the cloud save. */
const isPristine = (s: GameState) => s.hubLevel === 0 && s.playTimeSec < 120;

async function pullSave() {
  try {
    const remote = ((await rpc<RemoteSave[]>('get_save')) ?? [])[0] ?? null;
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
    if (sameSaveNotAhead(state, local)) {
      // Our own earlier upload (e.g. the last one before the tab closed): this device is at least as far along.
      await pushSave();
      return;
    }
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
  // Remember the upload before sending it: the last one goes out as the tab closes, and the
  // answer never arrives. Otherwise the next launch mistakes it for another device's save.
  const before = s.cloud.lastSynced;
  s.cloud.lastSynced = version;
  saveLocal(s);
  try {
    const ok = await rpc<boolean>('put_save', { p_data: serialize(s), p_version: version }, keepalive);
    if (!ok) {
      // The cloud has a newer save (another device): offer it instead of overwriting.
      s.cloud.lastSynced = before;
      await pullSave();
      return;
    }
    social.lastSync = version;
    social.error = '';
  } catch (e) {
    fail(e);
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
    startedAt: s.createdAt,
    stages: stageSummary(s),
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
    const { friends, boosts, group_buffs: group } = await rpc<{
      friends: Friend[];
      boosts: BoostRow[];
      group_buffs: GroupBuffRow[];
    }>('heartbeat', { p_summary: summary(s) });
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
    await Promise.all([uploadProgress(s), pingSession(s)]);
    if (++polls % SAVE_EVERY_POLLS === 0) await pushSave();
  } catch (e) {
    fail(e);
  }
  refresh();
}

/** Upload milestones the server hasn't seen yet. Best effort: the log stays in the save either way. */
async function uploadProgress(s: GameState): Promise<void> {
  const from = Math.min(s.cloud.progressSent, s.progress.length);
  const fresh = s.progress.slice(from, from + 100);
  if (!fresh.length) return;
  try {
    await rpc('log_progress', { p_entries: fresh });
    s.cloud.progressSent = from + fresh.length;
  } catch (e) {
    console.warn('progress log upload failed', e);
  }
}

/** Play sessions: a new one after a few minutes without a ping; only while the game is on screen. */
const SESSION_GAP_MS = 3 * 60_000;
const session = { id: '', last: 0 };
async function pingSession(s: GameState): Promise<void> {
  if (document.visibilityState !== 'visible') return;
  const now = Date.now();
  if (!session.id || now - session.last > SESSION_GAP_MS) session.id = crypto.randomUUID();
  session.last = now;
  try {
    await rpc('ping_session', { p_session: session.id, p_play_sec: Math.floor(s.playTimeSec) });
  } catch (e) {
    console.warn('session ping failed', e);
  }
}

function announceNew(old: Buff[], next: Buff[]) {
  const seen = new Set(old.map((b) => b.id));
  for (const b of next) if (!seen.has(b.id)) toast(`${b.label}: income ${boostText(b.mult)}`, 5000);
}

export async function sendBoost(friend: Friend): Promise<void> {
  try {
    await rpc('send_boost', { p_to: friend.id });
    toast(`🙌 High five sent to ${friend.name}!`);
    await poll();
  } catch (e) {
    toast(e instanceof RpcError ? e.message : 'Could not send the boost');
  }
}

/** Tell the group about an achievement; the server decides whether it fires a buff. */
export function fireAchievement(id: string): void {
  if (!signedIn()) return;
  rpc('fire_group_buff', { p_achievement: id })
    .then(() => poll())
    .catch(() => undefined);
}

function fail(e: unknown) {
  social.error = e instanceof RpcError ? e.message : 'Server unreachable';
  refresh();
}

// ---------- transport ----------

export class RpcError extends Error {}

/**
 * Call a Postgres function through Supabase's REST endpoint. Plain fetch (not supabase-js)
 * so the last save on pagehide can use `keepalive` and still arrive after the tab closes.
 */
async function rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}, keepalive = false): Promise<T> {
  const token = getAuth().token;
  if (!token || !getSupabase()) throw new RpcError('Not signed in');
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
    body: JSON.stringify(args),
    keepalive,
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg: string = body?.message ?? res.statusText;
    throw new RpcError(msg === 'Not in the group' ? `${getAuth().email} isn't on the group list yet` : msg);
  }
  return body as T;
}
