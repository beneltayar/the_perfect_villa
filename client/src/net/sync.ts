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
import { notifyStage } from './push';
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
  // Count on-screen play since the last sync: it decides whether a newer cloud save (from
  // another device) can simply replace this one, or the player has to choose.
  setInterval(() => {
    if (document.visibilityState === 'visible') getState().cloud.unsynced += 1;
  }, 1000);
  onAuthChange((a) => {
    setSignedIn(a.status === 'signedIn');
    if (a.status === 'signedIn' || a.status === 'signedOut') getState().cloud.signedIn = a.status === 'signedIn';
    if (a.status === 'signedIn') void onSignedIn();
    else stopLoop();
    refresh();
  });
  void initAuth();
  const flush = () => {
    if (document.visibilityState === 'hidden') void pushSave(true);
    // Back on this device: pick up whatever another device saved meanwhile.
    else if (signedIn()) void checkCloud();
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

/** Which browser this is (kept outside the save, which travels between devices). */
const DEVICE_KEY = 'perfect-villa:device';
function deviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return 'unknown';
  }
}

/** A fresh device with barely any progress just takes the cloud save. */
const isPristine = (s: GameState) => s.hubLevel === 0 && s.playTimeSec < 120;

/**
 * On-screen play since the last sync that a newer cloud save can overwrite without asking. Left
 * open in the background, a device keeps ticking but nobody's playing it; whoever played last wins.
 */
const QUIET_SEC = 60;

/** Has another device saved since this one last synced? Then load it (or ask). */
async function checkCloud(): Promise<void> {
  if (!signedIn() || social.cloudOffer) return;
  try {
    const v = await rpc<number | null>('save_version');
    if (v !== null && v !== getState().cloud.lastSynced) await pullSave();
  } catch (e) {
    if (!notDeployedYet(e)) fail(e);
  }
}

async function pullSave() {
  try {
    const remote = ((await rpc<RemoteSave[]>('get_save')) ?? [])[0] ?? null;
    const local = getState();
    if (!remote) {
      await pushSave();
      return;
    }
    if (remote.save_version === local.cloud.lastSynced) {
      await pushSave();
      return;
    }
    const state = deserialize(remote.data);
    if (state.cloud.by && state.cloud.by === deviceId()) {
      // Our own upload whose answer never arrived (the last one before the tab closed): this
      // device is at least as far along, so save over it.
      local.cloud.lastSynced = remote.save_version;
      await pushSave();
      return;
    }
    state.cloud.lastSynced = remote.save_version;
    state.cloud.unsynced = 0;
    if (isPristine(local) || local.cloud.unsynced < QUIET_SEC) {
      const fresh = isPristine(local);
      replaceState(state);
      toast(fresh ? '☁️ Loaded your cloud save' : '☁️ Picked up where your other device left off');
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
  s.cloud.by = deviceId();
  saveLocal(s);
  try {
    // Only saves over the cloud copy this device last saw (`before`).
    const data = serialize(s);
    const ok = await rpc<boolean>('put_save_from', { p_data: data, p_version: version, p_base: before }, keepalive).catch((e) => {
      if (notDeployedYet(e)) return rpc<boolean>('put_save', { p_data: data, p_version: version }, keepalive);
      throw e;
    });
    if (!ok) {
      // Another device saved since: load its progress (or ask) instead of overwriting it.
      s.cloud.lastSynced = before;
      await pullSave();
      return;
    }
    s.cloud.unsynced = 0;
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
    getState().cloud.lastSynced = offer.version;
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
    // Only the device on screen saves on a timer; one in the background saves once, as it's
    // hidden, so it can't keep overwriting progress made elsewhere.
    if (document.visibilityState === 'visible') {
      await checkCloud();
      if (++polls % SAVE_EVERY_POLLS === 0) await pushSave();
    }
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
  for (const b of next) if (!seen.has(b.id)) toast(`${b.label}: Villa Coins ${boostText(b.mult)}`, 5000);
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
  rpc<boolean>('fire_group_buff', { p_achievement: id })
    .then((fired) => {
      if (fired) notifyStage(id);
      return poll();
    })
    .catch(() => undefined);
}

function fail(e: unknown) {
  social.error = e instanceof RpcError ? e.message : 'Server unreachable';
  refresh();
}

// ---------- transport ----------

export class RpcError extends Error {}

/** The database migration that adds this function hasn't been applied yet (right after a deploy). */
const notDeployedYet = (e: unknown) => e instanceof RpcError && /could not find the function/i.test(e.message);

/**
 * Call a Postgres function through Supabase's REST endpoint. Plain fetch (not supabase-js)
 * so the last save on pagehide can use `keepalive` and still arrive after the tab closes.
 */
export async function rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}, keepalive = false): Promise<T> {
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
