import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { ONLINE_CONFIGURED, SUPABASE_ANON_KEY, SUPABASE_URL } from './config';

export interface AuthState {
  status: 'off' | 'loading' | 'signedOut' | 'signedIn';
  name?: string;
  email?: string;
  token?: string;
  error?: string;
}

let auth: AuthState = { status: ONLINE_CONFIGURED ? 'loading' : 'off' };
let sb: SupabaseClient | null = null;
const listeners = new Set<(a: AuthState) => void>();

export const getAuth = (): AuthState => auth;
/** The Supabase client, once initAuth has loaded it. */
export const getSupabase = (): SupabaseClient | null => sb;

export function onAuthChange(fn: (a: AuthState) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function set(next: AuthState) {
  const prev = auth.status;
  auth = next;
  // Token refreshes only swap the token; listeners care about status changes.
  if (prev !== auth.status) listeners.forEach((l) => l(auth));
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
    email: session.user.email,
    name: meta.full_name ?? meta.name ?? session.user.email ?? 'Player',
  });
}

export async function initAuth(): Promise<void> {
  if (!ONLINE_CONFIGURED) return;
  try {
    // Lazy-loaded so offline play doesn't pay for the Supabase bundle up front.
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

export async function signOut(): Promise<void> {
  await sb?.auth.signOut();
  set({ status: 'signedOut' });
}
