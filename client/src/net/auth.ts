import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { DEV_AUTH, GOOGLE_CONFIGURED, ONLINE_CONFIGURED, SUPABASE_ANON_KEY, SUPABASE_URL } from './config';

export interface AuthState {
  status: 'off' | 'loading' | 'signedOut' | 'signedIn';
  name?: string;
  token?: string;
  error?: string;
}

const DEV_KEY = 'perfect-villa:dev-name';

let auth: AuthState = { status: ONLINE_CONFIGURED ? 'loading' : 'off' };
let sb: SupabaseClient | null = null;
const listeners = new Set<(a: AuthState) => void>();

export const getAuth = (): AuthState => auth;

export function onAuthChange(fn: (a: AuthState) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function set(next: AuthState) {
  const wasIn = auth.status === 'signedIn' ? auth.token : null;
  auth = next;
  // Token refreshes keep you signed in; only notify listeners about real changes plus refreshes.
  if (wasIn !== (auth.status === 'signedIn' ? auth.token : null)) listeners.forEach((l) => l(auth));
}

function applySession(session: Session | null) {
  if (!session) {
    set({ status: 'signedOut' });
    return;
  }
  const meta = session.user.user_metadata ?? {};
  set({
    status: 'signedIn',
    token: session.access_token,
    name: meta.full_name ?? meta.name ?? session.user.email ?? 'Player',
  });
}

export async function initAuth(): Promise<void> {
  if (!ONLINE_CONFIGURED) return;
  const devName = DEV_AUTH ? safeGet(DEV_KEY) : null;
  if (devName) {
    set({ status: 'signedIn', name: devName, token: `dev:${devName}` });
    return;
  }
  if (!GOOGLE_CONFIGURED) {
    set({ status: 'signedOut' });
    return;
  }
  try {
    const { createClient } = await import('@supabase/supabase-js');
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data } = await sb.auth.getSession();
    applySession(data.session);
    sb.auth.onAuthStateChange((_event, session) => applySession(session));
  } catch (e) {
    set({ status: 'signedOut', error: String(e) });
  }
}

export async function signInWithGoogle(): Promise<void> {
  if (!sb) return;
  await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname },
  });
}

export function signInDev(name: string): void {
  const n = name.trim().slice(0, 40);
  if (!n) return;
  safeSet(DEV_KEY, n);
  set({ status: 'signedIn', name: n, token: `dev:${n}` });
}

export async function signOut(): Promise<void> {
  safeSet(DEV_KEY, null);
  await sb?.auth.signOut();
  set({ status: 'signedOut' });
}

function safeGet(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}

function safeSet(k: string, v: string | null) {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
}
