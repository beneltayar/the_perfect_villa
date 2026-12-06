import { HUB_STAGES } from '../content/hubStages';
import { getAuth } from './auth';
import { SUPABASE_ANON_KEY, SUPABASE_URL, VAPID_PUBLIC_KEY } from './config';
import { rpc } from './sync';

/**
 * Phone notifications: when a friend builds a villa stage, a push lands on every other player's
 * devices that turned them on (the notify-stage Edge Function sends it). On iPhone this only works
 * from the Home Screen app (iOS 16.4+); on Android, in Chrome or the installed app.
 */

export type PushStatus = 'unsupported' | 'install-first' | 'denied' | 'off' | 'on';

const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!VAPID_PUBLIC_KEY;
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

/** Register the service worker (it only shows notifications). Harmless where push isn't available. */
export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('service worker failed', e));
}

async function subscription(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration();
  return (await reg?.pushManager.getSubscription()) ?? null;
}

export async function pushStatus(): Promise<PushStatus> {
  if (!supported()) return isIos() && !standalone() ? 'install-first' : 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  return Notification.permission === 'granted' && (await subscription()) ? 'on' : 'off';
}

const keyBytes = (b64u: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(b64u.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** Ask for permission (it must come from a tap), subscribe this device and tell the server. */
export async function enablePush(): Promise<PushStatus> {
  if (!supported()) return pushStatus();
  if ((await Notification.requestPermission()) !== 'granted') return pushStatus();
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }));
  const json = sub.toJSON();
  await rpc('save_push', { p_endpoint: sub.endpoint, p_p256dh: json.keys?.p256dh, p_auth: json.keys?.auth });
  return 'on';
}

export async function disablePush(): Promise<PushStatus> {
  const sub = await subscription();
  if (sub) {
    await rpc('delete_push', { p_endpoint: sub.endpoint }).catch(() => undefined);
    await sub.unsubscribe();
  }
  return pushStatus();
}

/** Our group buff for this stage just fired: have the server push it to everyone else. Best effort. */
export function notifyStage(achievement: string): void {
  const token = getAuth().token;
  const n = Number(achievement.match(/(\d+)$/)?.[1]);
  if (!token || !n) return;
  fetch(`${SUPABASE_URL}/functions/v1/notify-stage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
    body: JSON.stringify({ achievement, stageName: HUB_STAGES[n - 1]?.name ?? '' }),
  }).catch(() => undefined);
}
